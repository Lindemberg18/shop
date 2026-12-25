/* v119 — rota do cliente só com 2 abas visíveis (gerente 25/12
   15:37): 2 Confirmação e 4 Rota ao vivo. As outras etapas,
   1 Informações e 3 Pagamento Pix, ficam num menu claro
   (botão Menu no cartão), sem perder função: pelo menu abre
   Informações (profissional, bairro/cidade, valor da visita)
   ou Pagamento Pix (endereço, agenda, QR/copia e cola,
   já paguei) e volta com um toque. Na etapa 3 o botão do
   menu destaca "Pix da visita" para o cliente não se perder.
   Só cliente; profissional/admin intocados. Idempotente.
   Sem preço/Pix/regra. */
(function(){
'use strict';
function ehCliente(){return !!window.__vcConversaAtual}
function etapaAtual(ov){
  for(var i=4;i>=1;i--)
    if(ov.classList.contains('v111-etapa-'+i))return i;
  return 2;
}
function monta(ov,card){
  if(card.querySelector('.v119-abas'))return;
  var abas=document.createElement('div');
  abas.className='v119-abas';
  abas.innerHTML=
    '<button type="button" class="v119-aba" data-v119="conf">'+
      '<b>2</b>Confirmação</button>'+
    '<button type="button" class="v119-aba" data-v119="rota">'+
      '<b>4</b>Rota ao vivo</button>'+
    '<button type="button" class="v119-menu-btn" data-v119="menu"'+
      ' aria-haspopup="true" aria-expanded="false">☰ Menu</button>';
  card.insertBefore(abas,card.firstChild);
  var painel=document.createElement('div');
  painel.className='v119-menu-painel';
  painel.hidden=true;
  painel.innerHTML=
    '<button type="button" class="v119-menu-item" data-v119="info">'+
      '<b>1 · Informações</b><span>Profissional, bairro e valor da visita</span></button>'+
    '<button type="button" class="v119-menu-item" data-v119="pix">'+
      '<b>3 · Pagamento Pix</b><span class="v119-pix-estado"></span></button>';
  abas.parentNode.insertBefore(painel,abas.nextSibling);
  var voltar=document.createElement('button');
  voltar.type='button';
  voltar.className='v119-voltar';
  voltar.setAttribute('data-v119','voltar');
  voltar.textContent='← Voltar';
  voltar.hidden=true;
  painel.parentNode.insertBefore(voltar,painel.nextSibling);
  card.addEventListener('click',function(ev){
    var b=ev.target.closest?ev.target.closest('[data-v119]'):null;
    if(!b||!card.contains(b))return;
    var acao=b.getAttribute('data-v119');
    var e=etapaAtual(ov);
    if(acao==='menu'){
      painel.hidden=!painel.hidden;
      var mb=card.querySelector('.v119-menu-btn');
      if(mb)mb.setAttribute('aria-expanded',painel.hidden?'false':'true');
    }else if(acao==='info'||acao==='pix'){
      painel.hidden=true;
      ov.classList.toggle('v119-ver-info',acao==='info');
      ov.classList.toggle('v119-ver-pix',acao==='pix');
      card.scrollTop=0;
    }else if(acao==='voltar'||acao==='conf'){
      painel.hidden=true;
      ov.classList.remove('v119-ver-info','v119-ver-pix');
      card.scrollTop=0;
    }else if(acao==='rota'){
      if(e>=4){
        painel.hidden=true;
        ov.classList.remove('v119-ver-info','v119-ver-pix');
        card.scrollTop=0;
      }else{
        /* rota ainda travada: abre o menu (Informações/Pix) */
        painel.hidden=false;
      }
    }
    agenda();
  });
}
function arruma(){
  var ov=document.getElementById('vc-mapa-uber');
  if(!ov)return;
  var cli=ehCliente();
  ov.classList.toggle('v119-cliente',cli);
  if(!cli){
    ov.classList.remove('v119-ver-info','v119-ver-pix');
    return;
  }
  var card=ov.querySelector('#vc-mu-card');
  if(!card)return;
  monta(ov,card);
  var e=etapaAtual(ov);
  var conf=card.querySelector('[data-v119="conf"]');
  var rota=card.querySelector('[data-v119="rota"]');
  var menu=card.querySelector('.v119-menu-btn');
  var pixEst=card.querySelector('.v119-pix-estado');
  var voltar=card.querySelector('.v119-voltar');
  var verInfo=ov.classList.contains('v119-ver-info');
  var verPix=ov.classList.contains('v119-ver-pix');
  if(conf){
    conf.classList.toggle('atual',e===2&&!verInfo&&!verPix);
    conf.classList.toggle('feita',e>2);
    var bc=conf.querySelector('b');
    if(bc)bc.textContent=e>2?'✓':'2';
  }
  if(rota){
    rota.classList.toggle('atual',e===4&&!verInfo&&!verPix);
    rota.classList.toggle('travada',e<4);
    var br=rota.querySelector('b');
    if(br)br.textContent=e<4?'🔒':'4';
    rota.setAttribute('aria-label',e<4?
      'Rota ao vivo libera depois da confirmação e do Pix da visita':
      'Rota ao vivo');
  }
  if(menu){
    var rotulo=e===3?'☰ Menu • Pix da visita':'☰ Menu';
    if(menu.textContent!==rotulo)menu.textContent=rotulo;
    menu.classList.toggle('destaque',e===3&&!verPix);
  }
  if(pixEst){
    var txt=e<3?'Libera depois da confirmação do profissional':
      e===3?'Pagar a visita para liberar a rota':'Visita paga';
    if(pixEst.textContent!==txt)pixEst.textContent=txt;
  }
  if(voltar)voltar.hidden=!(verInfo||verPix);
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
window.__vcV119={arruma:arruma,etapaAtual:etapaAtual};
})();
