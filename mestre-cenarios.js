(()=>{
"use strict";
const A=window.ATLAS,B=window.BESTIARIO,C=window.CATALOGOS;
const types=["Cidade","Vilarejo","Masmorra","Caverna","Fortaleza","Ruínas","Acampamento","Campo de batalha"];
const sizes=["Pequeno","Médio","Grande"];
const styles=["Pergaminho","Noturno","Floresta"];
const palettes={
 Pergaminho:{paper:"#e2d1a6",ground:"#c5b383",ink:"#463c2b",wall:"#77634a",road:"#f0ddb0",roof:"#95644a",water:"#829da0",green:"#78835b",floor:"#eee0bb",marker:"#643b2d"},
 Noturno:{paper:"#202d35",ground:"#34444c",ink:"#e6d6ac",wall:"#81908a",road:"#50636d",roof:"#59616c",water:"#365975",green:"#526d60",floor:"#5b6969",marker:"#ead69e"},
 Floresta:{paper:"#c8c9a3",ground:"#a3b18a",ink:"#303c2e",wall:"#6c7256",road:"#ddd6a6",roof:"#996c46",water:"#6e9c9d",green:"#536e46",floor:"#e1dbb1",marker:"#5a3d2c"}};
const W=900,H=600,ns="http://www.w3.org/2000/svg",key="rpg-dos-guri-cenarios-v1";
const E=(tag,t,cls)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=t;if(cls)n.className=cls;return n};
const S=(tag,attrs={},t)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));if(t!==undefined)n.textContent=t;return n};
const btn=(t,f,main=false)=>{const b=E("button",t,main?"":"secondary");b.type="button";b.onclick=f;return b};
const opt=(v,t=v)=>{const o=E("option",t);o.value=v;return o};
const lab=(t,n)=>{const l=E("label",t);l.append(n);return l};
const clip=(v,n)=>typeof v==="string"?v.slice(0,n):"";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const copy=x=>JSON.parse(JSON.stringify(x));
const uid=()=>crypto.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2);
function rng(seed){let x=2166136261;for(const ch of seed)x=Math.imul(x^ch.charCodeAt(0),16777619);return ()=>{x+=0x6D2B79F5;let t=Math.imul(x^x>>>15,1|x);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}}
const POI={
 Cidade:["Portão principal","Praça do mercado","Estalagem","Templo","Oficina","Torre de vigia","Arquivo","Bairro mercantil"],
 Vilarejo:["Poço","Casa comunal","Celeiro","Moinho","Estalagem","Ponte","Horta","Capela"],
 Masmorra:["Entrada","Antecâmara","Câmara de guarda","Biblioteca antiga","Sala de mecanismos","Câmara de tesouros","Santuário","Saída alternativa"],
 Caverna:["Entrada","Galeria de cristais","Lago subterrâneo","Estreitamento","Câmara profunda","Refúgio","Nascente","Passagem lateral"],
 Fortaleza:["Portão fortificado","Pátio","Quartel","Arsenal","Torre de observação","Salão principal","Depósito","Passagem de serviço"],
 Ruínas:["Entrada das ruínas","Arco partido","Pátio abandonado","Vestígios de inscrições","Câmara desabada","Altar antigo","Fundação","Trilha de saída"],
 Acampamento:["Entrada","Fogueira central","Tenda de comando","Provisões","Abrigo","Posto de vigia","Estábulo","Ponto de água"],
 "Campo de batalha":["Acesso oeste","Elevação","Área de cobertura","Ponte","Trincheira abandonada","Ruína","Ponto de reunião","Rota de retirada"]};
const prompts=["Uma informação contradiz a versão mais conhecida.","Um vestígio aponta para outro ponto do mapa.","Um habitante ou explorador pede ajuda.","Um obstáculo pode ser evitado por outro caminho.","Uma descoberta oferece uma escolha moral.","Um recurso importante está em disputa.","Um sinal recente revela atividade desconhecida.","Uma passagem permite explorar sem confronto."];
function clean(raw){
 if(!raw||typeof raw!=="object"||!types.includes(raw.type)||!Object.hasOwn(A,raw.region))return null;
 const site=A[raw.region].sites.includes(raw.site)?raw.site:"";
 const seed=clip(raw.seed,80).trim()||"cronicas";
 const pts=Array.isArray(raw.points)?raw.points.slice(0,12).filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)).map((p,i)=>({name:clip(p.name,100)||"Ponto "+(i+1),note:clip(p.note,1500),x:clamp(p.x,30,W-30),y:clamp(p.y,40,H-30)})):[];
 return {id:clip(raw.id,120)||uid(),name:clip(raw.name,120)||raw.type+" de "+raw.region,type:raw.type,region:raw.region,site,size:sizes.includes(raw.size)?raw.size:"Médio",style:styles.includes(raw.style)?raw.style:"Pergaminho",seed,grid:!!raw.grid,description:clip(raw.description,4000),creature: B.some(b=>b.nome===raw.creature&&b.continentes.includes(raw.region))?raw.creature:"",reward:clip(raw.reward,160),points:pts};
}
function geometry(m){
 const r=rng(m.seed+"|"+m.type+"|"+m.size),n=sizes.indexOf(m.size),num=[5,6,8][n];
 const between=(a,b)=>a+r()*(b-a),rooms=[],features=[];
 if(m.type==="Masmorra"||m.type==="Caverna"||m.type==="Ruínas"){
  for(let i=0;i<num;i++){const col=i%4,row=Math.floor(i/4),x=115+col*218+between(-24,24),y=160+row*270+between(-27,27);rooms.push({x,y,w:between(100,155),h:between(82,135)})}
 }else if(m.type==="Fortaleza"){
  rooms.push(...[{x:450,y:475,w:95,h:65},{x:450,y:310,w:130,h:100},{x:255,y:200,w:110,h:90},{x:645,y:200,w:110,h:90},{x:210,y:430,w:85,h:80},{x:450,y:145,w:145,h:100},{x:690,y:430,w:85,h:80},{x:680,y:310,w:85,h:65}].slice(0,num));
 }else if(m.type==="Cidade"||m.type==="Vilarejo"){
  rooms.push(...[{x:450,y:475},{x:450,y:300},{x:565,y:220},{x:330,y:220},{x:225,y:390},{x:675,y:390},{x:250,y:135},{x:650,y:130}].slice(0,num).map(a=>({...a,w:65,h:45})));
  const step=m.type==="Cidade"?42:75,margin=m.type==="Cidade"?76:115;
  for(let y=margin;y<H-margin;y+=step)for(let x=margin;x<W-margin;x+=step){
   if(Math.abs(x-450)<65||Math.abs(y-300)<48||rooms.some(a=>Math.abs(a.x-x)<70&&Math.abs(a.y-y)<53)||r()<(m.type==="Cidade"?.19:.44))continue;
   features.push({x:x+between(-8,8),y:y+between(-8,8),w:between(20,step-7),h:between(18,step-9),rot:between(-12,12)});
  }
 }else if(m.type==="Acampamento"){
  rooms.push(...Array.from({length:num},(_,i)=>{const a=2*Math.PI*(i===0?0:i-1)/Math.max(1,num-1);return i===1?{x:450,y:300,w:50,h:50}:{x:450+245*Math.sin(a),y:300+178*Math.cos(a),w:60,h:55}}));
 }else{
  rooms.push(...[{x:110,y:300},{x:300,y:130},{x:285,y:430},{x:455,y:310},{x:640,y:140},{x:650,y:430},{x:790,y:300},{x:760,y:500}].slice(0,num).map(a=>({...a,w:85,h:60})));
 }
 return {r,rooms,features};
}
function create(config){
 const m=clean({...config,id:uid(),points:[]});const {rooms,r}=geometry(m);
 m.points=rooms.map((a,i)=>({name:POI[m.type][i],note:prompts[i],x:a.x,y:a.y}));
 const list=B.filter(b=>b.continentes.includes(m.region));m.creature=list[Math.floor(r()*list.length)]?.nome||"";
 const rewards=C.items.filter(x=>["Comum","Incomum"].includes(x.raridade));m.reward=rewards[Math.floor(r()*rewards.length)]?.nome||"Informação útil";
 m.description=m.type+" proposto nos arredores de "+(m.site||m.region)+". "+A[m.region].terrain+" Os acontecimentos e vínculos abaixo são sugestões de campanha.";
 return m;
}
function map(m,{markers=true,onSelect=null,selected=-1}={}){
 const p=palettes[m.style],g=geometry(m),{r,rooms,features}=g;
 const root=S("svg",{xmlns:ns,viewBox:"0 0 900 600",width:W,height:H,role:"group","aria-label":"Mapa de "+m.name});
 const rect=(x,y,w,h,fill,stroke="none",sw=1,rx=0)=>S("rect",{x,y,width:w,height:h,fill,stroke,"stroke-width":sw,rx});
 const circle=(cx,cy,rad,fill,stroke="none",sw=1)=>S("circle",{cx,cy,r:rad,fill,stroke,"stroke-width":sw});
 const path=(d,fill,stroke,sw=1)=>S("path",{d,fill,stroke,"stroke-width":sw,"stroke-linejoin":"round","stroke-linecap":"round"});
 const line=(x1,y1,x2,y2,stroke,sw=1)=>S("line",{x1,y1,x2,y2,stroke,"stroke-width":sw});
 root.append(rect(0,0,W,H,p.paper),rect(13,13,W-26,H-26,p.ground,p.ink,2,9));
 for(let i=0;i<280;i++){const dot=circle(22+r()*856,22+r()*556,0.6+r()*1.7,p.ink);dot.setAttribute("opacity",".10");root.append(dot)}
 const outdoors=!["Masmorra","Caverna"].includes(m.type);
 if(outdoors){
  for(let i=0;i<72;i++){const x=32+r()*836,y=35+r()*530;if(rooms.some(a=>Math.hypot(a.x-x,a.y-y)<85)||features.some(a=>Math.abs(a.x-x)<30&&Math.abs(a.y-y)<30))continue;if((m.type==="Cidade"||m.type==="Vilarejo")&&(Math.abs(x-450)<45||Math.abs(y-300)<30))continue;const t=7+r()*12;root.append(circle(x,y,t,p.green,p.ink,.7),line(x-t*.5,y+t*.55,x+t*.5,y-t*.55,p.ink,.65))}
 }
 function room(a,broken=false){root.append(rect(a.x-a.w/2,a.y-a.h/2,a.w,a.h,p.floor,p.wall,7,5));if(broken)root.append(path("M "+(a.x-a.w/2)+" "+a.y+" l 22 -18 15 23","none",p.ground,9));}
 function corridor(a,b,sw=24){root.append(path("M "+a.x+" "+a.y+" H "+b.x+" V "+b.y,"none",p.wall,sw+8),path("M "+a.x+" "+a.y+" H "+b.x+" V "+b.y,"none",p.floor,sw))}
 if(m.type==="Masmorra"||m.type==="Ruínas"){for(let i=1;i<rooms.length;i++){if(i===4)corridor(rooms[2],rooms[i]);else corridor(rooms[i-1],rooms[i])}if(rooms.length>5)corridor(rooms[1],rooms[5]);rooms.forEach(a=>room(a,m.type==="Ruínas"));if(m.type==="Ruínas")for(let i=0;i<30;i++)root.append(rect(30+r()*830,40+r()*510,7+r()*15,4+r()*9,p.wall,p.ink,.6,2))}
 else if(m.type==="Caverna"){
  for(let i=1;i<rooms.length;i++){const a=rooms[i-1],b=rooms[i];root.append(path("M "+a.x+" "+a.y+" Q "+b.x+" "+a.y+" "+b.x+" "+b.y,"none",p.wall,54),path("M "+a.x+" "+a.y+" Q "+b.x+" "+a.y+" "+b.x+" "+b.y,"none",p.floor,39))}
  rooms.forEach((a,i)=>{const pts=Array.from({length:14},(_,j)=>{const ang=j*Math.PI/7,k=.8+r()*.35;return [a.x+Math.cos(ang)*a.w*.62*k,a.y+Math.sin(ang)*a.h*.62*k].join(",")}).join(" ");root.append(S("polygon",{points:pts,fill:i===2?p.water:p.floor,stroke:p.wall,"stroke-width":6}));if(i===1)for(let j=0;j<7;j++){const x=a.x-45+r()*90,y=a.y-30+r()*60;root.append(path("M "+x+" "+y+" l -7 -14 6 -12 8 18 Z",p.water,p.ink,1))}})
 }else if(m.type==="Fortaleza"){
  root.append(rect(135,80,630,440,p.floor,p.wall,18,12));
  for(const [x,y] of [[135,80],[765,80],[135,520],[765,520]])root.append(circle(x,y,39,p.wall,p.ink,3),circle(x,y,24,p.floor,p.ink,2));
  root.append(rect(421,505,58,28,p.road,p.ink,2));rooms.forEach((a,i)=>{if(i!==1)room(a);else root.append(circle(a.x,a.y,47,p.road,p.wall,2))})
 }else if(["Cidade","Vilarejo"].includes(m.type)){
  root.append(path("M 450 20 V 580 M 20 300 H 880","none",p.road,m.type==="Cidade"?31:24));
  for(const a of rooms)root.append(path("M "+a.x+" "+a.y+" V 300","none",p.road,13));
  if(m.type==="Cidade")root.append(rect(58,55,784,490,"none",p.wall,10,25),rect(422,533,56,18,p.road));
  for(const a of features){const b=rect(a.x-a.w/2,a.y-a.h/2,a.w,a.h,p.roof,p.ink,1,2);b.setAttribute("transform","rotate("+a.rot+" "+a.x+" "+a.y+")");root.append(b,line(a.x-a.w/2,a.y,a.x+a.w/2,a.y,p.ink,.7))}
  rooms.forEach((a,i)=>{if(i===1)root.append(rect(a.x-60,a.y-35,120,70,p.floor,p.ink,2,6),circle(a.x,a.y,12,p.water,p.ink,2));else root.append(rect(a.x-a.w/2,a.y-a.h/2,a.w,a.h,p.roof,p.ink,2,3))})
 }else if(m.type==="Acampamento"){
  root.append(path("M 110 300 Q 450 540 790 300","none",p.road,22),circle(450,300,82,p.road,p.ink,1));
  rooms.forEach((a,i)=>{if(i===1){root.append(circle(a.x,a.y,23,p.wall,p.ink,2),path("M 435 309 Q 425 290 449 268 Q 450 290 463 281 Q 478 313 450 321 Z","#d58a48",p.ink,2));return}root.append(path("M "+(a.x-34)+" "+(a.y+25)+" L "+a.x+" "+(a.y-35)+" L "+(a.x+34)+" "+(a.y+25)+" Z",p.floor,p.ink,2),line(a.x,a.y-35,a.x,a.y+25,p.wall,2))})
 }else{
  root.append(path("M 420 15 Q 550 160 450 300 T 490 585","none",p.water,64),rect(398,286,130,42,p.road,p.ink,3));
  rooms.forEach((a,i)=>{if(i===1){for(let j=1;j<=3;j++)root.append(S("ellipse",{cx:a.x,cy:a.y,rx:25*j,ry:14*j,fill:"none",stroke:p.wall,"stroke-width":2}))}else if(i!==3){root.append(path("M "+(a.x-48)+" "+a.y+" l 20 -18 24 20 26 -19 22 16","none",p.wall,8));if(i===5)room(a,true)}})
 }
 if(m.grid){const group=S("g",{opacity:".23"});for(let x=25;x<W;x+=25)group.append(line(x,15,x,H-15,p.ink,.65));for(let y=25;y<H;y+=25)group.append(line(15,y,W-15,y,p.ink,.65));root.append(group)}
 root.append(path("M 850 80 L 850 38 L 842 55 L 850 50 L 858 55 Z",p.ink,p.ink,1),S("text",{x:850,y:32,fill:p.ink,"text-anchor":"middle","font-size":14,"font-family":"Georgia"},"N"));
 if(markers)m.points.forEach((a,i)=>{const group=S("g",onSelect?{role:"button",tabindex:0,"aria-label":(i+1)+". "+a.name,cursor:"pointer"}:{});group.append(circle(a.x,a.y,i===selected?16:13,p.marker,p.floor,i===selected?4:2),S("text",{x:a.x,y:a.y+5,fill:p.floor,"font-size":14,"font-weight":700,"text-anchor":"middle","font-family":"sans-serif"},i+1),S("title",{},a.name));if(onSelect){group.addEventListener("click",()=>onSelect(i));group.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSelect(i)}})}root.append(group)});
 return root;
}
function dl(data,name,mime){const u=URL.createObjectURL(new Blob([data],{type:mime}));const a=E("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)}
const filename=m=>m.name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-zA-Z0-9_-]+/g,"-").slice(0,70)||"cenario";
function exportMap(m,markers){dl(new XMLSerializer().serializeToString(map(m,{markers})),filename(m)+(markers?"-mestre":"-jogadores")+".svg","image/svg+xml")}
function exportText(m){dl([m.name,m.type+" · "+m.region+" · "+(m.site||"Local livre"),m.description,"Criatura opcional: "+(m.creature||"Nenhuma"),"Recompensa: "+m.reward,...m.points.map((p,i)=>(i+1)+". "+p.name+"\n"+p.note)].join("\n\n"),filename(m)+".txt","text/plain;charset=utf-8")}
function library(){const raw=JSON.parse(localStorage.getItem(key)||"[]");if(!Array.isArray(raw))throw Error("Biblioteca inválida");return raw.map(clean).filter(Boolean)}
function editor(host,model,options={}){
 let m=copy(model),selected=0,markers=true;
 const status=E("p",undefined,"note"),visual=E("div",undefined,"scenario-visual"),fields=E("div",undefined,"scenario-fields"),point=E("div",undefined,"tile"),bar=E("div",undefined,"actions"),list=E("div",undefined,"scenario-points");status.setAttribute("role","status");
 host.append(bar,status,visual,list,fields,point);
 function sync(){m.name=name.value.trim()||m.name;m.description=description.value;m.creature=creature.value;m.reward=reward.value;m.grid=grid.checked;m.style=style.value}
 const name=E("input"),description=E("textarea"),creature=E("select"),reward=E("input"),grid=E("input"),style=E("select");
 name.value=m.name;name.maxLength=120;description.value=m.description;description.maxLength=4000;description.rows=3;reward.value=m.reward;reward.maxLength=160;grid.type="checkbox";grid.checked=m.grid;style.append(...styles.map(x=>opt(x)));style.value=m.style;creature.append(opt("","Nenhuma"),...B.filter(x=>x.continentes.includes(m.region)).map(x=>opt(x.nome)));creature.value=m.creature;
 fields.append(lab("Nome do cenário",name),lab("Descrição",description),lab("Criatura regional opcional",creature),lab("Recompensa sugerida",reward),lab("Paleta",style),lab("Grade de referência (sem escala oficial)",grid));
 for(const n of [style,grid])n.onchange=()=>{sync();drawMap()};
 const hide=btn("Ocultar marcadores",()=>{markers=!markers;hide.textContent=markers?"Ocultar marcadores":"Mostrar marcadores";drawMap()});
 bar.append(hide,btn("SVG para o mestre",()=>{sync();exportMap(m,true)}),btn("SVG limpo para jogadores",()=>{sync();exportMap(m,false)}),btn("Baixar roteiro",()=>{sync();exportText(m)}),btn("Exportar cenário JSON",()=>{sync();dl(JSON.stringify({format:"rpg-cenario",version:1,scenario:m},null,2),filename(m)+".json","application/json")}));
 if(options.save)bar.append(btn(options.saveLabel||"Salvar alterações",()=>{sync();try{options.save(clean(m));status.textContent="Cenário salvo."}catch(e){status.textContent="Não foi possível salvar: "+e.message}},true));
 if(options.link){const sel=E("select");sel.append(opt("","Escolha uma campanha"),...options.campaigns.map(c=>opt(c.id,c.nome)));bar.append(sel,btn("Vincular à campanha",()=>{sync();if(!sel.value){status.textContent="Selecione uma campanha.";return}options.link(sel.value,clean(m))},true))}
 function drawMap(){visual.replaceChildren(map(m,{markers,selected,onSelect:i=>{selected=i;drawPoint();drawMap()}}));list.replaceChildren(...m.points.map((a,i)=>btn((i+1)+". "+a.name,()=>{selected=i;drawPoint();drawMap()})))}
 function drawPoint(){
  point.replaceChildren(E("h4","Pontos de interesse"),btn("Adicionar ponto",()=>{if(m.points.length>=12){status.textContent="Limite de 12 pontos.";return}m.points.push({name:"Novo ponto",note:"",x:450,y:300});selected=m.points.length-1;drawPoint();drawMap()}));
  const a=m.points[selected];if(!a)return;
  const f=E("form"),title=E("input"),note=E("textarea"),x=E("input"),y=E("input");title.value=a.name;title.maxLength=100;title.required=true;note.value=a.note;note.maxLength=1500;note.rows=3;
  for(const [input,val,min,max] of [[x,a.x,30,W-30],[y,a.y,40,H-30]]){input.type="number";input.min=min;input.max=max;input.step="any";input.required=true;input.value=Math.round(val)}
  const submit=E("button","Aplicar ponto");submit.type="submit";const g=E("div",undefined,"filters");g.append(lab("Nome",title),lab("Posição X",x),lab("Posição Y",y));f.append(g,lab("Notas do mestre",note),submit);
  f.onsubmit=e=>{e.preventDefault();Object.assign(a,{name:title.value.trim()||a.name,note:note.value,x:Number(x.value),y:Number(y.value)});drawPoint();drawMap()};point.append(f,btn("Remover ponto",()=>{m.points.splice(selected,1);selected=Math.max(0,selected-1);drawPoint();drawMap()}));
 }
 drawMap();drawPoint();
}
function render(p,options){
 p.append(E("h2","Gerador visual de cenários"),E("p","Cartografia procedural para preparar aventuras. Escolha um ambiente, explore os pontos numerados e salve uma cópia independente. A mesma semente e configuração reproduzem o desenho; não é uma ilustração gerada por IA."));
 const form=E("form"),f=E("div",undefined,"filters"),type=E("select"),region=E("select"),site=E("select"),size=E("select"),style=E("select"),seed=E("input"),name=E("input");
 for(const [n,arr] of [[type,types],[region,Object.keys(A)],[size,sizes],[style,styles]])n.append(...arr.map(v=>opt(v)));size.value="Médio";seed.maxLength=80;seed.placeholder="Vazia = sorteio";name.maxLength=120;name.placeholder="Opcional";
 function sites(){site.replaceChildren(opt("","Local livre"),...A[region.value].sites.map(v=>opt(v)))}region.onchange=sites;sites();
 f.append(lab("Tipo",type),lab("Região",region),lab("Destino de referência",site),lab("Tamanho",size),lab("Estilo",style),lab("Semente",seed),lab("Nome",name));const gen=E("button","Gerar cenário");gen.type="submit";form.append(f,gen);p.append(form);
 const status=E("p",undefined,"note"),saved=E("div",undefined,"tile"),host=E("div",undefined,"scenario-editor");p.append(status,saved,host);status.setAttribute("role","status");
 let records=[],blocked=false;
 try{records=library()}catch(e){blocked=true;status.textContent="Biblioteca indisponível; dados antigos preservados. "+e.message}
 function write(next){if(blocked)throw Error("Biblioteca bloqueada.");localStorage.setItem(key,JSON.stringify(next));records=next;drawSaved()}
 function open(m){host.replaceChildren();editor(host,m,{campaigns:options.campaigns,link:options.link,saveLabel:"Salvar na biblioteca",save:model=>{const next=records.filter(x=>x.id!==model.id);if(next.length>=100)throw Error("Limite de 100 cenários.");write([...next,model])}})}
 function drawSaved(){saved.replaceChildren(E("h3","Biblioteca de cenários"));for(const m of records){const row=E("div",undefined,"actions");row.append(btn(m.name+" · "+m.type,()=>open(m)),btn("Excluir",()=>{if(confirm("Excluir cenário da biblioteca local? Cópias de campanhas não são afetadas."))try{write(records.filter(x=>x.id!==m.id))}catch(e){status.textContent=e.message}}));saved.append(row)}if(!records.length)saved.append(E("p","Nenhum cenário salvo.","note"));const input=E("input");input.type="file";input.accept=".json,application/json";input.onchange=async()=>{try{const file=input.files[0];if(!file)return;if(file.size>150000)throw Error("Arquivo muito grande.");const data=JSON.parse(await file.text());if(data.format!=="rpg-cenario"||data.version!==1)throw Error("Formato inválido.");const m=clean(data.scenario);if(!m)throw Error("Cenário inválido.");m.id=uid();open(m);status.textContent="Cenário importado como rascunho; salve para manter."}catch(e){status.textContent=e.message}finally{input.value=""}};saved.append(lab("Importar cenário JSON",input))}
 drawSaved();
 form.onsubmit=e=>{e.preventDefault();const sd=seed.value.trim()||uid().slice(0,16);seed.value=sd;const m=create({type:type.value,region:region.value,site:site.value,size:size.value,style:style.value,seed:sd,name:name.value.trim()||type.value+" — "+(site.value||region.value),grid:false});open(m)};
 p.append(E("p","Para sortear uma nova configuração, apague a semente antes de gerar novamente. Dados locais, sem sincronização. A versão limpa não contém os pontos numerados nem as notas.","note"));
}
function project(p,c,options){p.append(E("h3","Cenários da campanha"),E("p","Cópias independentes dos mapas vinculados. São incluídas no backup JSON da campanha."),btn("Criar ou importar cenário",options.open,true));for(const m of (c.scenarios||[]).map(clean).filter(Boolean)){const d=E("details",undefined,"tile");d.append(E("summary",m.name+" · "+m.type),btn("Remover da campanha",()=>{if(confirm("Remover esta cópia da campanha?"))options.remove(m.id)}));editor(d,m,{save:options.save});p.append(d)}if(!c.scenarios?.length)p.append(E("p","Nenhum cenário vinculado."))}
window.MestreCenarios={clean,render,project};
})();
