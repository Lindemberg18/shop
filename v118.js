/* v118 — acompanhamento limpo só do cliente (gerente 25/12 15:03,
   print 14:57). Cliente é quem tem a conversa própria aberta
   (__vcConversaAtual só é posto para o cliente dono do pedido,
   nunca para profissional/admin). Cliente: X branco, Centralizar/
   seguir, cartão limpo. Profissional/admin: sem resumo, pill,
   etapas nem botão de acompanhamento do cliente; profissional
   fica com a rota própria dele, sem duplicar. Idempotente.
   Sem preço/Pix/regra. */
(function(){
'use strict';
function ehCliente(){return !!window.__vcConversaAtual}
function arruma(){
  var ov=document.getElementById('vc-mapa-uber');
  if(ov){
    var cli=ehCliente();
    ov.classList.toggle('v118-cliente',cli);
    ov.classList.toggle('v118-pro',!cli);
    /* fechar vira X branco do print, um só */
    var f=ov.querySelector('#vc-mu-fechar');
    if(f&&f.textContent!=='✕'){
      f.textContent='✕';
      f.setAttribute('aria-label','Fechar');
      f.title='Fechar';
    }
    /* centralizar/seguir em duas linhas, como no print */
    var c=ov.querySelector('.vc-centrar');
    if(c){
      var sp=c.querySelector('span');
      if(sp&&sp.textContent!=='Centralizar / seguir')
        sp.textContent='Centralizar / seguir';
      c.setAttribute('aria-label','Centralizar e seguir');
    }
    /* estado do cliente: aguardando saída + visita, faixa única.
       v91 já junta estado+valor; garante o valor mesmo com GPS. */
    if(cli){
      var est=ov.querySelector('.v91-estado');
      var vis=ov.querySelector('#vc-mu-visita');
      if(est&&vis){
        var m=/R\$\s*[\d.]+,\d{2}/.exec(vis.textContent||'');
        if(m&&est.textContent.indexOf(m[0])<0)
          est.textContent=(est.textContent?est.textContent+' • ':'')
            +'Visita '+m[0];
      }
    }else{
      /* profissional/admin: nenhum botão de acompanhamento */
      var ab=ov.querySelector('#vc-mu-abrir');
      if(ab&&ab.style.display!=='none')ab.style.display='none';
    }
  }
  /* "Ver rota no mapa" do chat continua dos dois lados: para o
     cliente abre o acompanhamento limpo; para o profissional
     abre a rota própria dele, sem acompanhamento. */
}
var ag=false,obs=null;
function agenda(){
  if(ag)return;ag=true;
  setTimeout(function(){
    ag=false;
    if(obs)obs.disconnect();
    try{arruma()}catch(e){}
    ligaObs();
  },60);
}
function ligaObs(){
  if(!obs)obs=new MutationObserver(agenda);
  obs.observe(document.body,{childList:true,subtree:true,
    attributes:true,attributeFilter:['class']});
}
function liga(){arruma();ligaObs();setInterval(agenda,1500)}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vcV118={arruma:arruma,ehCliente:ehCliente};
})();
