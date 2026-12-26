/* v156 restauracao: base exata v150 (38/37 sem template, commit
   524245b). Unica edicao alem da restauracao: selo unico estavel.
   Causa da oscilacao: v149.js gravava o selo a cada 450ms sem trava,
   disputando com v150.js (400ms) e v155; selo() de v149/v150 foi
   neutralizado e este script, ultimo e defer, fixa o selo. */
(function(){'use strict';var V='v156';
function selo(){document.documentElement.setAttribute('data-vc-versao',V);
 var todos=[].slice.call(document.querySelectorAll('#vc-selo-versao')),atual=null;
 todos.forEach(function(s){if(!atual&&s.parentNode===document.documentElement)atual=s;else s.remove()});
 if(!atual){atual=document.createElement('div');atual.id='vc-selo-versao';document.documentElement.appendChild(atual)}
 if(atual.textContent!==V)atual.textContent=V;
 atual.setAttribute('aria-label','Versão '+V);
 document.querySelectorAll('footer,small,span,div').forEach(function(el){
  if(el.children.length||el.id==='vc-selo-versao')return;
  var t=(el.textContent||'').trim();
  if(/^v1[0-9][0-9]$/.test(t)&&t!==V)el.textContent=V;
  else if(/^Versão v1[0-9][0-9]$/.test(t))el.textContent='Versão '+V;});}
selo();document.addEventListener('DOMContentLoaded',selo);
window.addEventListener('load',selo);setInterval(selo,700);
window.__vcV156={selo:selo};})();
