/* v102 — corrige na prática o que a v101 não pegou ao vivo:
   indisponível sem ação (qualquer papel), cartão fecha sozinho em 10s sem
   cancelamento por toque, detalhe com qtd/Adicionar no topo, perfil sem
   painel por cima, contagem com ponto no mapa. Sem preço/Pix. */
(function(){
'use strict';
function pronto(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
function visivel(el){if(!el)return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0}

/* 1) Cartão do profissional indisponível: nenhuma ação habilitada.
   A origem (vcClienteBloqueadoIndisponivel) já bloqueia; aqui é trava
   sobre o DOM real, inclusive logado como admin/mestre na conferência. */
function travaIndisponivel(){
  var tela=document.getElementById('vc-mapa-filiais-tela');if(!tela)return;
  function varrer(){
    var card=tela.querySelector('#vc-mf-card');if(!card)return;
    var txt=card.textContent||'';
    var indisponivel=/🔴\s*Indispon[ií]vel|Indispon[ií]vel\s*[—-]\s*(sem GPS|offline|agora)|Ocupado\s*[—-]\s*indispon/i.test(txt)
      && !/🟢\s*Dispon[ií]vel|Dispon[ií]vel\s*[—-]\s*GPS ligado/i.test(txt.replace(/🔴[^🟢]*/g,''));
    if(!indisponivel)return;
    card.querySelectorAll('.vc-escolha-acoes button, [data-vc-pagar-pix], #vc-mf-pedir, #vc-mf-confirmar-whats, #vc-mf-chat').forEach(function(b){
      if(/outros|fechar|voltar/i.test(b.textContent||''))return;
      b.disabled=true;b.setAttribute('aria-disabled','true');
      b.title='Profissional indisponível agora — escolha o sinal verde';
    });
    if(!card.querySelector('.vc102-aviso-indisponivel')){
      var a=document.createElement('p');a.className='vc102-aviso-indisponivel';a.setAttribute('role','alert');
      a.textContent='🔴 Indisponível agora: não recebe Pix, WhatsApp, chat, orçamento nem pedido. Escolha um profissional com o sinal verde “Disponível — GPS ligado”.';
      var acoes=card.querySelector('.vc-escolha-acoes');
      if(acoes&&acoes.parentNode)acoes.parentNode.insertBefore(a,acoes);
    }
  }
  new MutationObserver(varrer).observe(tela,{childList:true,subtree:true});
  setInterval(varrer,700);varrer();
}

/* 2) Cartão do profissional fecha sozinho em 10s (volta à lista, mapa fica).
   Assinatura do conteúdo: abrir outro profissional reinicia; toque no
   cartão NÃO cancela (era o defeito da v101). Gate GPS não fecha. */
function autoFecharCartao(){
  var tela=document.getElementById('vc-mapa-filiais-tela');if(!tela)return;
  var assinatura='',prazo=0;
  function fechar(){
    var outros=tela.querySelector('#vc-mf-outros');
    if(outros&&visivel(outros)){outros.click();return}
    var mu=tela.querySelector('#vc-mu-card');
    if(mu){mu.classList.remove('expandido');mu.classList.add('recolhida');mu.style.display='none'}
    tela.classList.remove('profissional-selecionado');
  }
  setInterval(function(){
    if(tela.style.display==='none'){assinatura='';prazo=0;return}
    var card=tela.querySelector('#vc-mf-card');
    var aberto=!!(card&&visivel(card)&&card.querySelector('.vc-escolha-acoes'));
    if(!aberto){assinatura='';prazo=0;return}
    if(card.closest('#vc-gate-gps-cliente'))return;
    var sig=(card.textContent||'').replace(/\s+/g,' ').slice(0,220);
    if(sig!==assinatura){assinatura=sig;prazo=Date.now()+10000;return}
    if(prazo&&Date.now()>=prazo){prazo=0;assinatura='';fechar()}
  },500);
}

/* 3) Detalhe do serviço: quantidade/Adicionar logo após o preço */
function detalheQtd(){
  function varrer(){
    var q=document.querySelector('#serviceDetailModal .vc-detail-qtd');
    if(!q||q.dataset.v102)return;
    var preco=document.querySelector('#serviceDetailModal .vc-detail-preco');
    if(preco&&preco.parentNode){preco.parentNode.insertBefore(q,preco.nextSibling);q.dataset.v102='1'}
  }
  new MutationObserver(varrer).observe(document.body,{childList:true,subtree:true});
  varrer();
}

/* 4) Perfil: um comando só; navegar para início/calculadora fecha o painel */
function perfil(){
  var chat=document.getElementById('vc-chat');if(!chat)return;
  function varrer(){
    var card=document.getElementById('vc-notif-card');
    if(card){card.style.position='static';card.style.zIndex='auto'}
    var botoes=[].slice.call(chat.querySelectorAll('button')).filter(visivel);
    var fechar=botoes.filter(function(b){return /^(×\s*)?fechar( e voltar)?$/i.test((b.textContent||'').trim())});
    var voltar=botoes.filter(function(b){return /^(←|‹|voltar)$/i.test((b.textContent||'').trim())});
    if(fechar.length&&voltar.length){
      voltar.forEach(function(b){b.classList.add('vc102-oculto')});
      fechar.slice(1).forEach(function(b){b.classList.add('vc102-oculto')});
    }
  }
  new MutationObserver(varrer).observe(chat,{childList:true,subtree:true});
  setInterval(varrer,1500);varrer();
  window.addEventListener('hashchange',function(){
    if(/^#(inicio|calculadora|caderno)/.test(location.hash)&&chat.style.display!=='none'&&visivel(chat)){
      if(document.documentElement.classList.contains('vc-rota-cp'))return;
      chat.style.display='none';document.body.classList.remove('modal-open');
    }
  });
}

/* 5) Contagem única e explicada: mapa conta quem tem ponto; painel, cadastros */
function contagem(){
  function varrer(){
    document.querySelectorAll('#vc-mapa-filiais-tela .vc-mp-folha p').forEach(function(p){
      if(/\d+\s+profissionais no mapa/.test(p.textContent)&&!p.dataset.v102){
        p.innerHTML=p.innerHTML.replace(/(\d+)\s+profissionais no mapa/,'$1 profissionais com ponto no mapa');
        p.dataset.v102='1';
      }
    });
  }
  setInterval(varrer,1200);varrer();
}
pronto(function(){travaIndisponivel();autoFecharCartao();detalheQtd();perfil();contagem()});
})();
