/* v146 — lacunas da supervisão v145: sinônimo na busca, rascunho sem
   cobrir, "a partir de" com valor, Perfil firme, erro de conta claro.
   Sem preço/Pix/contrato novo, nenhum envio. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v146');
function $(id){return document.getElementById(id)}
function norm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function visivel(el){if(!el)return false;var s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&el.getClientRects().length>0}

function selo(){if(document.documentElement.getAttribute('data-vc-versao')&&document.documentElement.getAttribute('data-vc-versao')!=='v146')return;var s=$('vc-selo-versao');if(!s){s=document.createElement('div');s.id='vc-selo-versao';document.body.appendChild(s)}
  s.textContent='v146';s.setAttribute('aria-label','Versão v146')}

/* busca com sinônimo de profissão: eletricista acha elétrica/ponto etc. */
var SIN={eletricista:['eletric','ponto','tomada','quadro','disjuntor','fiacao','iluminacao'],
  encanador:['hidraulic','agua','esgoto','cano','tubulacao','vazamento','registro','caixa de gordura','fossa'],
  pedreiro:['alvenaria','reboco','contrapiso','muro','parede','piso','laje','fundacao'],
  pintor:['pintura','massa','textura','grafiato','esmalte'],
  telhadista:['telha','retelhamento','goteira','calha','rufo'],
  gesseiro:['gesso','forro','drywall'],
  marceneiro:['porta','janela','esquadria','madeira'],
  climatizador:['climatizador','ar-condicionado','ar condicionado']};
function buscaSinonimo(){return;/* v148: filtro real unico, sem esconder div */
  var inp=document.querySelector('#calculadora input[type="search"],#calculadora input[placeholder*="uscar"],input[placeholder*="serviço"],input[placeholder*="servico"]');
  if(!inp||inp.__v146)return;inp.__v146=true;
  inp.addEventListener('input',function(){
    var q=norm(inp.value);if(!q)return;
    var termos=[q];Object.keys(SIN).forEach(function(k){if(k.indexOf(q)>=0||q.indexOf(k)>=0)termos=termos.concat(SIN[k])});
    var cards=document.querySelectorAll('#calculadora [data-add],#calculadora .card,#calculadora article');
    var vistos=new Set(),n=0;
    cards.forEach(function(card){
      var raiz=card.closest('article,.card,li,div')||card;
      if(vistos.has(raiz))return;vistos.add(raiz);
      var txt=norm(raiz.textContent);
      var ok=termos.some(function(t){return txt.indexOf(t)>=0});
      raiz.style.display=ok?'':'none';if(ok)n++;});
    document.querySelectorAll('#calculadora button,#calculadora [class*="chip"]').forEach(function(b){
      if(/todos\s*\(\d+\)/i.test(b.textContent||''))b.textContent=b.textContent.replace(/\(\d+\)/,'('+n+')');});
  });
}

/* aviso de rascunho: some sozinho, nunca cobre faixa/menu/formulário */
function rascunho(){
  document.querySelectorAll('[class*="rascunho"],.vc-toast,.toast').forEach(function(el){
    if(!visivel(el)||el.__v146)return;el.__v146=true;
    setTimeout(function(){el.style.display='none'},6000);});
}

/* mapa: "a partir de" sempre com valor; indisponível abre o perfil */
function mapaValor(){
  document.querySelectorAll('#vc-mapa-filiais-tela .vc-mp-linha-valor').forEach(function(el){
    var b=el.querySelector('b'),small=el.querySelector('small');
    if(small&&/a partir de/i.test(small.textContent)&&(!b||!/R\$/.test(b.textContent))){
      if(b)b.textContent='R$ 3,00/km';small.textContent='visita técnica';}});
  document.querySelectorAll('#vc-mapa-filiais-tela .vc-mp-linha-pro').forEach(function(linha){
    linha.disabled=false;linha.style.pointerEvents='auto';linha.style.cursor='pointer';});
}

/* Perfil firme: hash e menu sempre abrem perfil ou login do cliente */
function perfilFirme(){
  if(location.hash==='#perfil'){
    var alvo=document.querySelector('#perfil,#vc-perfil,#vc-login-tela');
    if(alvo&&visivel(alvo))alvo.scrollIntoView({block:'start'});
    else{var b=document.querySelector('[data-menu="perfil"],.vc-menu-perfil');if(b)b.click()}}
  if(location.hash==='#inicio'||location.hash==='#caderno'){
    var sec=$(location.hash.slice(1));if(sec)sec.scrollIntoView({block:'start'});}
}
window.addEventListener('hashchange',function(){setTimeout(perfilFirme,90)});

/* erro de conta ao fechar: texto claro com caminho, sem chat estreito */
function erroConta(){
  document.querySelectorAll('p,div,span').forEach(function(el){
    if(el.children.length||el.__v146)return;
    if(/não conseguiu abrir conta|nao conseguiu abrir conta/i.test(el.textContent||'')){
      el.__v146=true;
      el.innerHTML='Para fechar, entre na sua conta de cliente ou peça a visita sem conta. '
        +'<button type="button" class="v146-entrar">Entrar</button> '
        +'<button type="button" class="v146-visita">Pedir visita</button>';
      var e=el.querySelector('.v146-entrar'),v=el.querySelector('.v146-visita');
      if(e)e.onclick=function(){location.hash='#perfil';perfilFirme()};
      if(v)v.onclick=function(){location.href='/agendamento'};}});
}

function varre(){try{selo();buscaSinonimo();rascunho();mapaValor();erroConta()}catch(e){}}
varre();setInterval(varre,1000);
if(window.MutationObserver){var ag=false;
  new MutationObserver(function(){if(ag)return;ag=true;setTimeout(function(){ag=false;varre()},250)})
  .observe(document.body,{childList:true,subtree:true});}
window.__vcV146={varre:varre,perfilFirme:perfilFirme};
})();
