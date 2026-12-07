"use strict";
const ns="http://www.w3.org/2000/svg",map=document.getElementById("mapa"),buttons=document.getElementById("regioes"),detail=document.getElementById("detalhe"),paths={},btns={};
const make=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
const svg=(tag,attrs)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
const defs=svg("defs",{});map.append(defs);
const ocean=svg("radialGradient",{id:"ocean"});ocean.append(svg("stop",{offset:"0%","stop-color":"#426e72"}),svg("stop",{offset:"100%","stop-color":"#173b48"}));defs.append(ocean);
const paper=svg("filter",{id:"paper",x:"0%",y:"0%",width:"100%",height:"100%"});paper.append(svg("feTurbulence",{type:"fractalNoise",baseFrequency:".75",numOctaves:"3",stitchTiles:"stitch",result:"noise"}),svg("feColorMatrix",{in:"noise",type:"saturate",values:"0"}),svg("feComponentTransfer",{}));paper.lastChild.append(svg("feFuncA",{type:"linear",slope:".12"}));defs.append(paper);
map.append(svg("rect",{width:820,height:520,fill:"url(#ocean)"}));
for(let x=20;x<820;x+=40)map.append(svg("path",{d:"M"+x+" 0V520",stroke:"#b4cfca",opacity:".08"}));
for(let y=20;y<520;y+=40)map.append(svg("path",{d:"M0 "+y+"H820",stroke:"#b4cfca",opacity:".08"}));
const terrainLayer=svg("g",{"pointer-events":"none"}),routes=svg("g",{"pointer-events":"none"}),places=svg("g",{}),labels=svg("g",{"pointer-events":"none"});
const palette={Aurelion:["#a6b17c","#748f63"],Vharak:["#d6d5c2","#8fa4a4"],Sylvaran:["#75935e","#426d4b"],Qadresh:["#d8bf80","#af8651"],Namaris:["#a1bda0","#638e87"]};
for(const [name,d] of Object.entries(window.ATLAS)){
 const grad=svg("linearGradient",{id:"land-"+name,x1:"0",y1:"0",x2:".7",y2:"1"});grad.append(svg("stop",{offset:"0%","stop-color":palette[name][0]}),svg("stop",{offset:"100%","stop-color":palette[name][1]}));defs.append(grad);
 const clip=svg("clipPath",{id:"clip-"+name});clip.append(svg("path",{d:d.shape}));defs.append(clip);
 const g=svg("g",{role:"button",tabindex:"0","aria-label":name,"aria-pressed":"false",style:"cursor:pointer"}),p=svg("path",{d:d.shape,fill:"url(#land-"+name+")",stroke:"#414d3f","stroke-width":"1.5","stroke-linejoin":"round"});
 g.append(p);map.append(g);g.onclick=()=>show(name);g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();show(name)}};paths[name]=g;
 const t=svg("text",{x:d.x,y:d.y,fill:"#fff6db","font-size":"17","font-family":"Georgia,serif","font-weight":"bold","text-anchor":"middle","paint-order":"stroke",stroke:"#36483b","stroke-width":"3.5"});t.textContent=name;labels.append(t);
 const b=make("button",name);b.className="secondary";b.onclick=()=>show(name);buttons.append(b);btns[name]=b;
}
const line=(layer,d,attrs)=>layer.append(svg("path",{d,fill:"none","stroke-linecap":"round","stroke-linejoin":"round",...attrs}));
function mountain(g,x,y,s){const a=svg("g",{transform:"translate("+x+" "+y+") scale("+s+")"});a.append(svg("path",{d:"M-12 8L0 -15 12 8Z",fill:"#717b72",stroke:"#46574e","stroke-width":".8"}),svg("path",{d:"M0 -15L-5 -5 0 -7 4 -2 7 -1Z",fill:"#f2ebd7"}),svg("path",{d:"M0 -15L4 8 12 8Z",fill:"#46574e",opacity:".45"}));g.append(a)}
function tree(g,x,y,s){const a=svg("g",{transform:"translate("+x+" "+y+") scale("+s+")"});a.append(svg("path",{d:"M0 -10L-6 0H-3L-8 6H-1V10H1V6H8L3 0H6Z",fill:"#315d43",stroke:"#264b38","stroke-width":".6"}));g.append(a)}
function dune(g,x,y,s){line(g,"M"+(x-12*s)+" "+y+"q"+12*s+" "+(-11*s)+" "+24*s+" 0",{stroke:"#916b42","stroke-width":1.3,opacity:".7"})}
const clipped={};for(const name of Object.keys(window.ATLAS)){clipped[name]=svg("g",{"clip-path":"url(#clip-"+name+")"});terrainLayer.append(clipped[name])}
for(let i=0;i<29;i++){const x=180+i*15,y=102+Math.sin(i*1.3)*16;mountain(clipped.Vharak,x,y,.8+(i%4)*.12)}
for(let i=0;i<18;i++){mountain(clipped.Vharak,226+i*20,63+Math.sin(i*.8)*11,.55+(i%3)*.13)}
for(let i=0;i<95;i++){const x=94+(i*47)%306,y=288+(i*31)%161;tree(clipped.Sylvaran,x,y,.65+(i%4)*.13)}
for(let i=0;i<27;i++){tree(clipped.Aurelion,158+(i*53)%320,159+(i*29)%103,.5+(i%3)*.1)}
for(let i=0;i<24;i++){dune(clipped.Qadresh,398+(i*41)%178,312+(i*29)%140,.55+(i%3)*.16)}
for(let i=0;i<12;i++){mountain(clipped.Qadresh,391+i*10,308+Math.sin(i*.9)*15,.58)}
for(let i=0;i<18;i++){tree(clipped.Namaris,548+(i*23)%133,132+(i*31)%139,.5)}
const river=(g,d)=>{line(g,d,{stroke:"#e5d8b0","stroke-width":4,opacity:".6"});line(g,d,{stroke:"#416f88","stroke-width":2.1})};
river(terrainLayer,"M345 123Q331 161 355 185T333 231Q315 260 267 278T184 331Q150 347 82 344");
river(terrainLayer,"M455 143Q425 177 461 205T492 249Q530 268 580 263L635 255");
river(terrainLayer,"M408 315Q453 347 470 382T506 450");
terrainLayer.append(svg("ellipse",{cx:217,cy:369,rx:17,ry:8,fill:"#578896",stroke:"#d1d4aa","stroke-width":1}),svg("ellipse",{cx:504,cy:354,rx:8,ry:4,fill:"#629c9a",stroke:"#ccb681","stroke-width":1}));
const points={Aurelion:[[277,207],[404,188],[346,249]],Vharak:[[317,109],[438,75],[518,115]],Sylvaran:[[163,312],[217,369],[300,399]],Qadresh:[[504,354],[441,328],[546,414]],Namaris:[[674,180],[743,282],[630,235]]};
const routeData=[["Rota das Coroas","M317 109Q280 155 277 207T346 249Q406 277 441 328"],["Estrada dos Bosques","M277 207Q229 257 163 312T217 369L300 399"],["Rota das Caravanas","M441 328Q470 333 504 354L546 414"],["Rota Oriental","M404 188Q512 194 630 235L674 180"],["Rota Costeira","M630 235Q694 241 743 282"]];
for(const [n,d] of routeData){const p=svg("path",{d,fill:"none",stroke:"#654b37","stroke-width":"1.5","stroke-dasharray":"5 4","stroke-linecap":"round",opacity:".85"});const t=svg("title",{});t.textContent=n;p.append(t);routes.append(p)}
map.append(terrainLayer,routes);
const texture=svg("rect",{width:820,height:520,filter:"url(#paper)","pointer-events":"none",opacity:".32"});map.append(texture);
let selectedSite=null;
for(const [name,coords] of Object.entries(points)){coords.forEach(([x,y],i)=>{const site=window.ATLAS[name].sites[i];const g=svg("g",{role:"button",tabindex:"0","aria-label":site,style:"cursor:pointer"}),hit=svg("circle",{cx:x,cy:y,r:12,fill:"transparent"}),dot=svg("circle",{cx:x,cy:y,r:4.5,fill:"#ffe0a0",stroke:"#493e2a","stroke-width":1.5});const title=svg("title",{});title.textContent=site;g.append(hit,dot,title);g.onclick=()=>show(name,site);g.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();show(name,site)}};places.append(g)})}
map.append(places,labels);
const compass=svg("g",{transform:"translate(755 72)","pointer-events":"none"});compass.append(svg("circle",{r:26,fill:"#244b53",stroke:"#d9c49a"}),svg("path",{d:"M0 -24L6 0 0 24 -6 0Z",fill:"#d9c49a"}),svg("path",{d:"M-24 0H24",stroke:"#d9c49a"}));const north=svg("text",{y:-33,fill:"#eeddb7","text-anchor":"middle","font-family":"Georgia,serif","font-size":13});north.textContent="N";compass.append(north);map.append(compass);
const border=svg("rect",{x:8,y:8,width:804,height:504,rx:6,fill:"none",stroke:"#d4c198","stroke-width":1.2,"pointer-events":"none"});map.append(border);

const siteInfo={"Ponte das Coroas":{"description":"Uma antiga ponte de pedra sobre um rio comercial, passagem estratégica de viajantes e mercadores."},"Fortaleza do Alvorecer":{"description":"Fortificação que vigia as planícies e os caminhos de acesso ao interior."},"Estrada dos Mercadores":{"description":"Corredor terrestre entre assentamentos, feiras e postos de descanso."},"Passo de Pedrafria":{"description":"Passagem montanhosa sujeita ao frio e a mudanças bruscas de tempo."},"Vale das Geadas":{"description":"Vale cercado por montanhas, com comunidades adaptadas ao inverno."},"Mina do Eco":{"description":"Galerias minerais profundas onde sons e reflexos confundem exploradores."},"Bosque dos Ecos":{"description":"Bosque antigo percorrido por trilhas discretas e tradições locais."},"Lago Velado":{"description":"Águas tranquilas envolvidas em névoa e vegetação densa."},"Santuário das Raízes":{"description":"Lugar ritual antigo, associado à preservação de conhecimentos naturais."},"Oásis da Lua":{"description":"Fonte de água e repouso entre caminhos áridos; ponto de encontro de caravanas."},"Cânion dos Ventos":{"description":"Desfiladeiro de encostas rochosas, exposto aos ventos e à erosão."},"Ruínas de Âmbar":{"description":"Vestígios de uma civilização antiga parcialmente soterrados pela areia."},"Farol das Brumas":{"description":"Marco costeiro que orienta embarcações em condições de baixa visibilidade."},"Ilha do Horizonte":{"description":"Ilha periférica voltada à exploração marítima e ao abrigo de navegadores."},"Porto das Sete Velas":{"description":"Porto comercial de encontro entre rotas costeiras e marítimas."}};
function siteArt(name,region){return window.RPGArt(name);}
function show(name,site=null){const d=window.ATLAS[name];selectedSite=site;for(const k of Object.keys(paths)){paths[k].setAttribute("aria-pressed",String(k===name));paths[k].firstChild.setAttribute("stroke",k===name?"#f7e5ac":"#414d3f");paths[k].firstChild.setAttribute("stroke-width",k===name?"3.5":"1.5");btns[k].setAttribute("aria-pressed",String(k===name));btns[k].className=k===name?"":"secondary"}detail.replaceChildren(make("h3",site||name),...(site?[make("p",name+" · Ponto de interesse"),siteArt(site,name),make("p",siteInfo[site]?.description||""),make("p","Referência temática; posição e pertencimento nacional ainda propostos.")]:[window.RPGArt(name),make("p",d.terrain)]),make("h4","Nações e entidades políticas"),make("p",d.nations.join(" • ")),make("h4","Destinos propostos"));const list=make("ul");for(const s of d.sites){const li=make("li"),b=make("button",s);b.className="secondary";b.onclick=()=>show(name,s);li.append(b);list.append(li)}detail.append(list);if(site){const back=make("button","Voltar à região");back.className="secondary";back.onclick=()=>show(name);detail.append(back,make("p",""));}const a=make("a","Consultar enciclopédia");a.href="enciclopedia.html";detail.append(a)}
document.getElementById("toggleRotas").addEventListener("change",e=>routes.style.display=e.target.checked?"":"none");document.getElementById("toggleRelevo").addEventListener("change",e=>terrainLayer.style.display=e.target.checked?"":"none");document.getElementById("toggleLocais").addEventListener("change",e=>places.style.display=e.target.checked?"":"none");show("Aurelion");
