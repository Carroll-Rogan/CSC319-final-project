console.log(localStorage.getItem("classSelection"));
const subclassSelection = JSON.parse(localStorage.getItem("subclassSelection"));
const classSelection = JSON.parse(localStorage.getItem("classSelection"));
const level = Number(localStorage.getItem("level"));


if(classSelection.spellcasting){
    const startupMessage = document.querySelector("#filler-text");
    startupMessage.classList.add("hidden");
    
    fetch("data/spells.json")
        .then(response =>{
            return response.json();
        })
        .then(data =>{
            const spellList = document.querySelector("#spellSelection");
            const className = classSelection.class_id;
            let numCantrips;

            if (classSelection.spellcasting.cantrips_known){
                numCantrips = classSelection.spellcasting.cantrips_known[level -1];
            } else{numCantrips = 0;}
            
            for (let i = 0; i < numCantrips; i++){
                const label = document.createElement("label");
                label.textContent = "cantrip"
                const select = document.createElement("select");
                select.classList.add("spell");
                label.appendChild(select);
                spellList.appendChild(label);

                for (let i of data){
                    if (i.level > 0){
                        break;
                    }

                    if (!i.class_list){
                        continue;
                    }

                    if (i.class_list.includes(className)){
                        const item = document.createElement("option");
                        item.textContent = i.spell_id;
                        item.value = JSON.stringify(i);
                        select.appendChild(item);
                    }
                }
            }

            const numSpells = classSelection.spellcasting.spells_known[level - 1];
            const maxLevel = classSelection.spellcasting.spell_slots[level -1].length;

            for (let i = 0; i < numSpells; i++){
                const label = document.createElement("label");
                label.textContent = "spell"
                const select = document.createElement("select");
                select.classList.add("spell");
                label.appendChild(select);
                spellList.appendChild(label);

                for (let i of data){
                    if (i.level > maxLevel){
                        break;
                    }

                    if (!i.class_list ||
                        i.level == 0){
                        continue;
                    }

                    if (i.class_list.includes(className)){
                        const item = document.createElement("option");
                        item.textContent = i.spell_id;
                        item.value = JSON.stringify(i);
                        select.appendChild(item);
                    }
                }
            }

            const grantedSpells = document.querySelector("#grantedSpells")

            for (let feature of subclassSelection.features){
                if (feature.required_lvl > level){break;}

                if (feature.type === "spell-grant"){
                    const grantSpell = feature.spell_id;

                    for (let i of data){
                        if (i.spell_id === grantSpell){
                            const notification = document.createElement("p");
                            notification.textContent = i.spell_id;
                            grantedSpells.appendChild(notification);
                        }
                    }
                }
            }
        });
} 

const submitBtn = document.querySelector("#spell-confirmation");

submitBtn.addEventListener("click", () =>{
    const spellList = [];
    const spells = document.getElementsByClassName("spell");

    for (spell of spells){
        spellList.push(JSON.parse(spell.value));
    };

    localStorage.setItem("spellList", JSON.stringify(spellList));

    window.location.replace("result.html");
});