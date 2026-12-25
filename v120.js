/* v120 — pente fino botões (gerente 25/12 15:49): conferir
   todos os botões, repetido remover, dois botões com a mesma
   função não, limpar e simplificar mais.
   - Dentro de cada tela (rota, chat, mapa, perfil, inicial),
     botão visível com o mesmo rótulo do anterior some: fica
     um só por função (ex.: Voltar à conversa x2, Trocar
     profissional x2 no cartão da rota).
   - Rótulos equivalentes contam como mesma função.
   - Botão sem tipo vira type=button (não recarrega a página).
   Idempotente. Sem preço/Pix/regra. */
(function(){
'use strict';
function norm(t){
  return (t||'').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu,'')
    .replace(/\s+/g,' ').trim().toLowerCase()
    .replace(/^trocar profissional( no mapa)?$/,'trocar profissional')
    .replace(/^voltar à conversa( com .*)?$/,'voltar à conversa')
    .replace(/^ver rota no mapa$|^acompanhar rota aqui$/,'ver rota')
    .replace(/^contrato e medição$|^gerar contrato.*$/,'contrato');
}
function visivel(el){
  if(el.hidden)return false;
  var s=getComputedStyle(el);
  return s.display!=='none'&&s.visibility!=='hidden';
}
function dedupe(raiz){
  if(!raiz)return 0;
  var vistos={},n=0;
  var btns=raiz.querySelectorAll('button,a[role="button"]');
  for(var i=0;i<btns.length;i++){
    var b=btns[i];
    if(b.tagName==='BUTTON'&&!b.getAttribute('type'))
      b.setAttribute('type','button');
    if(b.getAttribute('data-v120-dup')==='1'){
      /* se o primeiro sumiu, este volta */
      var k0=norm(b.textContent);
      if(k0&&!vistos[k0]&&visivel(b.parentNode||b)){
        b.removeAttribute('data-v120-dup');vistos[k0]=b;
      }
      continue;
    }
    if(!visivel(b))continue;
    var k=norm(b.textContent);
    if(!k||k.length<3)continue;
    if(vistos[k]&&vistos[k]!==b){
      b.setAttribute('data-v120-dup','1');n++;
    }else vistos[k]=b;
  }
  return n;
}
function arruma(){
  var total=0;
  total+=dedupe(document.getElementById('vc-mapa-uber'));
  var chats=document.querySelectorAll(
    '#vc-chat,.vc-conv-acoes,#vc-wa,#vc-mapa-box');
  for(var i=0;i<chats.length;i++)total+=dedupe(chats[i]);
  return total;
}
var ag=false,obs=null;
function agenda(){
  if(ag)return;ag=true;
  setTimeout(function(){
    ag=false;
    if(obs)obs.disconnect();
    try{arruma()}catch(e){}
    ligaObs();
  },80);
}
function ligaObs(){
  if(!obs)obs=new MutationObserver(agenda);
  obs.observe(document.body,{childList:true,subtree:true});
}
function liga(){arruma();ligaObs();setInterval(agenda,2000)}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vcV120={arruma:arruma,dedupe:dedupe,norm:norm};
})();
