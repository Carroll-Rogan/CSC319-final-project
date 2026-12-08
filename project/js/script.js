let skillProf       = [];
let languages       = [];
let toolProf        = [];
let extraFeatures   = [];
let stats           = [];
let level           = 1;

let classSelection;
let race;

localStorage.clear();
const submitBtn = document.getElementById("submitBtn").addEventListener("click", submit);



//---------- Level Select ----------
const levelSelect = document.querySelector("#level");

levelSelect.addEventListener("input", () => {
    level = levelSelect.value;
});

//---------- Race Select ----------
const raceSelect = document.querySelector("#race");

raceSelect.addEventListener("input", () =>{
    const raceSelection = raceSelect.value;

    fetch("data/races.json")
        .then(response => {
            return response.json();
        })
        .then(data => {
            data.forEach(element => {
                if (element.race_id === raceSelection){
                    race = element;
                }
            });
        });
});

//---------- Class select ----------
const classSelect = document.querySelector("#char-class");

classSelect.addEventListener("input", () => {
    const className = classSelect.value;
    const inputSection = document.querySelector("#class-details");
    inputSection.replaceChildren();

    fetch("data/classes.json")
        .then(response =>{
            return response.json();
        })
        .then(async data =>{
            for (let element of data) {
                if (element.class_id === className){
                    console.log(element);

                    classSelection = JSON.stringify(element);

                    const features = element.features;
                    let i = 0;
                    const prof_item = document.createElement("select");
                    prof_item.classList.add("skill-prof")
                    element.skills_prof.forEach(element =>{
                        let option = document.createElement("option");
                        option.value = element;
                        option.text = element;
                        prof_item.appendChild(option);
                    });
                    inputSection.appendChild(prof_item);
                    while(i < features.length && level >= features[i].required_lvl){
                        console.log(features[i].feature_name + " - " + 
                            features[i].feature_desc);
                        
                        await eventHandler(features[i], element);

                        i++;
                    }
                }
            }
        });

    fetch("data/subclasses.json")
        .then(response =>{
            return response.json();
        })
        .then(data =>{
            console.log("Subclasses")
            data.forEach(element =>{
                if (element.class_id === className){
                    console.log("\t" + element.option_id);
                }
            });
        });
});


//---------- Event Handler Function ----------
async function eventHandler(feature, classPick){
    const type = feature.type;
    switch(type){
        case undefined:
            break;
        case "fighting-styles":
            await filterFightingStyles(classPick.class_id);
            break;
        case "subclass":
            await filterSubclass(classPick.class_id);
            break;
        case "metamagic":
            return fetch("data/metamagic.json")
                .then(response =>{
                    return response.json();
                })
                .then(async data =>{
                    console.log("metamagic")
                    await addSelect(data, "extra");
                });
                break;
        case "eldritch-invocations":
            filterEldritchInvocations(level);
            break;
        case "pact-boons":
            return fetch("data/pact-boons.json")
                .then(response =>{
                    return response.json();
                })
                .then(async data =>{
                    await addSelect(data, "extra");
                });
            break;  
    }
}


//---------- Parse Functions ----------
function filterElementalDisciplines(lvl){
    let filteredArray = [];
    fetch("data/elemental-disciplines.json")
        .then(response =>{
            return response.json();
        })
        .then(data =>{
            data.forEach(element =>{
                if (element.min_lvl <= lvl){
                    filteredArray.push(element);
                }
            });
            addSelect(filteredArray, "extra");
        });   
}

function filterEldritchInvocations(lvl){
    let filteredArray = [];
    return fetch("data/eldritch-invocations.json")
        .then(response =>{
            return response.json();
        })
        .then(data =>{
            data.forEach(element =>{
                if(!element.min_lvl || lvl >= element.min_lvl){
                    filteredArray.push(element);
                }
            });
            addSelect(filteredArray, "extra");
        });
}

function filterFightingStyles(classPick){
    const filteredArray = [];
    return fetch("data/fighting-styles.json")
        .then(response =>{
            return response.json();
        })
        .then(data =>{
            data.forEach(element => {
                if (element.class_list.includes(classPick)){
                    filteredArray.push(element);
                }
            });
            addSelect(filteredArray, "extra");
        });
}

function filterSubclass(classPick){
    console.log("filterSubclass");
    const filteredArray = [];
    return fetch("data/subclasses.json")
        .then(response =>{
            return response.json();
        })
        .then(async data =>{
            data.forEach(element => {
                if (element.class_id === classPick){
                    filteredArray.push(element);
                }
            });
            await addSelect(filteredArray, "subclass");
        });    
}

//---------- Function to add Select options ----------
async function addSelect(filteredArray, tag){
    console.log("select");
    const inputSection = document.querySelector("#class-details");
    const item = document.createElement("select");
    if(tag){
        item.classList.add(tag);
    }
    inputSection.appendChild(item);
    filteredArray.forEach(async element =>{
        let option = document.createElement("option");
        option.value = JSON.stringify(element);
        option.text = element.option_id;
        await item.appendChild(option);
    });
}

function submit(){
    event.preventDefault();
    //console.log(race.ability_increase);

    for (let i of document.getElementsByClassName("stat")){
        for (j of i.children){
            if (j instanceof HTMLInputElement){
                const statName = j.name.substring(0, 3);
                const raceIndex = race.ability_increase.indexOf(statName);
                if (raceIndex >= 0){
                    j.value = Number(j.value) + Number(race.increase_value[raceIndex]);
                }
                stats.push(Number(j.value));
            }
        }
    }

    for (let i of document.getElementsByClassName("skill-prof")){
        skillProf.push(i.value);
    }

    for (let i of document.getElementsByClassName("language")){
        languages.push(i.value);
    }
    for (let i of race.language){
        languages.push(i);
    }

    for (let i of document.getElementsByClassName("tool-prof")){
        toolProf.push(i.value);
    }toolProf.push(document.getElementById("bg-feature2").value);

    const extras = document.getElementsByClassName("extra");
    for (let i of extras){
        extraFeatures.push(JSON.parse(i.value));
    }

    const subclassSelect = document.querySelector(".subclass") || null;

    localStorage.setItem("level", level);
    if(subclassSelect){
        localStorage.setItem("subclassSelection", subclassSelect.value);
    }
    localStorage.setItem("classSelection", classSelection);

    if (extraFeatures){
        localStorage.setItem("extraFeatures", JSON.stringify(extraFeatures));
    }

    localStorage.setItem("race", JSON.stringify(race));
    localStorage.setItem("stats", JSON.stringify(stats));
    localStorage.setItem("skillProf", JSON.stringify(skillProf));
    localStorage.setItem("languages", JSON.stringify(languages));
    localStorage.setItem("toolProf", JSON.stringify(toolProf));
    
    window.location.replace("spell-select.html");
}
