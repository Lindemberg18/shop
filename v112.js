/* v112 — olhozinho mostrar/ocultar em todo campo de senha
   (login, cadastro, confirmar senha), sem mudar regra nenhuma. */
(function(){
'use strict';
function olho(inp){
  if(!inp||inp.dataset.v112olho)return;
  if(inp.closest('.vc-lg-campo')&&inp.parentElement.querySelector('.vc-lg-olho')){
    /* login já tinha olho: só melhora acessibilidade/estado */
    var b0=inp.parentElement.querySelector('.vc-lg-olho');
    inp.dataset.v112olho='1';b0.textContent='👁';
    b0.setAttribute('aria-pressed','false');
    b0.addEventListener('click',function(){
      setTimeout(function(){
        var v=inp.type==='text';
        b0.setAttribute('aria-pressed',v?'true':'false');
        b0.setAttribute('aria-label',v?'Ocultar senha':'Mostrar senha');
        b0.textContent=v?'🙈':'👁';
      },0);
    });
    return;
  }
  inp.dataset.v112olho='1';
  var wrap=document.createElement('span');wrap.className='v112-senha-wrap';
  inp.parentNode.insertBefore(wrap,inp);wrap.appendChild(inp);
  var b=document.createElement('button');
  b.type='button';b.className='v112-olho';b.textContent='👁';
  b.setAttribute('aria-label','Mostrar senha');
  b.setAttribute('aria-pressed','false');
  b.addEventListener('click',function(){
    var v=inp.type==='password';
    inp.type=v?'text':'password';
    b.textContent=v?'🙈':'👁';
    b.setAttribute('aria-pressed',v?'true':'false');
    b.setAttribute('aria-label',v?'Ocultar senha':'Mostrar senha');
    inp.focus();
  });
  wrap.appendChild(b);
}
function varre(){
  document.querySelectorAll('input[type="password"]').forEach(olho);
}
var ag=false;
function agenda(){if(ag)return;ag=true;setTimeout(function(){ag=false;try{varre()}catch(e){}},250)}
function liga(){
  varre();
  if(window.MutationObserver)new MutationObserver(agenda)
    .observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vcV112={varre:varre};
})();
