/* v154 emergencia: base estavel v149 (commit 4e001735), sem v150-v153.
   Causa selo: v147-v149 sem defer executavam na leitura e os defer
   v145/v146 executavam depois, sobrescrevendo o selo. Agora defer
   uniforme em ordem e este script, por ultimo, fixa selo unico.
   Nenhuma correcao nova, preco/Pix/contrato/WhatsApp intactos. */
(function(){'use strict';var V='v154';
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
window.__vcV154={selo:selo};})();
