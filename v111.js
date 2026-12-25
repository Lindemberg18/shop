/* v111 — etapas sequenciais do acompanhamento: informações →
   confirmação → Pix → rota liberada (mapa tela cheia ao vivo).
   Estado real do pedido; endereço exato só após aceite+pagamento. */
(function(){
'use strict';
var NOMES=['Informações','Confirmação','Pagamento Pix','Rota ao vivo'];
function ped(){var c=window.__vcConversaAtual;return c&&c.ped?c.ped:null}
function etapa(ov){
  var p=ped(),pix=ov.querySelector('#vc-mu-pix');
  var t=pix?(pix.textContent||''):'';
  if(p&&(p.visitaPaga===true||p.visitaStatus==='paga'||p.visitaStatus==='liberada'))return 4;
  if(/visita paga|saída do profissional liberada/i.test(t))return 4;
  if(p&&p.status&&p.status!=='aceito')return 2;
  if(/aguardando confirmação do profissional/i.test(t))return 2;
  return 3;
}
function monta(ov){
  ov.classList.add('v111');
  var card=ov.querySelector('#vc-mu-card');if(!card)return;
  if(!card.querySelector('.v111-passos')){
    var s=document.createElement('div');s.className='v111-passos';
    s.innerHTML=NOMES.map(function(n,i){return '<div class="v111-passo" data-p="'+(i+1)+'"><b>'+(i+1)+'</b>'+n+'</div>'}).join('');
    card.insertBefore(s,card.firstChild);
    var trava=document.createElement('div');trava.className='v111-trava';
    trava.textContent='🔒 O mapa da rota ao vivo libera na etapa 4, depois da confirmação e do pagamento Pix da visita.';
    card.appendChild(trava);
  }
}
function atualiza(){
  var ov=document.getElementById('vc-mapa-uber');
  if(!ov||!ov.classList.contains('aberto'))return;
  monta(ov);
  var e=etapa(ov),p=ped();
  for(var i=1;i<=4;i++)ov.classList.toggle('v111-etapa-'+i,i===e);
  ov.querySelectorAll('.v111-passo').forEach(function(el){
    var n=+el.getAttribute('data-p');
    el.classList.toggle('feita',n<e);
    el.classList.toggle('atual',n===e);
    el.querySelector('b').textContent=n<e?'✓':String(n);
  });
  /* formulário de endereço precisa do pino: mapa pequeno só aí */
  var pix=ov.querySelector('#vc-mu-pix');
  ov.classList.toggle('v111-endereco',!!(pix&&pix.querySelector('#vc-end-rua')));
  /* antes de aceite+pagamento, Sua obra mostra só bairro/cidade */
  if(e<4&&p){
    var obra=ov.querySelector('.v91-obra-end');
    var bairro=[p.bairro,p.cidade].filter(Boolean).join(', ');
    if(obra&&bairro&&obra.textContent!==bairro)obra.textContent=bairro;
  }
  /* aviso sem GPS único, em fluxo (não cobre Centralizar) */
  var gps=ov.querySelector('.v91-gps');
  if(gps&&e<4)gps.style.display='none';else if(gps)gps.style.display='';
  if(window.L){var m=ov.querySelector('#vc-mu-map');if(m&&m._leaflet_id&&window.__vcV111Map!==e){window.__vcV111Map=e;setTimeout(function(){try{window.dispatchEvent(new Event('resize'))}catch(x){}},120)}}
}
var ag=false;
function agenda(){if(ag)return;ag=true;setTimeout(function(){ag=false;try{atualiza()}catch(e){}},80)}
function liga(){
  agenda();
  if(window.MutationObserver)new MutationObserver(agenda).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  setInterval(agenda,2000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vcV111={atualiza:atualiza,etapa:etapa};
})();
