"use strict";
// A página inicial apresenta apenas os continentes. A geração de aventuras pertence à Oficina do Mestre.
const homeContinents=document.getElementById("continentes");
if(homeContinents&&window.RPG&&Array.isArray(window.RPG.continentes)){
for(const c of window.RPG.continentes){const card=document.createElement("article");card.className="tile";const title=document.createElement("h3"),description=document.createElement("p");title.textContent=c.nome;description.textContent=c.descricao;card.append(window.RPGArt(c.nome),title,description);homeContinents.append(card);}}
