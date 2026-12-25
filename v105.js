/* v105: app instalado abre no mapa da rota da visita ativa; aviso a caminho */
(function(){'use strict';
function standalone(){try{return window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true}catch(e){return false}}
function visitaAtiva(){try{return localStorage.getItem('vc-visita-ativa')==='1'||localStorage.getItem('vc-instalar-apos-pix')==='1'}catch(e){return false}}
document.addEventListener('click',function(e){var b=e.target&&e.target.closest?e.target.closest('button'):null;
 if(b&&/já paguei/i.test(b.textContent||'')){try{localStorage.setItem('vc-visita-ativa','1')}catch(err){}}},true);
function abrirRota(){
 if(!(standalone()||/[?&]app=rota-visita/.test(location.search)))return;
 if(!visitaAtiva())return;
 var tentativas=0;
 var iv=setInterval(function(){
  tentativas++;
  var botoes=[].slice.call(document.querySelectorAll('button,a'));
  var rota=botoes.filter(function(b){return /ver rota no mapa|acompanhamento da rota|rota até/i.test(b.textContent||'')})[0];
  if(rota){clearInterval(iv);rota.click();return}
  var conv=botoes.filter(function(b){return /minhas conversas|conversas/i.test(b.textContent||'')})[0];
  if(conv&&tentativas===2)conv.click();
  if(tentativas>20)clearInterval(iv);
 },700);
}
function avisarCaminho(){
 var txt=document.body?document.body.textContent:'';
 if(!/saída liberada|profissional a caminho|rota liberada|já está indo/i.test(txt))return;
 try{if(localStorage.getItem('vc-aviso-caminho')===new Date().toDateString())return}catch(e){}
 if(!('Notification' in window)||Notification.permission!=='granted')return;
 if(!('serviceWorker' in navigator))return;
 navigator.serviceWorker.ready.then(function(reg){
  return reg.pushManager.getSubscription().then(function(sub){
   if(!sub)return; /* sem aparelho inscrito, nao promete nem avisa */
   try{localStorage.setItem('vc-aviso-caminho',new Date().toDateString())}catch(e){}
   return reg.showNotification('Viana Construção — profissional a caminho',{
    body:'O profissional já está indo ao seu encontro. Toque para acompanhar a rota no mapa.',
    icon:'/icon-192.png',badge:'/icon-192.png',tag:'viana-rota-visita',
    data:{url:'/?app=rota-visita#chat'}});
  });
 }).catch(function(){});
}
function liga(){abrirRota();avisarCaminho();new MutationObserver(function(){avisarCaminho()}).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vc105AbrirRota=abrirRota;
})();
