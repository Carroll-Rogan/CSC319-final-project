const level = Number(localStorage.getItem("level"));
const classSelection = JSON.parse(localStorage.getItem("classSelection"));
const subclassSelection = JSON.parse(localStorage.getItem("subclassSelection" || null));
const extraFeatures = JSON.parse(localStorage.getItem("extraFeatures"));
const spellList = JSON.parse(localStorage.getItem("spellList" || null));
const race = JSON.parse(localStorage.getItem("race"));

const stats = JSON.parse(localStorage.getItem("stats"));
const skillProf = JSON.parse(localStorage.getItem("skillProf"));
const languages = JSON.parse(localStorage.getItem("languages"));
const toolProf = JSON.parse(localStorage.getItem("toolProf"));

const classHeader = document.querySelector("#classHeader");
const profEntry = document.querySelector("#prof-entry");
const acEntry = document.querySelector("#ac-entry");
const initiativeEntry = document.querySelector("#initiative-entry");
const hpCount = document.querySelector("#hp-count");
const armorProf = document.querySelector("#armor-prof");
const weaponProf = document.querySelector("#weapon-prof");
const skills = document.querySelectorAll("#skills-list  li");
const savingThrows = document.querySelectorAll(".save-mod");
const statDisplay = document.querySelectorAll(".stat-val");
const modifierDisplay = document.querySelectorAll('.stat-mod');
const raceDisplay = document.querySelector("#race-display");
const languageDisplay = document.querySelector("#language-display");

let statMods = [0, 0, 0, 0, 0, 0];

for (let i = 0; i <stats.length; i++){
    if (stats[i] > 20){stats[i] = 20;}
    stat = stats[i];
    statMods [i] = Math.round((stat - 10) / 2)
}
const str = statMods[0];
const dex = statMods[1];
const con = statMods[2];
const int = statMods[3];
const wis = statMods[4];
const cha = statMods[5];

let profBonus;
console.log(level);
console.log(typeof level);
console.log(level == 4);
switch(level){
    case 1:
    case 2:
    case 3:
    case 4:
        profBonus = 2;
        break;
    case 5:
    case 6:
    case 7:
    case 8:
        profBonus = 3;
        break;
    case 9:
    case 10:
    case 11:
    case 12:
        profBonus = 4;
        break;
    case 13:
    case 14:
    case 15:
    case 16:
        profBonus = 5;
        break;
    case 17:
    case 18:
    case 19:
    case 20:
        profBonus = 6;
        break;
}

let ac;
if (classSelection.armor_prof.includes("heavy")){
    ac = 17;
} else if(classSelection.armor_prof.includes("medium")){
    ac = 16;
} else if(classSelection.armor_prof.includes("light")){
    ac = 14
} else {
    ac = 12;
}

if (classSelection.armor_prof.includes("shield")){
    ac += 2;
}

classHeader.textContent = "Level " + level + " " + classSelection.class_id;
profEntry.textContent = "+" + profBonus;
acEntry.textContent = ac;
initiativeEntry.textContent = modifierInput(dex);
hpCount.textContent = (Number(classSelection.hit_die + con) 
                    + (level -1) *(Number(classSelection.hit_increment) + con));
armorProf.textContent = classSelection.armor_prof.join(", ");
weaponProf.textContent = classSelection.weapon_prof.join(", ");

skills.forEach(element =>{
    let modifier = supplyModByClass(element.className);
    const skillId = element.id;
    if (skillProf.includes(skillId)){
        modifier += profBonus;
    }

    const fillArea = document.querySelector("#" + skillId + "-entry");
    fillArea.textContent = modifierInput(modifier);
});

savingThrows.forEach((element, index) =>{
    let modifier = statMods[index];
    let throwId = element.id;
    console.log(throwId);
    throwId = throwId.substring(0, 3);
    if (classSelection.save_prof.includes(throwId)){
        modifier += profBonus;
    }

    const entry = element.querySelector(".valueFill");
    entry.textContent = modifierInput(modifier);
});

statDisplay.forEach((element, index) =>{
    element.textContent = stats[index];
});

modifierDisplay.forEach((element, index) =>{
    const entry = element.querySelector(".valueFill")
    entry.textContent = modifierInput(statMods[index]);
});

raceDisplay.textContent = race.race_id;
const uniqueLanguages = [...new Set(languages)];
languageDisplay.textContent = uniqueLanguages.join(", ");



const classFeatures = document.querySelector("#class-features");
const subclassFeatures = document.querySelector("#subclass-features");
const extraFeaturesDIV = document.querySelector("#extra-features");
const spellPreview = document.querySelector("#spells");

for (let feature of classSelection.features){
    if(feature.required_lvl > level){break;}
    if (feature.feature_name){
        addFeature(feature, classFeatures);
    }
}

if (subclassSelection){
    for (let feature of subclassSelection.features){
        if(feature.required_lvl > level){break;}
        if (feature.feature_name){
            addFeature(feature, subclassFeatures);
        }
    }
} else{
    const negativeText = document.createElement("p");
    negativeText.textContent = "You do not have a subclass yet";
    subclassFeatures.appendChild(negativeText);
}

if (extraFeatures){
    console.log(extraFeatures);
    for (let feature of extraFeatures){
        const textBody = document.createElement("div");
        const title = document.createElement("h3");
        const desc = document.createElement("p");
        console.log(feature.option_id);

        title.textContent = feature.option_id;
        desc.textContent = feature.option_desc.join("");
        desc.classList.add("written");

        textBody.appendChild(title);
        textBody.appendChild(desc);
        extraFeaturesDIV.appendChild(textBody);
    }
} else{
    const negativeText = document.createElement("p");
    negativeText.textContent = "None";
    extraFeaturesDIV.appendChild(negativeText);
}

if (spellList){
    for (let spell of spellList){
        const textBody = document.createElement("div");
        const title = document.createElement("h3");
        const desc = document.createElement("p");
        console.log(spell.spell_id);

        title.textContent = spell.spell_id + " - " + spell.school;
        desc.textContent = spell.spell_desc.join("");
        desc.classList.add("written");

        textBody.appendChild(title);
        textBody.appendChild(desc);
        spellPreview.appendChild(textBody);
    }
} else{
    const negativeText = document.createElement("p");
    negativeText.textContent = "None";
    spellPreview.appendChild(negativeText);
}


function addFeature(feature, destination){
    const textBody = document.createElement("div");
    const title = document.createElement("h3");
    const desc = document.createElement("p");

    title.textContent = feature.feature_name;
    desc.textContent = feature.feature_desc.join("");
    desc.classList.add("written");

    textBody.appendChild(title);
    textBody.appendChild(desc);

    destination.appendChild(textBody);
}

function modifierInput(modifier){
    if (modifier >= 0){
        return "+" + modifier;
    } else{
        return modifier;
    }
}

function supplyModByClass(className){
    switch(className){
        case "str":
            return str;
        case "dex":
            return dex;
        case "con":
            return con;
        case "int":
            return int;
        case "wis":
            return wis;
        case "cha":
            return cha;
        default:
            return 0;
    }
}
