(()=>{
"use strict";
const $=id=>document.getElementById(id);
const el=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n};
const button=(t,fn)=>{const b=el("button",t,"secondary");b.type="button";b.addEventListener("click",fn);return b};
const option=(value,label=value)=>{const o=el("option",label);o.value=value;return o};
const labeled=(text,node)=>{const l=el("label",text);l.append(node);return l};
const A=window.ATLAS,B=window.BESTIARIO,C=window.CATALOGOS,U=window.UniverseLinks;
const map=$("mapa"), controls=document.querySelector(".atlas-controls");
const bounds=[1408,1056];
let zoom=1,cx=704,cy=528;
const zoomText=el("span","100%","note");zoomText.setAttribute("aria-live","polite");
function view(){
 const w=bounds[0]/zoom,h=bounds[1]/zoom;
 cx=Math.max(w/2,Math.min(bounds[0]-w/2,cx));cy=Math.max(h/2,Math.min(bounds[1]-h/2,cy));
 map.setAttribute("viewBox",[cx-w/2,cy-h/2,w,h].join(" "));
 zoomText.textContent=Math.round(zoom*100)+"%";
 map.classList.toggle("map-zoomed",zoom>1);
}
function setZoom(z){zoom=Math.min(4,Math.max(1,z));view()}
const zoomIn=button("+ Ampliar",()=>setZoom(zoom*1.4)),zoomOut=button("− Reduzir",()=>setZoom(zoom/1.4));
controls.append(zoomIn,zoomOut,button("Mapa inteiro",()=>{zoom=1;cx=704;cy=528;view()}),zoomText);
let drag=null,moved=false;
map.addEventListener("pointerdown",e=>{
 if(zoom===1||e.button!==0)return;
 moved=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy};
});
map.addEventListener("pointermove",e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!moved&&Math.hypot(dx,dy)<7)return;
 if(!moved){moved=true;map.setPointerCapture(e.pointerId)}
 const rect=map.getBoundingClientRect();cx=drag.cx-dx*bounds[0]/zoom/rect.width;cy=drag.cy-dy*bounds[1]/zoom/rect.height;view();
});
function stop(e){if(drag&&drag.id===e.pointerId){drag=null;if(map.hasPointerCapture(e.pointerId))map.releasePointerCapture(e.pointerId);setTimeout(()=>{moved=false},0)}}
map.addEventListener("pointerup",stop);map.addEventListener("pointercancel",stop);map.addEventListener("lostpointercapture",stop);
map.addEventListener("click",e=>{if(moved){e.stopImmediatePropagation();e.preventDefault()}},true);
map.setAttribute("tabindex","0");
map.addEventListener("keydown",e=>{
 if(e.target!==map||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)||zoom===1)return;
 e.preventDefault();const d=100/zoom;if(e.key==="ArrowLeft")cx-=d;if(e.key==="ArrowRight")cx+=d;if(e.key==="ArrowUp")cy-=d;if(e.key==="ArrowDown")cy+=d;view();
});
const guide=el("p","Amplie e arraste o mapa para navegar. Com o mapa em foco, use as setas do teclado.","note");
controls.after(guide);
const types=["Travessias e rotas","Fortificações","Natureza","Ruínas e minas","Locais sagrados","Portos e navegação"];
const typeBySite={
 "Ponte das Coroas":types[0],"Fortaleza do Alvorecer":types[1],"Estrada dos Mercadores":types[0],
 "Passo de Pedrafria":types[0],"Vale das Geadas":types[2],"Mina do Eco":types[3],
 "Bosque dos Ecos":types[2],"Lago Velado":types[2],"Santuário das Raízes":types[4],
 "Oásis da Lua":types[2],"Cânion dos Ventos":types[2],"Ruínas de Âmbar":types[3],
 "Farol das Brumas":types[5],"Ilha do Horizonte":types[5],"Porto das Sete Velas":types[5]
};
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const filters=el("div",undefined,"filters");
const search=el("input");search.type="search";search.placeholder="Buscar destino";
const region=el("select"),type=el("select");
region.append(option("","Todas as regiões"),...Object.keys(A).map(n=>option(n)));
type.append(option("","Todos os tipos"),...types.map(n=>option(n)));
filters.append(labeled("Busca",search),labeled("Região",region),labeled("Tipo de destino",type));
const destinations=el("div",undefined,"actions"),count=el("p",undefined,"note");count.setAttribute("role","status");
const explorer=el("div",undefined,"tile atlas-explorer");explorer.append(el("h3","Explorar destinos"),filters,count,destinations);
$("detalhe").before(explorer);
function filter(){
 destinations.replaceChildren();let countSites=0;
 for(const [r,d] of Object.entries(A))for(const s of d.sites){
  const visible=(!region.value||region.value===r)&&(!type.value||type.value===typeBySite[s])&&norm(s+" "+r).includes(norm(search.value.trim()));
  const g=siteButtons[s];g.style.display=visible?"":"none";
  if(!visible)continue;countSites++;
  destinations.append(button(s+" · "+r,()=>{show(r,s);$("detalhe").scrollIntoView({block:"nearest"})}));
 }
 count.textContent=countSites+" destinos encontrados.";
}
search.addEventListener("input",filter);region.addEventListener("change",filter);type.addEventListener("change",filter);filter();
const originalShow=show;
show=function(r,s=null){
 originalShow(r,s);
 const card=$("detalhe"), hooks=el("div",undefined,"universe-relations");
 hooks.append(el("h3","Ideias de aventura na região"),el("p","Ganchos do bestiário regional; não implicam presença confirmada neste destino.","note"));
 const list=el("ul");for(const b of B.filter(b=>b.continentes.includes(r)&&b.gancho).slice(0,3)){const li=el("li");li.append(U.link(b.nome,U.beast(b.nome)),el("p",b.gancho));list.append(li)}hooks.append(list,button("Explorar relações de "+r,()=>{focus.value=s||r;page=0;render();$("conexoes").scrollIntoView()}));card.append(hooks);
};
const entities=new Map(),edges=[];
const add=(name,kind,href)=>{if(name&&!entities.has(name))entities.set(name,{kind,href})};
const connect=(from,to,kind,source)=>{
 if(!from||!to||from===to||!entities.has(from)||!entities.has(to))return;
 if(!edges.some(e=>e.kind===kind&&e.source===source&&((e.from===from&&e.to===to)||(e.from===to&&e.to===from))))edges.push({from,to,kind,source});
};
for(const [r,d] of Object.entries(A)){
 add(r,"Região",U.atlas(r));
 for(const n of d.nations){add(n,"Nação",U.article(n));connect(r,n,"Nação da região","Atlas")}
 for(const s of d.sites){add(s,"Destino",U.atlas(r,s));connect(r,s,"Destino proposto","Atlas")}
}
for(const b of B){add(b.nome,"Criatura",U.beast(b.nome));for(const r of b.continentes)connect(r,b.nome,"Ocorrência regional","Bestiário")}
for(const o of C.orgs)add(o.nome,"Organização",U.article(o.nome));
for(const o of C.orgs){connect(o.nome,o.aliado,"Aliança proposta","Catálogo");connect(o.nome,o.rival,"Rivalidade proposta","Catálogo")}
for(const n of C.npcs){add(n.nome,"Personagem","mestre.html?v=250");connect(n.nome,n.regiao,"Região de referência","Catálogo");connect(n.nome,n.local,"Local de referência","Catálogo");connect(n.nome,n.organizacao,"Vínculo proposto","Catálogo")}
const box=$("rede-universo"),focus=el("select"),kindFilter=el("select"),graph=el("div",undefined,"network-graph"),summary=el("p",undefined,"note"),paging=el("div",undefined,"actions");
summary.setAttribute("role","status");
const customKey="rpg-universo-relacoes-locais-v1";
const customTypes=["Aliança","Rivalidade","Comércio","Parentesco","Vínculo","Outra"];
let custom=[];
try{const raw=JSON.parse(localStorage.getItem(customKey)||"[]");if(Array.isArray(raw))custom=raw.filter(e=>e&&typeof e.from==="string"&&typeof e.to==="string"&&e.from.length<=100&&e.to.length<=100&&customTypes.includes(e.kind)).slice(0,300)}catch{}
function addCustomNames(){for(const e of custom){add(e.from,"Entidade do mestre",null);add(e.to,"Entidade do mestre",null)}}
addCustomNames();
function fillFocus(wanted){focus.replaceChildren(...[...entities.keys()].sort((a,b)=>a.localeCompare(b,"pt-BR")).map(n=>option(n,n+" · "+entities.get(n).kind)));focus.value=entities.has(wanted)?wanted:"Aurelion"}
fillFocus("Aurelion");kindFilter.append(option("","Todos os vínculos"),option("Atlas"),option("Bestiário"),option("Catálogo"),option("Mestre","Relações do mestre"));
const toolbar=el("div",undefined,"filters");toolbar.append(labeled("Entidade central",focus),labeled("Origem dos vínculos",kindFilter));
box.append(toolbar,summary,graph,paging);
let page=0;
function render(){
 const name=focus.value,entity=entities.get(name);if(!entity)return;
 const matches=edges.concat(custom.map(e=>({...e,source:"Mestre"}))).filter(e=>(e.from===name||e.to===name)&&(!kindFilter.value||kindFilter.value===e.source));
 const pageSize=8,pages=Math.max(1,Math.ceil(matches.length/pageSize));page=Math.max(0,Math.min(page,pages-1));
 graph.replaceChildren();paging.replaceChildren();
 const center=el("article",undefined,"network-center");center.append(el("small",entity.kind),el("h3",name));if(entity.href)center.append(U.link("Consultar referência",entity.href));
 const branches=el("div",undefined,"network-branches");
 for(const e of matches.slice(page*pageSize,(page+1)*pageSize)){
  const other=e.from===name?e.to:e.from,card=el("article",undefined,"network-node");card.dataset.source=e.source;card.dataset.kind=e.kind;
  card.append(el("small",e.kind+" · "+e.source),button(other,()=>{focus.value=other;page=0;render()}));
  if(e.source==="Mestre")card.append(button("Remover vínculo",()=>{const idx=custom.findIndex(x=>x.from===e.from&&x.to===e.to&&x.kind===e.kind);if(idx>=0){custom.splice(idx,1);save();render()}}));
  branches.append(card);
 }
 if(!matches.length)branches.append(el("p","Nenhum vínculo registrado neste filtro.","note"));
 graph.append(center,branches);
 summary.textContent=matches.length+" vínculos · Página "+(page+1)+" de "+pages+".";
 const prev=button("Anterior",()=>{page--;render()}),next=button("Próxima",()=>{page++;render()});prev.disabled=page===0;next.disabled=page===pages-1;paging.append(prev,next);
}
focus.addEventListener("change",()=>{page=0;render()});kindFilter.addEventListener("change",()=>{page=0;render()});
const local=el("details");local.append(el("summary","Adicionar relações do mestre (apenas neste navegador)"));
const form=el("form"),fields=el("div",undefined,"filters"),a=el("input"),b=el("input"),relation=el("select");
for(const n of [a,b]){n.required=true;n.maxLength=100;n.setAttribute("list","rede-entidades");n.placeholder="Nome existente ou novo"}
const datalist=el("datalist");datalist.id="rede-entidades";
function refreshList(){datalist.replaceChildren(...[...entities.keys()].map(n=>option(n)))}
refreshList();relation.append(...customTypes.map(n=>option(n)));
fields.append(labeled("Entidade A",a),labeled("Entidade B",b),labeled("Relação",relation));const submit=el("button","Salvar vínculo");submit.type="submit";
const localStatus=el("p",undefined,"note");localStatus.setAttribute("role","status");
function save(){try{localStorage.setItem(customKey,JSON.stringify(custom));localStatus.textContent="Relações locais salvas."}catch{localStatus.textContent="Armazenamento indisponível: alterações válidas apenas nesta página."}}
form.append(fields,datalist,submit,localStatus);local.append(el("p","Essas relações são anotações locais, não alteram a Enciclopédia nem são compartilhadas. Não use para segredos em computadores compartilhados.","note"),form);box.append(local);
form.addEventListener("submit",e=>{
 e.preventDefault();const from=a.value.trim(),to=b.value.trim(),kind=relation.value;
 if(!from||!to||norm(from)===norm(to)){localStatus.textContent="Escolha duas entidades diferentes.";return}
 if(custom.length>=300){localStatus.textContent="Limite de 300 relações locais.";return}
 if(custom.some(x=>x.kind===kind&&((x.from===from&&x.to===to)||(x.from===to&&x.to===from)))){localStatus.textContent="Essa relação já existe.";return}
 custom.push({from,to,kind});addCustomNames();save();fillFocus(from);refreshList();kindFilter.value="";page=0;render();a.value="";b.value="";
});
render();
const q=new URLSearchParams(location.search),initial=Object.hasOwn(A,q.get("regiao"))?q.get("regiao"):"Aurelion";show(initial,A[initial].sites.includes(q.get("local"))?q.get("local"):null);
})();
