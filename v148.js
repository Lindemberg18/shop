/* v148 — causa: intervalos v145/v146/v147 disputavam selo/busca/mapa.
   Selo único v148 em todas as telas; filtro real da calculadora;
   lista do mapa clicável; cluster com número; GPS à esquerda sem cobrir;
   aviso em fluxo e some; obras com vídeo embutido no clique.
   Sem preço/Pix/contrato novo, nenhum envio, WhatsApp intacto. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v148');
function $(id){return document.getElementById(id)}
function norm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function visivel(el){if(!el)return false;var s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&el.getClientRects().length>0}
function selo(){if(document.documentElement.getAttribute('data-vc-versao')!=='v148')return;
  var todos=document.querySelectorAll('#vc-selo-versao');
  for(var i=1;i<todos.length;i++)todos[i].remove();
  var s=todos[0];
  if(!s){s=document.createElement('div');s.id='vc-selo-versao';document.body.appendChild(s)}
  if(s.textContent!=='v148')s.textContent='v148';
  s.setAttribute('aria-label','Versão v148');
}
/* busca: um filtro só, o real; chip Todos mostra o total filtrado */
function contaBusca(){
  document.querySelectorAll('#calcCards article.svc > div').forEach(function(el){
    if(el.style.display==='none')el.style.display='';});
  var inp=$('calcSearch'),c=$('calcCount');
  if(!inp||!c)return;
  var m=/(\d+)\s+servi/.exec(c.textContent||'');if(!m)return;
  var total=norm(inp.value)?m[1]:'214';
  document.querySelectorAll('#calcChips .calc-chip').forEach(function(b){
    if(/todos\s*\(\d+\)/i.test(b.textContent||''))
      b.textContent=b.textContent.replace(/\(\d+\)/,'('+total+')');});
}
function buscar(termo){
  termo=String(termo||'').trim();
  location.hash='#calculadora';
  setTimeout(function(){
    var todos=document.querySelector('#calcChips .calc-chip[data-filter="all"]');
    if(todos&&!todos.classList.contains('active'))todos.click();
    var inp=$('calcSearch');
    if(inp){inp.value=termo;
      inp.dispatchEvent(new Event('input',{bubbles:true}));
      inp.dispatchEvent(new Event('change',{bubbles:true}));}
    [60,250,600].forEach(function(ms){setTimeout(contaBusca,ms)});
    var alvo=document.querySelector('.calc-toolbar')||$('calculadora');
    if(alvo)alvo.scrollIntoView({block:'start'});
  },220);
}
window.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('#v138-abertura [data-busca]'):null;
  if(!b)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  buscar(b.getAttribute('data-busca'));
},true);
window.addEventListener('submit',function(e){
  var f=e.target&&e.target.closest?e.target.closest('.v138-busca'):null;
  if(!f)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  buscar(f.querySelector('input').value);
},true);
window.addEventListener('input',function(e){
  if(e.target&&e.target.id==='calcSearch')[60,250].forEach(function(ms){setTimeout(contaBusca,ms)});
},true);
/* aviso de sessão/rascunho em fluxo, some sozinho, nunca sobre cards */
function aviso(){
  var box=$('vc-voltou');
  if(box&&!box.__v148){
    box.__v148=true;box.classList.add('v148-aviso-fluxo');
    var faixa=document.querySelector('.v138-faixa');
    if(faixa&&faixa.parentNode)faixa.parentNode.insertBefore(box,faixa);
    setTimeout(function(){box.style.display='none'},6000);
  }
  document.querySelectorAll('.vc-toast,.toast,[class*="rascunho"]').forEach(function(el){
    if(el.__v148||!visivel(el))return;
    if(getComputedStyle(el).position==='fixed'){
      el.__v148=true;
      setTimeout(function(){el.style.display='none'},6000);
    }});
}
/* mapa */
function mapa(){
  var el=$('vc-mapa-filiais-tela');if(!el||!visivel(el))return;
  var card=el.querySelector('#vc-mu-card');
  if(card&&!el.classList.contains('profissional-selecionado')){
    card.classList.add('v138-lista-visivel','expandido');
    card.classList.remove('recolhida');
    var linhas=card.querySelector('.vc-mp-linhas');
    if(linhas)linhas.style.display='block';
  }
  el.querySelectorAll('.v138-conversar,.vc-mp-linha-pro,.v124-ver-lista').forEach(function(b){
    b.disabled=false;b.style.pointerEvents='auto';});
  el.querySelectorAll('.vc-mp-pin').forEach(function(pin){
    var b=pin.querySelector('.vc-mp-pin-label b');
    var texto=(b&&b.textContent)||pin.getAttribute('title')||'';
    var m=/(\d+)\s+profissionais/i.exec(String(texto).trim());
    if(!m&&b&&/^\d+$/.test(String(b.textContent||'').trim()))m=[null,String(b.textContent).trim()];
    if(!m)return;
    pin.classList.add('v148-cluster','v147-cluster','v145-cluster','v124-cluster');
    var cap=pin.querySelector('.vc-mp-pin-cap');
    if(cap){
      var n=cap.querySelector('.v148-cluster-num');
      if(!n){n=document.createElement('span');n.className='v148-cluster-num';cap.appendChild(n)}
      n.textContent=m[1];
    }
    pin.setAttribute('title',m[1]+' profissionais — toque para aproximar');
  });
  var gate=el.querySelector('#vc-gate-gps-cliente .vc-gate-gps-card');
  if(gate&&!gate.querySelector('.v145-gps-fechar')){
    var x=document.createElement('button');x.type='button';
    x.className='v145-gps-fechar';x.textContent='✕';
    x.setAttribute('aria-label','Fechar aviso de GPS');
    x.onclick=function(){var g=$('vc-gate-gps-cliente');if(g)g.style.display='none'};
    gate.appendChild(x);
  }
  if(el._map&&el._map.invalidateSize&&!el.__v148size){
    el.__v148size=true;
    [0,250,700,1500].forEach(function(ms){setTimeout(function(){
      try{el._map.invalidateSize({animate:false})}catch(e){}
    },ms)});
  }
}
window.addEventListener('click',function(e){
  var ver=e.target&&e.target.closest?e.target.closest('#vc-mapa-filiais-tela .v124-ver-lista'):null;
  if(ver){
    var el=$('vc-mapa-filiais-tela'),card=el&&el.querySelector('#vc-mu-card');
    if(card){card.classList.add('v138-lista-visivel','expandido','v138-lista-grande');
      card.classList.remove('recolhida');card.scrollTop=0;
      var linhas=card.querySelector('.vc-mp-linhas');
      if(linhas){linhas.style.display='block';linhas.scrollTop=0;}}
  }
  var yt=e.target&&e.target.closest?e.target.closest('a[href*="youtube.com/@viana_construcao"]'):null;
  if(yt&&window.__vcV147&&window.__vcV147.obras){
    e.preventDefault();e.stopPropagation();
    window.__vcV147.obras();
  }
},true);
/* sino/perfil/termos distintos, alcançáveis */
function rotas(){
  if(location.hash==='#obras'&&window.__vcV147)window.__vcV147.obras();
  else if(location.hash==='#ajuda'&&window.__vcV147)window.__vcV147.ajuda();
  else if(location.hash==='#termos'&&window.__vcV147)window.__vcV147.termos();
}
window.addEventListener('hashchange',function(){setTimeout(rotas,90)});
function varre(){try{selo();aviso();mapa();contaBusca()}catch(e){}}
varre();setInterval(varre,500);
if(window.MutationObserver){var ag=false;
  new MutationObserver(function(){if(ag)return;ag=true;
    setTimeout(function(){ag=false;varre()},180)})
  .observe(document.body,{childList:true,subtree:true});}
window.__vcV148={varre:varre,buscar:buscar,contaBusca:contaBusca};
})();
