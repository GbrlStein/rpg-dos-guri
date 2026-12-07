"use strict";
const $=id=>document.getElementById(id);
const artigos=window.ENCICLOPEDIA;
const normalizar=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const criar=(tag,txt)=>{const e=document.createElement(tag);e.textContent=txt;return e};
[...new Set(artigos.map(a=>a.categoria))].forEach(c=>{const op=criar("option",c);op.value=c;$("categoria").append(op)});
function render(){const termos=normalizar($("busca").value).split(/\s+/).filter(Boolean);const cat=$("categoria").value;const filtrados=artigos.filter(a=>(!cat||a.categoria===cat)&&termos.every(t=>normalizar(a.titulo+" "+a.texto+" "+a.categoria).includes(t)));$("artigos").replaceChildren();$("contagem").textContent=filtrados.length+" de "+artigos.length+" artigos";for(const a of filtrados){const card=criar("article","");card.className="tile";const tipo=criar("p",a.categoria);tipo.className="eyebrow";if(["Continentes","Povos jogáveis"].includes(a.categoria))card.append(window.RPGArt(a.titulo));card.append(tipo,criar("h3",a.titulo),criar("p",a.texto));$("artigos").append(card)}if(!filtrados.length)$("artigos").append(criar("p","Nenhum artigo encontrado. Experimente outro termo ou categoria."))}
$("busca").addEventListener("input",render);$("categoria").addEventListener("change",render);render();