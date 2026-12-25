/* v113 — facilitar: Enter envia, confirmar senha opcional claro */
(function(){
'use strict';
function liga(){
  var nome=document.getElementById('vc-nome'),criar=document.getElementById('vc-signup'),entrar=document.getElementById('vc-login');
  if(criar&&!criar.dataset.v113){criar.dataset.v113='1';
    ['vc-nome','vc-email','vc-pass','vc-pass2'].forEach(function(id){var el=document.getElementById(id);if(el)el.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();criar.click()}})});
  }
  if(entrar&&!entrar.dataset.v113){entrar.dataset.v113='1';
    ['vc-email','vc-pass'].forEach(function(id){var el=document.getElementById(id);if(el)el.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();entrar.click()}})});
  }
}
var ag=false;function agenda(){if(ag)return;ag=true;setTimeout(function(){ag=false;try{liga()}catch(e){}},200)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
if(window.MutationObserver)new MutationObserver(agenda).observe(document.body,{childList:true,subtree:true});
window.__vcV113={liga:liga};
})();
