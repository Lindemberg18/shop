/* v96 — correções da rota conferida 25/12/2026, sobre a v95.
   Aditivo: não muda preço, regra nem as 9 telas do chat (v95).
   Não publicado sem ordem do gerente. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v96');
function $(id){return document.getElementById(id)}

/* 1) Banner "Voltou de onde parou" acima do rodapé/navegação e da
   barra do Seu Pedido, medindo as barras visíveis na hora. */
function pousaBanner(){
  var v=$('vc-voltou'); if(!v)return;
  var topo=window.innerHeight;
  ['.bottom','#nbSticky.show'].forEach(function(sel){
    var el=document.querySelector(sel);
    if(!el)return;
    var r=el.getBoundingClientRect();
    if(r.height>0&&r.top<topo)topo=r.top;
  });
  var reserva=Math.max(96,window.innerHeight-topo+12);
  v.style.setProperty('bottom','calc('+reserva+'px + env(safe-area-inset-bottom,0px))','important');
}

/* 2) Splash nunca segura a tela: some sozinho em até 3s mesmo se
   a conta demorar (o texto de espera continua na tela de login). */
var splashTimer=null;
function vigiaSplash(){
  var d=$('vc-vc-splash');
  if(d&&!d.dataset.v96){
    d.dataset.v96='1';
    clearTimeout(splashTimer);
    splashTimer=setTimeout(function(){if(d.parentNode)d.remove()},3000);
  }
}

/* 7) Catálogo aberto: marca o corpo para esconder flutuantes nossos
   sobre a foto do produto (ver v96.css). */
function marcaCatalogo(){
  var o=$('vcCatalogoWebview');
  var aberto=!!(o&&o.classList.contains('aberto'));
  document.body.classList.toggle('vc-catalogo-aberto',aberto);
}

var timer=null;
function varre(){pousaBanner();vigiaSplash();marcaCatalogo()}
var obs=new MutationObserver(function(){
  clearTimeout(timer);timer=setTimeout(varre,120);
});
function liga(){
  obs.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  window.addEventListener('resize',pousaBanner);
  varre();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
})();
