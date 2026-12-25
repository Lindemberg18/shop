/* v101 — cartão sobre mapa/lista fecha sozinho em 10s; compositor bloqueado p/ indisponível;
   perfil direto um comando. Gate GPS não fecha. Admin/profissional respondendo: exceção. */
(function(){
'use strict';
function pronto(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
function papel(){try{return window.vcPapelAtual?window.vcPapelAtual():'visitante'}catch(e){return 'visitante'}}

/* 1) Qualquer cartão/perfil aberto sobre mapa/lista: auto-fechar 10s (manual continua) */
var timers=new WeakMap();
function autoFechar(){
  var tela=document.getElementById('vc-mapa-filiais-tela');
  if(!tela)return;
  function varrer(){
    if(tela.style.display==='none')return;
    var sel='#vc-mu-card,#vc-mf-card,.vc-pd-aviso,#vc-mf-aviso,.vc-mp-folha,[class*="aviso-conversa"],[class*="cartao-pro"],[class*="perfil-pro"]';
    tela.querySelectorAll(sel).forEach(function(el){
      if(el.id==='vc-gate-gps-cliente'||el.closest('#vc-gate-gps-cliente'))return;
      var r=el.getBoundingClientRect();
      if(!r.width||!r.height||timers.has(el))return;
      var btn=[].slice.call(el.querySelectorAll('button')).filter(function(b){
        return /fechar|voltar|×/i.test((b.textContent||'')+' '+(b.getAttribute('aria-label')||''));
      })[0];
      var t=setTimeout(function(){
        timers.delete(el);
        try{
          if(!el.isConnected||el.getBoundingClientRect().height===0)return;
          if(btn&&btn.isConnected)btn.click();
          else el.style.display='none';
        }catch(e){}
      },10000);
      timers.set(el,t);
      /* interação do usuário renova o prazo uma vez por toque */
      el.addEventListener('pointerdown',function(){
        if(timers.has(el)){clearTimeout(timers.get(el));timers.delete(el)}
      },{once:true});
    });
  }
  new MutationObserver(varrer).observe(tela,{childList:true,subtree:true,attributes:true,attributeFilter:['style','class']});
  setInterval(varrer,1500);varrer();
}

/* 2) Compositor: cliente não escreve p/ indisponível (campo não reativa) */
function compositor(){
  var chat=document.getElementById('vc-chat');
  if(!chat)return;
  function varrer(){
    var txt=document.getElementById('vc-text');
    if(!txt)return;
    var p=papel();
    var corpo=(chat.textContent||'');
    var indisponivel=/indispon[ií]vel\s*[—-]\s*sem GPS|indispon[ií]vel agora|🔴[^\n]{0,60}indispon/i.test(corpo);
    var bloquear=indisponivel&&p!=='admin'&&p!=='profissional';
    ['vc-text','vc-send','vc-img','vc-rec','vc-minhas-fotos'].forEach(function(id){
      var b=document.getElementById(id);if(!b)return;
      b.disabled=!!bloquear;
      b.classList.toggle('vc101-compositor-bloqueado',!!bloquear);
      if(id==='vc-text')b.placeholder=bloquear?'🔴 Indisponível — escolha o sinal verde':'Digite sua mensagem...';
    });
    var aviso=document.getElementById('vc101-aviso-compositor');
    if(bloquear&&!aviso){
      aviso=document.createElement('p');aviso.id='vc101-aviso-compositor';aviso.className='vc101-aviso-compositor';
      aviso.setAttribute('role','alert');
      aviso.textContent='🔴 Profissional indisponível agora: não recebe mensagem, orçamento nem pedido. Escolha um profissional com o sinal verde “Disponível — GPS ligado”.';
      txt.parentNode&&txt.parentNode.insertBefore(aviso,txt.parentNode.firstChild);
    }else if(!bloquear&&aviso){aviso.remove()}
  }
  new MutationObserver(varrer).observe(chat,{childList:true,subtree:true});
  setInterval(varrer,2000);varrer();
}

/* 3) Perfil direto: notificações no fluxo sem cobrir, um comando de saída */
function perfil(){
  var chat=document.getElementById('vc-chat');
  if(!chat)return;
  function varrer(){
    var card=document.getElementById('vc-notif-card');
    if(card){card.style.position='static';card.style.zIndex='auto'}
    /* dois comandos Voltar+Fechar visíveis no perfil: fica só o Fechar do topo */
    var botoes=[].slice.call(chat.querySelectorAll('button')).filter(function(b){
      var r=b.getBoundingClientRect();return r.width>0&&r.height>0;
    });
    var fechar=botoes.filter(function(b){return /^(×\s*)?fechar( e voltar)?$/i.test((b.textContent||'').trim())});
    var voltar=botoes.filter(function(b){return /^(←|‹|voltar)$/i.test((b.textContent||'').trim())});
    if(fechar.length&&voltar.length){
      voltar.forEach(function(b){b.classList.add('vc101-oculto')});
      fechar.slice(1).forEach(function(b){b.classList.add('vc101-oculto')});
    }
  }
  new MutationObserver(varrer).observe(chat,{childList:true,subtree:true});
  setInterval(varrer,2500);varrer();
}
pronto(function(){autoFechar();compositor();perfil()});
})();
