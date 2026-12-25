/* v106 — destrava adicionar ao Seu Pedido (25/12/2026).
   Carrega cedo, antes dos demais scripts: agrupa os observadores de
   mutação (eram dezenas varrendo a página a cada toque) para rodar
   no máximo uma vez por quadro, depois do toque responder. */
(function(){
'use strict';
var Nativo=window.MutationObserver;
if(Nativo&&!window.__vcObserverAgrupado){
  window.__vcObserverAgrupado=true;
  function Agrupado(callback){
    var self=this,pendentes=[],agendado=false,ultima=0;
    this._obs=new Nativo(function(records){
      for(var i=0;i<records.length;i++)pendentes.push(records[i]);
      if(agendado)return;agendado=true;
      var espera=Math.max(0,120-(Date.now()-ultima));
      setTimeout(function(){
        requestAnimationFrame(function(){
          agendado=false;ultima=Date.now();
          var lote=pendentes;pendentes=[];
          /* Mutação só na folha de impressão oculta não interessa a ninguém. */
          var soImpressao=lote.length&&lote.every(function(r){
            var t=r.target;return t&&t.closest&&t.closest('#printSheet');
          });
          if(!soImpressao){try{callback(lote,self)}catch(e){}}
        });
      },espera);
    });
  }
  Agrupado.prototype.observe=function(t,o){this._obs.observe(t,o)};
  Agrupado.prototype.disconnect=function(){this._obs.disconnect()};
  Agrupado.prototype.takeRecords=function(){return this._obs.takeRecords()};
  window.MutationObserver=Agrupado;
}
/* Aviso de progresso/abertura nunca segura a tela: sai rápido e
   qualquer toque/tecla dispensa. */
function dispensarAbertura(){
  var d=document.getElementById('vc-abertura');
  if(d&&d.parentNode)d.remove();
}
setTimeout(dispensarAbertura,950);
document.addEventListener('pointerdown',dispensarAbertura,{once:true,capture:true});
document.addEventListener('keydown',dispensarAbertura,{once:true,capture:true});
/* Mensagem vermelha do cadastro/login: some ao corrigir qualquer
   campo, para não ficar fora de contexto depois do erro. */
document.addEventListener('input',function(e){
  var t=e.target;
  if(!t||!t.closest||!t.closest('#vc-chat'))return;
  if(t.id==='vc-err')return;
  var erro=document.getElementById('vc-err');
  if(erro&&erro.textContent&&!/aguarde|enviando|entrando/i.test(erro.textContent)){
    erro.textContent='';erro.removeAttribute('style');
  }
  var aceite=document.getElementById('vc-cp-aceite-erro');
  if(aceite&&t.id==='vc-cp-aceite')aceite.hidden=true;
},true);
})();

/* Cartão do mapa: abre no topo e fecha sozinho em 10s, sem o
   prazo reiniciar por toque ou por texto que muda na rota. */
(function(){
'use strict';
var assinatura='',prazo=0,fechada='',fechadaEm=0;
function vis(el){if(!el)return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0}
function assinaturaCartao(card){
  var h=card.querySelector('h2,h3,.vc-mu-nome,.vc-pd-nome');
  var nome=h?(h.textContent||'').replace(/\s+/g,' ').trim().slice(0,80):'';
  return nome||'cartao-mapa';
}
setInterval(function(){
  var tela=document.getElementById('vc-mapa-filiais-tela');
  if(!tela||tela.style.display==='none'||!vis(tela)){assinatura='';prazo=0;return}
  var card=tela.querySelector('#vc-mf-card');
  var aberto=!!(card&&vis(card)&&(card.textContent||'').trim().length>20&&card.querySelector('button'));
  if(!aberto){assinatura='';prazo=0;return}
  if(card.closest&&card.closest('#vc-gate-gps-cliente'))return;
  var sig=assinaturaCartao(card);
  if(sig===fechada&&Date.now()-fechadaEm<30000){
    card.innerHTML='';return;
  }
  if(sig!==assinatura){
    assinatura=sig;prazo=Date.now()+10000;
    [card,tela.querySelector('#vc-mu-card'),tela.querySelector('.vc-mp-folha')].forEach(function(el){
      if(el)el.scrollTop=0;
    });
    return;
  }
  if(prazo&&Date.now()>=prazo){
    fechada=sig;fechadaEm=Date.now();assinatura='';prazo=0;
    card.innerHTML='';
    var mu=tela.querySelector('#vc-mu-card');
    if(mu){mu.classList.remove('expandido');mu.classList.add('recolhida');mu.scrollTop=0}
    tela.classList.remove('profissional-selecionado');
    var lista=tela.querySelector('.vc-mp-folha,.vc-pd-lista');
    if(lista){lista.style.display='';lista.scrollTop=0}
  }
},250);
})();
