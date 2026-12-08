"use strict";
window.RPGArt=function(nome){const id=nome.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-");const ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg"),use=document.createElementNS(ns,"use"),title=document.createElementNS(ns,"title");svg.setAttribute("viewBox","0 0 480 270");svg.setAttribute("class","artwork");svg.setAttribute("role","img");svg.setAttribute("aria-label","Vinheta estilizada: "+nome);title.textContent="Vinheta estilizada: "+nome;use.setAttribute("href","art/catalogo.svg#"+id);svg.append(title,use);return svg};
const originalArt=window.RPGArt;
const peoples=["humanos","elfos","anoes","orcs","halflings","gnomos","felinos","lupinos","aquaticos"];
const painted={"lobo-atroz":{"url":"https://raw.githubusercontent.com/wesnoth/wesnoth/1.18/data/core/images/portraits/wolves/wolf-great.webp","source":"https://github.com/wesnoth/wesnoth/blob/1.18/data/core/images/portraits/wolves/wolf-great.webp","license":"CC BY-SA 4.0","artist":"(doofus-01)","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/"},"goblin":{"url":"https://raw.githubusercontent.com/wesnoth/wesnoth/1.18/data/core/images/portraits/goblins/spearman.webp","source":"https://github.com/wesnoth/wesnoth/blob/1.18/data/core/images/portraits/goblins/spearman.webp","license":"GNU GPL v2+","artist":"Santiago Iborra(Quellion)","licenseUrl":"https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"},"ogro":{"url":"https://raw.githubusercontent.com/wesnoth/wesnoth/1.18/data/core/images/portraits/monsters/ogre.webp","source":"https://github.com/wesnoth/wesnoth/blob/1.18/data/core/images/portraits/monsters/ogre.webp","license":"GNU GPL v2+","artist":"Justin Nichols(JustinOperable)","licenseUrl":"https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"},"grifo":{"url":"https://raw.githubusercontent.com/wesnoth/wesnoth/1.18/data/core/images/portraits/monsters/gryphon.webp","source":"https://github.com/wesnoth/wesnoth/blob/1.18/data/core/images/portraits/monsters/gryphon.webp","license":"GNU GPL v2+","artist":"Kathrin Polikeit(Kitty)","licenseUrl":"https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"},"troll":{"url":"https://raw.githubusercontent.com/wesnoth/wesnoth/1.18/data/core/images/portraits/trolls/troll-warrior.webp","source":"https://github.com/wesnoth/wesnoth/blob/1.18/data/core/images/portraits/trolls/troll-warrior.webp","license":"GNU GPL v2+","artist":"Emilien Rotival(LordBob)","licenseUrl":"https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"},"dragao-ancestral":{"url":"https://raw.githubusercontent.com/wesnoth/wesnoth/1.18/data/core/images/portraits/monsters/fire-dragon.webp","source":"https://github.com/wesnoth/wesnoth/blob/1.18/data/core/images/portraits/monsters/fire-dragon.webp","license":"GNU GPL v2+","artist":"Emilien Rotival(LordBob)","licenseUrl":"https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"},"esqueleto-animado":{"url":"https://raw.githubusercontent.com/wesnoth/wesnoth/1.18/data/core/images/portraits/undead/skeleton.webp","source":"https://github.com/wesnoth/wesnoth/blob/1.18/data/core/images/portraits/undead/skeleton.webp","license":"GNU GPL v2+","artist":"Chris Wilson(Valkier)","licenseUrl":"https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"},"ent-ancestral":{"url":"https://raw.githubusercontent.com/wesnoth/wesnoth/1.18/data/core/images/portraits/woses/wose.webp","source":"https://github.com/wesnoth/wesnoth/blob/1.18/data/core/images/portraits/woses/wose.webp","license":"GNU GPL v2+","artist":"Emilien Rotival(LordBob)","licenseUrl":"https://www.gnu.org/licenses/old-licenses/gpl-2.0.html"},"enguia-de-nevoa":{"url":"https://raw.githubusercontent.com/wesnoth/wesnoth/1.18/data/core/images/portraits/monsters/water-serpent.webp","source":"https://github.com/wesnoth/wesnoth/blob/1.18/data/core/images/portraits/monsters/water-serpent.webp","license":"CC BY-SA 4.0","artist":"Artista não identificado / projeto Wesnoth","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/"},"javali-selvagem":{"url":"https://raw.githubusercontent.com/wesnoth/wesnoth/1.18/data/core/images/portraits/monsters/woodland_boar.webp","source":"https://github.com/wesnoth/wesnoth/blob/1.18/data/core/images/portraits/monsters/woodland_boar.webp","license":"CC BY-SA 4.0","artist":"(doofus-01)","licenseUrl":"https://creativecommons.org/licenses/by-sa/4.0/"}};
window.RPGArt=function(nome){
 const id=nome.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-");
 const i=peoples.indexOf(id),a=painted[id];
 if(i<0&&!a)return originalArt(nome);
 const wrap=document.createElement("figure");wrap.className="reference-art";
 const img=document.createElement("img");img.alt="Referência artística: "+nome;img.loading="lazy";img.decoding="async";
 const caption=document.createElement("figcaption");
 if(i>=0){const frame=document.createElement("div");frame.className="portrait-crop";img.src="art/povos-rpg.webp";img.style.left=(-100*(i%3))+"%";img.style.top=(-100*Math.floor(i/3))+"%";frame.append(img);wrap.append(frame);caption.textContent="Arte conceitual do universo";}else{img.className="artwork";img.src='art/criaturas/'+id+'.webp';wrap.append(img);const src=document.createElement("a");src.href=a.source;src.target="_blank";src.rel="noopener noreferrer";src.textContent=a.artist+" · The Battle for Wesnoth";const lic=document.createElement("a");lic.href=a.licenseUrl;lic.target="_blank";lic.rel="noopener noreferrer";lic.textContent=a.license;caption.append(src,document.createTextNode(" · "),lic);}
 wrap.append(caption);img.addEventListener("error",()=>{wrap.replaceChildren(originalArt(nome));},{once:true});return wrap;
};

/* Arte original dos cinco continentes e quinze destinos: recortes calibrados em 1536 × 1024. */
const sceneryCrops={"Aurelion":[5,5,300,288],"Vharak":[313,5,298,288],"Sylvaran":[620,5,299,288],"Qadresh":[927,5,298,288],"Namaris":[1233,5,298,288],"Ponte das Coroas":[5,303,300,212],"Passo de Pedrafria":[313,303,298,212],"Bosque dos Ecos":[620,303,299,212],"Oásis da Lua":[927,303,298,212],"Farol das Brumas":[1233,303,298,212],"Fortaleza do Alvorecer":[5,527,300,207],"Vale das Geadas":[313,527,298,207],"Lago Velado":[620,527,299,207],"Cânion dos Ventos":[927,527,298,207],"Ilha do Horizonte":[1233,527,298,207],"Estrada dos Mercadores":[5,744,300,252],"Mina do Eco":[313,744,298,252],"Santuário das Raízes":[620,744,299,252],"Ruínas de Âmbar":[927,744,298,252],"Porto das Sete Velas":[1233,744,298,252]};
const previousRPGArt=window.RPGArt;
window.RPGArt=function(nome){
 const crop=sceneryCrops[nome];if(!crop)return previousRPGArt(nome);
 const [x,y,w,h]=crop,fig=document.createElement("figure"),frame=document.createElement("div"),im=document.createElement("img"),cap=document.createElement("figcaption");
 fig.className="reference-art scenery-art";frame.style.cssText="position:relative;overflow:hidden;width:100%;border-radius:6px;aspect-ratio:"+w+"/"+h;
 im.alt="Arte conceitual de "+nome;im.loading="lazy";im.decoding="async";im.src="art/cenarios-rpg.webp";
 im.style.cssText="position:absolute;display:block;max-width:none;max-height:none;width:"+(1536/w*100)+"%;height:"+(1024/h*100)+"%;left:"+(-x/w*100)+"%;top:"+(-y/h*100)+"%;object-fit:fill;border:0;border-radius:0;";
 frame.append(im);cap.textContent="Arte conceitual do universo";fig.append(frame,cap);
 im.addEventListener("error",()=>{fig.replaceChildren(previousRPGArt(nome in sceneryCrops&&["Aurelion","Vharak","Sylvaran","Qadresh","Namaris"].includes(nome)?nome:"Aurelion"),document.createTextNode("Referência alternativa"));},{once:true});
 return fig;
};

/* Seis artes originais do bestiário, grade 3 × 2. */
const creatureCrops=["rastejante-de-cristal","manticora","golem-de-pedra","vortice-de-areia","cervo-corrompido","caranguejo-de-couraca"];
const priorCreatureArt=window.RPGArt;
window.RPGArt=function(nome){const id=nome.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-");const i=creatureCrops.indexOf(id);if(i<0)return priorCreatureArt(nome);const fig=document.createElement("figure"),frame=document.createElement("div"),im=document.createElement("img"),cap=document.createElement("figcaption");fig.className="reference-art";frame.style.cssText="position:relative;overflow:hidden;width:100%;aspect-ratio:1;border-radius:6px";im.src="art/"+encodeURIComponent("Bestiário Fantástico em Seis Criaturas.png");im.alt="Arte conceitual: "+nome;im.loading="lazy";im.decoding="async";im.style.cssText="position:absolute;max-width:none;max-height:none;width:300%;height:200%;left:"+(-100*(i%3))+"%;top:"+(-100*Math.floor(i/3))+"%;object-fit:fill;border:0;border-radius:0";frame.append(im);cap.textContent="Arte conceitual do universo";fig.append(frame,cap);im.addEventListener("error",()=>fig.replaceChildren(priorCreatureArt(nome)),{once:true});return fig;};

/* Segunda grade original do bestiário — cinco criaturas e uma variante não utilizada. */
const remainingCreatureCrops=["troll","ent-ancestral","dragao-ancestral","enguia-de-nevoa","esqueleto-animado"];
const beforeRemainingCreatureArt=window.RPGArt;
window.RPGArt=function(nome){
 const id=nome.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-");
 const i=remainingCreatureCrops.indexOf(id);if(i<0)return beforeRemainingCreatureArt(nome);
 const fig=document.createElement("figure"),frame=document.createElement("div"),im=document.createElement("img"),cap=document.createElement("figcaption");
 fig.className="reference-art";frame.style.cssText="position:relative;overflow:hidden;width:100%;aspect-ratio:1;border-radius:6px";
 im.src="art/bestiario-restante.png.png";im.alt="Arte conceitual: "+nome;im.loading="lazy";im.decoding="async";
 im.style.cssText="position:absolute;display:block;max-width:none;max-height:none;width:300%;height:200%;left:"+(-100*(i%3))+"%;top:"+(-100*Math.floor(i/3))+"%;object-fit:fill;border:0;border-radius:0";
 frame.append(im);cap.textContent="Arte conceitual do universo";fig.append(frame,cap);
 im.addEventListener("error",()=>fig.replaceChildren(beforeRemainingCreatureArt(nome)),{once:true});return fig;
};

/* Última integração: cinco criaturas; preserva o Rastejante de Cristal original. */
const initialCreatureCrops=["javali-selvagem","lobo-atroz","goblin","ogro",null,"grifo"];
const beforeInitialCreatureArt=window.RPGArt;
window.RPGArt=function(nome){
 const id=nome.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-");
 const i=initialCreatureCrops.indexOf(id);if(i<0)return beforeInitialCreatureArt(nome);
 const fig=document.createElement("figure"),frame=document.createElement("div"),im=document.createElement("img"),cap=document.createElement("figcaption");
 fig.className="reference-art";frame.style.cssText="position:relative;overflow:hidden;width:100%;aspect-ratio:1;border-radius:6px";
 im.src="art/bestiario-inicial.png.png";im.alt="Arte conceitual: "+nome;im.loading="lazy";im.decoding="async";
 im.style.cssText="position:absolute;display:block;max-width:none;max-height:none;width:300%;height:200%;left:"+(-100*(i%3))+"%;top:"+(-100*Math.floor(i/3))+"%;object-fit:fill;border:0;border-radius:0";
 frame.append(im);cap.textContent="Arte conceitual do universo";fig.append(frame,cap);
 im.addEventListener("error",()=>fig.replaceChildren(beforeInitialCreatureArt(nome)),{once:true});return fig;
};

/* Atlas HD: cinco pranchas 2 × 2, recortes de 768 × 512. */
const atlasHDGroups={"Aurelion":["Aurelion","Ponte das Coroas","Fortaleza do Alvorecer","Estrada dos Mercadores"],"Vharak":["Vharak","Passo de Pedrafria","Vale das Geadas","Mina do Eco"],"Sylvaran":["Sylvaran","Bosque dos Ecos","Lago Velado","Santuário das Raízes"],"Qadresh":["Qadresh","Oásis da Lua","Cânion dos Ventos","Ruínas de Âmbar"],"Namaris":["Namaris","Farol das Brumas","Ilha do Horizonte","Porto das Sete Velas"]};
const atlasHDIndex=new Map(Object.entries(atlasHDGroups).flatMap(([region,names])=>names.map((name,i)=>[name,{file:"art/atlas-"+region.toLowerCase()+".png.png",i}])));
const beforeAtlasHD=window.RPGArt;
window.RPGArt=function(nome){
 const a=atlasHDIndex.get(nome);if(!a)return beforeAtlasHD(nome);
 const fig=document.createElement("figure"),frame=document.createElement("div"),im=document.createElement("img"),cap=document.createElement("figcaption");
 fig.className="reference-art scenery-art";frame.style.cssText="position:relative;overflow:hidden;width:100%;aspect-ratio:3/2;border-radius:6px";
 im.src=a.file;im.alt="Arte conceitual de "+nome;im.loading="lazy";im.decoding="async";
 im.style.cssText="position:absolute;display:block;max-width:none;max-height:none;width:200%;height:200%;left:"+(-100*(a.i%2))+"%;top:"+(-100*Math.floor(a.i/2))+"%;object-fit:fill;border:0;border-radius:0";
 frame.append(im);cap.textContent="Arte conceitual do universo";fig.append(frame,cap);im.addEventListener("error",()=>fig.replaceChildren(beforeAtlasHD(nome)),{once:true});return fig;
};
