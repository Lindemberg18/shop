/* v99 — correções da prova ao vivo v98 (25/12/2026). Sem preço/Pix/contrato. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v99');
function visivel(el){return el&&el.offsetParent!==null&&getComputedStyle(el).display!=='none'}
function texto(el){return (el&&el.textContent||'').trim()}
/* 1 aviso verde não cobre splash/Calcular: desce acima da navegação e espera splash */
function toast(){
  var splash=document.getElementById('vc-abertura');
  var splashOn=visivel(splash)&&!splash.classList.contains('vc-saiu');
  document.querySelectorAll('body > div, body > section').forEach(function(el){
    var t=texto(el);
    if(/conta restaurada|voltou de onde parou/i.test(t)&&t.length<300){
      el.classList.add('v99-toast');
      el.classList.toggle('v99-oculto',splashOn);
    }
  });
}
/* 2 calculadora: busca primeiro, sem pré-preencher sessão anterior */
var buscaLimpa=false;
function calculadora(){
  var busca=document.getElementById('calcSearch');if(!busca)return;
  var barra=busca.closest('.calc-toolbar');
  if(barra&&barra.parentElement){
    var tela=barra.closest('section,main,.screen,[data-screen]')||barra.parentElement;
    var cab=tela.querySelector('h1,h2');
    if(cab&&cab.parentElement===tela&&barra.previousElementSibling!==cab)tela.insertBefore(barra,cab.nextSibling);
    else if(tela.firstElementChild!==barra)tela.insertBefore(barra,tela.firstElementChild);
  }
  if(!buscaLimpa&&busca.value&&!/servico=/.test(location.search)){
    buscaLimpa=true;busca.value='';
    busca.dispatchEvent(new Event('input',{bubbles:true}));
  }else buscaLimpa=true;
}
/* 4 cronogramas recolhidos por padrão no Seu Pedido */
function cronogramas(){
  document.querySelectorAll('section,div').forEach(function(el){
    if(el.dataset.v99crono)return;
    var t=texto(el);
    if(!/^VIANA CONSTRUÇÃO[\s\S]{0,80}CRONOGRAMA/i.test(t))return;
    if(el.querySelector('section'))return;
    el.dataset.v99crono='1';el.classList.add('v99-crono-fechado');
    var b=document.createElement('button');b.type='button';b.className='v99-crono-btn';b.textContent='Ver etapas';
    b.onclick=function(){var fechado=el.classList.toggle('v99-crono-fechado');b.textContent=fechado?'Ver etapas':'Ocultar etapas';};
    el.appendChild(b);
  });
}
/* 5 mapa: placeholder curto, contagem coerente com a lista */
function mapa(){
  var tela=document.getElementById('vc-mapa-filiais-tela');if(!tela)return;
  tela.querySelectorAll('input[type=search],input[placeholder]').forEach(function(inp){
    if(/buscar/i.test(inp.placeholder||''))inp.placeholder='Buscar bairro ou profissão';
  });
  var itens=tela.querySelectorAll('[data-profissional],[data-uid],.vc-mp-item,.vc-pd-item');
  if(itens.length){
    tela.querySelectorAll('b,strong,span,p,h2,h3').forEach(function(el){
      if(el.children.length===0&&/^\d+\s+profissionais/i.test(texto(el)))
        el.textContent=itens.length+(itens.length===1?' profissional':' profissionais');
    });
  }
}
/* 6 um Fechar só; perfil não fica sobre a inicial; aguardando legível */
function perfil(){
  var chat=document.getElementById('vc-chat');
  if(chat&&visivel(chat)){
    var fechares=[].filter.call(chat.querySelectorAll('button'),function(b){return /^✕?\s*Fechar$/i.test(texto(b))&&visivel(b)});
    fechares.slice(1).forEach(function(b){b.classList.add('v99-oculto')});
    var setas=[].filter.call(chat.querySelectorAll('button'),function(b){return /^[‹←]$/.test(texto(b))&&visivel(b)});
    if(fechares.length)setas.forEach(function(b){b.classList.add('v99-oculto')});
  }
  document.querySelectorAll('div,section,article,li').forEach(function(el){
    if(el.children.length&&/conversas aguardando/i.test(texto(el))&&texto(el).length<600)
      el.classList.add('v99-aguardando');
  });
}
window.addEventListener('hashchange',function(){
  if(location.hash==='#inicio'){
    var chat=document.getElementById('vc-chat');
    if(chat&&visivel(chat)&&!chat.querySelector('#vc-wa'))chat.style.display='none';
    document.body.classList.remove('vc-travado');
  }
});
/* 7 conversa leitura: hora real (data-*) e avatar/iniciais */
function conversa(){
  document.querySelectorAll('#vc-msgs .vc-m').forEach(function(m){
    if(m.dataset.v99)return;m.dataset.v99='1';
    var nomeEl=m.querySelector('.vc-nome');
    var nome=nomeEl?texto(nomeEl):'';
    if(nome&&!m.querySelector('.v99-ava')){
      var av=document.createElement('span');av.className='v99-ava';av.setAttribute('aria-hidden','true');
      av.textContent=nome.split(/\s+/).slice(0,2).map(function(p){return p[0]}).join('').toUpperCase();
      m.insertBefore(av,m.firstChild);
    }
    if(!m.querySelector('.vc-hora')){
      var ts=m.dataset.ts||m.dataset.hora||m.getAttribute('title')||'';
      var d=ts?new Date(isNaN(+ts)?ts:+ts):null;
      if(d&&!isNaN(d)){
        var h=document.createElement('span');h.className='vc-hora';
        h.textContent=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
        m.appendChild(h);
      }
    }
  });
}
var timer=null;
function varre(){try{toast();calculadora();cronogramas();mapa();perfil();conversa();}catch(e){}}
function agenda(){clearTimeout(timer);timer=setTimeout(varre,180)}
new MutationObserver(agenda).observe(document.documentElement,{childList:true,subtree:true});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',varre);else varre();
setTimeout(varre,900);setTimeout(varre,2200);
})();
