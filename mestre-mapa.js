(()=>{
"use strict";
const el=(t,v,cls)=>{const n=document.createElement(t);if(v!==undefined)n.textContent=v;if(cls)n.className=cls;return n};
const btn=(t,f)=>{const b=el("button",t,"secondary");b.type="button";b.onclick=f;return b};
const opt=(v,t=v)=>{const o=el("option",t);o.value=v;return o};
const lab=(t,n)=>{const l=el("label",t);l.append(n);return l};
const A=window.ATLAS,C=window.CATALOGOS;
const pick=a=>a[Math.floor(Math.random()*a.length)];
function context(reg,site,mode){
 const region=A[reg],npcs=C.npcs.filter(n=>n.regiao===reg),npc=npcs.find(n=>n.local===site)||pick(npcs);
 const prefer={"Investigação":["Véu Cinzento","Sociedade dos Antiquários"],"Mistério arcano":["Conclave Arcano","Círculo do Último Selo"],"Exploração":["Liga dos Aventureiros","Sociedade dos Antiquários"],"Diplomacia":["Assembleia das Nações","Consórcio das Rotas"],"Intriga política":["Assembleia das Nações","Véu Cinzento"],"Sobrevivência":["Consórcio das Rotas","Liga dos Aventureiros"],"Resgate":["Liga dos Aventureiros","Consórcio das Rotas"],"Aventura clássica":["Liga dos Aventureiros","Companhia da Lâmina Livre"]};
 const pool=C.orgs.filter(o=>(prefer[mode]||[]).includes(o.nome)||o.nome===npc?.organizacao);
 const org=pick(pool.length?pool:C.orgs);
 return {org,npc,text:reg+" — "+region.terrain+"\nDestino: "+site+"\nNações de referência: "+region.nations.join(", ")+". Não atribua o destino a uma nação sem decisão do mestre.\nOutros destinos próximos em termos regionais: "+region.sites.filter(s=>s!==site).join(", ")+".\nA associação com NPCs, organizações e eventos é uma proposta de campanha, não um fato oficial."};
}
const kinds=["Início","Investigação","Exploração","Interação","Combate","Decisão","Conclusão","Outra"];
const outcomes=["Continuidade","Sucesso","Falha","Alternativa"];
const clip=(s,n)=>typeof s==="string"?s.slice(0,n):"";
function clean(raw){
 if(!raw||!Array.isArray(raw.nodes)||!Array.isArray(raw.edges))return {nodes:[],edges:[]};
 const ids=new Set(),nodes=[];
 for(const n of raw.nodes.slice(0,80)){if(!n||typeof n.id!=="string"||!n.id||n.id.length>150||ids.has(n.id)||!clip(n.title,180).trim())continue;ids.add(n.id);nodes.push({id:n.id,title:clip(n.title,180),kind:kinds.includes(n.kind)?n.kind:"Outra",notes:clip(n.notes,8000),refs:clip(n.refs,500),x:Math.min(1500,Math.max(0,Number(n.x)||0)),y:Math.min(3000,Math.max(0,Number(n.y)||0))})}
 const edges=[];for(const r of raw.edges.slice(0,400)){if(!r||!ids.has(r.from)||!ids.has(r.to)||!outcomes.includes(r.kind))continue;const edge={from:r.from,to:r.to,kind:r.kind,label:clip(r.label,180)};if(!edges.some(x=>JSON.stringify(x)===JSON.stringify(edge)))edges.push(edge)}
 return {nodes,edges};
}
function initial(c){
 const nodes=[],edges=[];
 const b=c.branch;
 if(b&&b.nodes){Object.entries(b.nodes).forEach(([id,n],i)=>{nodes.push({id,title:n.title,kind:i===0?"Início":n.choices?.length?"Outra":"Conclusão",notes:n.read+"\n\n"+n.guide,refs:"",x:20+i%3*240,y:20+Math.floor(i/3)*125});for(const a of n.choices||[])for(const k of ["good","bad"])if(a[k])edges.push({from:id,to:a[k].to,kind:k==="good"?"Sucesso":"Falha",label:a.label})})}
 else (c.lists.sessoes||[]).forEach((n,i)=>{nodes.push({id:"cap-"+i,title:n.nome,kind:i===0?"Início":"Outra",notes:n.cenas,refs:"",x:20+i%3*240,y:20+Math.floor(i/3)*125});if(i)edges.push({from:"cap-"+(i-1),to:"cap-"+i,kind:"Continuidade",label:""})});
 return clean({nodes,edges});
}
const ns="http://www.w3.org/2000/svg", svg=(tag,attrs)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
function render(p,c,save){
 let model=c.storyMap?clean(c.storyMap):initial(c),selected=model.nodes[0]?.id||"";
 const wrap=el("div",undefined,"story-map"),status=el("p",undefined,"note"),board=el("div",undefined,"story-board"),editor=el("div",undefined,"tile"),connections=el("div",undefined,"tile");
 status.setAttribute("role","status");
 p.append(el("h3","Mapa narrativo da campanha"),el("p","Organize cenas e possibilidades antes da sessão. O mapa é uma cópia editável do roteiro: não altera as cenas geradas nem registra resultados de jogo.","note"),wrap);
 const tools=el("div",undefined,"actions");
 tools.append(btn("Nova cena",()=>{if(model.nodes.length>=80){status.textContent="Limite de 80 cenas.";return}const i=model.nodes.length;const id=crypto.randomUUID?.()||Date.now()+"-"+Math.random();model.nodes.push({id,title:"Nova cena",kind:"Outra",notes:"",refs:"",x:20+i%3*240,y:Math.min(3000,20+Math.floor(i/3)*110)});selected=id;draw()}),btn("Recriar a partir do roteiro",()=>{if(confirm("Substituir a edição do mapa pelo roteiro original?")){model=initial(c);selected=model.nodes[0]?.id||"";draw()}}),btn("Salvar mapa",()=>save(clean(model))));
 wrap.append(tools,status,board,editor,connections);
 const palette={"Continuidade":"#c7b789","Sucesso":"#7fbc92","Falha":"#dc8b80","Alternativa":"#80a9cc"};
 function drawBoard(){
  board.replaceChildren();
  const w=Math.max(720,...model.nodes.map(n=>n.x+215)),h=Math.max(250,...model.nodes.map(n=>n.y+110));
  const canvas=el("div",undefined,"story-canvas");canvas.style.width=w+"px";canvas.style.height=h+"px";
  const lines=svg("svg",{width:w,height:h,"aria-hidden":"true"});
  for(const r of model.edges){const a=model.nodes.find(n=>n.id===r.from),b=model.nodes.find(n=>n.id===r.to);if(!a||!b)continue;const x=a.x+100,y=a.y+45,X=b.x+100,Y=b.y+45;if(a.id===b.id){lines.append(svg("path",{d:"M "+(x+90)+" "+y+" q 70 -80 0 -40",fill:"none",stroke:palette[r.kind],"stroke-width":2}));continue}lines.append(svg("line",{x1:x,y1:y,x2:X,y2:Y,stroke:palette[r.kind],"stroke-width":2,"stroke-dasharray":r.kind==="Falha"?"6 4":"none"}));const angle=Math.atan2(Y-y,X-x),ax=X-Math.cos(angle)*45,ay=Y-Math.sin(angle)*45;lines.append(svg("path",{d:"M "+ax+" "+ay+" l "+(-12*Math.cos(angle-.5))+" "+(-12*Math.sin(angle-.5))+" l "+(12*Math.cos(angle+.5)-12*Math.cos(angle-.5))+" "+(12*Math.sin(angle+.5)-12*Math.sin(angle-.5))+" Z",fill:palette[r.kind]}))}
  canvas.append(lines);
  for(const n of model.nodes){const b=btn(n.title,()=>{selected=n.id;draw()});b.className="story-node"+(n.id===selected?" selected":"");b.style.left=n.x+"px";b.style.top=n.y+"px";b.prepend(el("small",n.kind));b.setAttribute("aria-pressed",String(n.id===selected));let drag=null,moved=false;
   b.addEventListener("pointerdown",e=>{if(e.button!==0)return;drag={x:e.clientX,y:e.clientY,nx:n.x,ny:n.y};moved=false;b.setPointerCapture(e.pointerId)});
   b.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)<5&&!moved)return;moved=true;n.x=Math.round(Math.max(0,Math.min(1500,drag.nx+dx)));n.y=Math.round(Math.max(0,Math.min(3000,drag.ny+dy)));b.style.left=n.x+"px";b.style.top=n.y+"px"});
   b.addEventListener("pointerup",()=>{drag=null;if(moved){selected=n.id;setTimeout(draw,0)}});b.addEventListener("pointercancel",()=>{drag=null;draw()});
   b.addEventListener("click",e=>{if(moved){e.stopImmediatePropagation();e.preventDefault()}},true);canvas.append(b)}
  board.append(canvas);
 }
 function draw(){
  drawBoard();editor.replaceChildren();connections.replaceChildren();
  status.textContent=model.nodes.length+" cenas · "+model.edges.length+" conexões · Salve para manter as alterações.";
  const n=model.nodes.find(n=>n.id===selected);if(!n){editor.append(el("p","Adicione uma cena para começar."));return}
  const form=el("form"),title=el("input"),kind=el("select"),notes=el("textarea"),refs=el("input"),x=el("input"),y=el("input");
  title.required=true;title.maxLength=180;title.value=n.title;kind.append(...kinds.map(v=>opt(v)));kind.value=n.kind;notes.value=n.notes;notes.maxLength=8000;notes.rows=5;refs.value=n.refs;refs.maxLength=500;refs.placeholder="NPCs, destinos, criaturas ou recompensas";
  for(const [input,value,max] of [[x,n.x,1500],[y,n.y,3000]]){input.type="number";input.min=0;input.max=max;input.value=value;input.required=true}
  const f=el("div",undefined,"filters");f.append(lab("Título",title),lab("Tipo de cena",kind),lab("Posição horizontal",x),lab("Posição vertical",y));
  const apply=el("button","Aplicar alterações à cena");apply.type="submit";
  form.append(f,lab("Descrição / orientação",notes),lab("Referências associadas",refs),apply);
  form.onsubmit=e=>{e.preventDefault();Object.assign(n,{title:title.value.trim()||n.title,kind:kind.value,notes:notes.value,refs:refs.value,x:Number(x.value),y:Number(y.value)});draw()};
  editor.append(el("h4","Editar cena"),form,btn("Excluir cena",()=>{if(confirm("Excluir cena e suas conexões apenas do mapa?")){model.nodes=model.nodes.filter(a=>a.id!==n.id);model.edges=model.edges.filter(a=>a.from!==n.id&&a.to!==n.id);selected=model.nodes[0]?.id||"";draw()}}));
  connections.append(el("h4","Conexões de "+n.title));
  for(const r of model.edges.filter(r=>r.from===n.id)){const line=el("div",undefined,"actions");line.append(el("span",r.kind+" → "+model.nodes.find(a=>a.id===r.to)?.title+(r.label?" — "+r.label:"")),btn("Remover",()=>{model.edges=model.edges.filter(a=>a!==r);draw()}));connections.append(line)}
  const ef=el("form"),target=el("select"),out=el("select"),label=el("input");target.append(...model.nodes.map(a=>opt(a.id,a.title)));out.append(...outcomes.map(v=>opt(v)));label.maxLength=180;const add=el("button","Adicionar conexão");add.type="submit";const fields=el("div",undefined,"filters");fields.append(lab("Cena de destino",target),lab("Resultado",out),lab("Condição / escolha",label));ef.append(fields,add);ef.onsubmit=e=>{e.preventDefault();if(model.edges.length>=400){status.textContent="Limite de 400 conexões.";return}const r={from:n.id,to:target.value,kind:out.value,label:label.value.trim()};if(!model.edges.some(a=>JSON.stringify(a)===JSON.stringify(r)))model.edges.push(r);draw()};connections.append(ef,el("p","Linhas verdes: sucesso; vermelhas tracejadas: falha; azuis: alternativa; douradas: continuidade.","note"));
 }
 draw();
}
window.MestreMapa={context,clean,render};
})();
