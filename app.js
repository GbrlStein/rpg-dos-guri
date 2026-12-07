"use strict";
const $=id=>document.getElementById(id);
const {continentes,categorias}=window.RPG;
const criar=(tag,txt)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;return e};
continentes.forEach(c=>{const opt=criar("option",c.nome);$("regiao").append(opt);const card=criar("article");card.className="tile";card.append(window.RPGArt(c.nome),criar("h3",c.nome),criar("p",c.descricao));$("continentes").append(card)});
const regiao=()=>continentes.find(c=>c.nome===$("regiao").value)||continentes[0];
const estado=[{nome:"Localização",opcoes:()=>regiao().locais},...categorias.map(c=>({nome:c.nome,opcoes:()=>c.opcoes}))].map(c=>({...c,valor:"",travado:false}));
const sortear=(item)=>{if(item.travado)return;const op=item.opcoes();const outras=op.filter(x=>x!==item.valor);const lista=outras.length?outras:op;item.valor=lista[Math.floor(Math.random()*lista.length)]};
function render(){ $("resultados").replaceChildren();estado.forEach(item=>{const card=criar("article");card.className="tile";const lock=criar("input");lock.type="checkbox";lock.checked=item.travado;const label=criar("label");label.append(lock,document.createTextNode("Manter resultado"));const btn=criar("button","Sortear novamente");btn.className="secondary";btn.disabled=item.travado;lock.addEventListener("change",()=>{item.travado=lock.checked;btn.disabled=lock.checked});const valor=criar("p",item.valor);btn.addEventListener("click",()=>{sortear(item);valor.textContent=item.valor});card.append(criar("h3",item.nome),valor,label,btn);$("resultados").append(card)})}
function gerar(){estado.forEach(sortear);render();$("status").textContent="Aventura sorteada."}
$("sortear").addEventListener("click",gerar);
$("regiao").addEventListener("change",()=>{estado[0].travado=false;sortear(estado[0]);render();$("status").textContent="Localização atualizada para o continente selecionado."});
function resumo(){return ["CENTRAL DIGITAL RPG — AVENTURA","Continente: "+$("regiao").value,"Estilo: "+$("estilo").value,"Jogadores: "+Math.max(1,Math.min(12,Math.trunc(Number($("jogadores").value)||1))),"Ameaça: "+$("ameaca").value,"Duração: "+$("duracao").value,"",...estado.map(e=>e.nome+": "+e.valor),"","Sugestão narrativa; adapte ao sistema de regras escolhido."].join("\n")}
$("copiar").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(resumo());$("status").textContent="Resultado copiado."}catch{ $("status").textContent="Não foi possível copiar. Use a opção de baixar a aventura."}});
$("baixar").addEventListener("click",()=>{const url=URL.createObjectURL(new Blob([resumo()],{type:"text/plain;charset=utf-8"}));const link=criar("a");link.href=url;link.download="aventura-rpg.txt";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});
$("rolar").addEventListener("click",()=>{const n=Math.max(1,Math.min(100,Math.trunc(Number($("quantidade").value)||1)));$("quantidade").value=n;const f=Number($("faces").value);const valores=Array.from({length:n},()=>1+Math.floor(Math.random()*f));$("rolagem").textContent=valores.join(" + ")+" = "+valores.reduce((a,b)=>a+b,0)});
estado.forEach(sortear);render();