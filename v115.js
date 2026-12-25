/* v115 — vigia da rolagem: se nenhum overlay está aberto de verdade,
   nenhuma trava pode ficar no corpo (vc-travado/modal-open/overflow
   inline presos congelavam todas as telas). Splash esquecido sai. */
(function(){
'use strict';
var OVERLAYS=['vc-chat','vc-mapa-filiais-tela','vc-tela-notif',
  'vc-agendamento-tela','vc-financiamento-tela','vc-mapa-uber'];
function visivel(el){
  if(!el)return false;
  var cs=getComputedStyle(el);
  if(cs.display==='none'||cs.visibility==='hidden')return false;
  var r=el.getBoundingClientRect();
  return r.width>0&&r.height>0;
}
function overlayAberto(){
  for(var i=0;i<OVERLAYS.length;i++)
    if(visivel(document.getElementById(OVERLAYS[i])))return true;
  var det=document.querySelector('.vc-detail-overlay');
  if(visivel(det))return true;
  var abertos=document.querySelectorAll(
    '[id^="vc-"][style*="position: fixed"],[id^="vc-"][style*="position:fixed"]');
  for(var j=0;j<abertos.length;j++){
    var el=abertos[j];
    if(el.id==='vc-chat-btn'||el.id==='vc-v65-fechar')continue;
    var r=el.getBoundingClientRect();
    if(visivel(el)&&r.width>=innerWidth*0.9&&r.height>=innerHeight*0.9)
      return true;
  }
  return false;
}
function destrava(){
  try{
    /* splash/abertura esquecido depois da animação: fora */
    ['vc-abertura','vc-vc-splash'].forEach(function(id){
      var d=document.getElementById(id);
      if(d&&performance.now()>4000&&d.parentNode)d.remove();
    });
    if(overlayAberto())return;
    var b=document.body,h=document.documentElement;
    if(b.classList.contains('vc-travado'))b.classList.remove('vc-travado');
    if(b.classList.contains('modal-open'))b.classList.remove('modal-open');
    if(b.style.overflow)b.style.overflow='';
    if(b.style.position==='fixed'){b.style.position='';b.style.top='';
      b.style.width='';}
    if(h.style.overflow)h.style.overflow='';
  }catch(e){}
}
function liga(){
  destrava();
  setInterval(destrava,800);
  document.addEventListener('click',function(){setTimeout(destrava,60)},true);
  window.addEventListener('hashchange',function(){setTimeout(destrava,60)});
}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vcV115={destrava:destrava,overlayAberto:overlayAberto};
})();
