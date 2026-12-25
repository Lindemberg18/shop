/* v100 — Pacote abaixo dos resultados ao buscar; um comando só (perfil/conversa);
   cartão/aviso do mapa com Fechar fecha sozinho em 10s (Fechar manual continua). */
(function(){
'use strict';
function pronto(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}

/* 1) Buscando na calculadora: Pacote Destaque sai da frente dos resultados */
function pacote(){
  var busca=document.getElementById('calcSearch');
  var pac=document.getElementById('vc-calc-pacote-casa70');
  if(!busca||!pac)return;
  var lista=document.getElementById('serviceList');
  function ajustar(){
    var buscando=!!(busca.value||'').trim();
    if(buscando){
      if(lista&&pac.parentNode===lista.parentNode&&pac.compareDocumentPosition(lista)&Node.DOCUMENT_POSITION_FOLLOWING){
        lista.parentNode.insertBefore(pac,lista.nextSibling);
      }
      pac.classList.add('v100-oculto');
    }else{
      pac.classList.remove('v100-oculto');
    }
  }
  busca.addEventListener('input',ajustar);
  ajustar();
}

/* 2) Um comando só: perfil e conversa de leitura sem Voltar+Fechar duplicados */
function umComando(raiz){
  if(!raiz)return;
  var botoes=[].slice.call(raiz.querySelectorAll('button,a')).filter(function(b){
    var r=b.getBoundingClientRect();return r.width>0&&r.height>0&&b.offsetParent!==null;
  });
  var fechar=botoes.filter(function(b){return /^(×\s*)?fechar$/i.test((b.textContent||'').trim())});
  var voltar=botoes.filter(function(b){return /^(←|‹|voltar)$/i.test((b.textContent||'').trim())});
  if(fechar.length){
    fechar.slice(1).forEach(function(b){b.classList.add('v100-oculto')});
    voltar.forEach(function(b){b.classList.add('v100-oculto')});
  }
}
function comandos(){
  var chat=document.getElementById('vc-chat');
  if(!chat)return;
  var obs=new MutationObserver(function(){
    obs.disconnect();
    try{
      var perfil=chat.querySelector('.vc-perfil-tela,.vc-perfil,#vc-perfil');
      umComando(perfil);
      var leitura=chat.querySelector('.vc-conversa-leitura,.vc-leitura,#vc-conversa-leitura');
      umComando(leitura);
      var notif=document.getElementById('vc-notif-painel');
      if(notif){notif.style.position='static';umComando(notif)}
    }catch(e){}
    obs.observe(chat,{childList:true,subtree:true});
  });
  obs.observe(chat,{childList:true,subtree:true});
}

/* 3) Cartão/aviso na frente do mapa com Fechar: fecha sozinho em 10 segundos */
var timers=new WeakMap();
function autoFecharMapa(){
  var tela=document.getElementById('vc-mapa-filiais-tela');
  if(!tela)return;
  function varrer(){
    if(tela.style.display==='none')return;
    var candidatos=tela.querySelectorAll('.vc-pd-aviso,#vc-mf-aviso,#vc-mu-card,#vc-mf-card .vc-mp-lista-topo,[class*="aviso-conversa"]');
    candidatos.forEach(function(el){
      if(el.id==='vc-gate-gps-cliente'||el.closest('#vc-gate-gps-cliente'))return;
      var r=el.getBoundingClientRect();
      if(!r.width||!r.height)return;
      var btn=[].slice.call(el.querySelectorAll('button')).filter(function(b){return /fechar/i.test(b.textContent||'')})[0];
      if(!btn||timers.has(el))return;
      var t=setTimeout(function(){
        timers.delete(el);
        try{if(el.isConnected&&el.getBoundingClientRect().height>0)btn.click()}catch(e){}
      },10000);
      timers.set(el,t);
    });
  }
  var obs=new MutationObserver(varrer);
  obs.observe(tela,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});
  setInterval(varrer,2000);
}

pronto(function(){pacote();comandos();autoFecharMapa()});
})();
