/* v126 — rota /cadastro_de_profissionais: corrige os 7 defeitos
   provados ao vivo na v125 deslogada (26/12/2026).
   Preparada, aguardando publicação agrupada. Sem preço/Pix/regra. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v126');
function $(id){return document.getElementById(id)}
function rotaCp(){
  try{var p=String(location.pathname||'').replace(/\/+$/,'');
    return p==='/cadastro_de_profissionais'
      ||location.hash==='#cadastro_de_profissionais'
      ||/[?&]cadastro_de_profissionais=1(?:&|$)/.test(location.search||'');
  }catch(e){return false}
}
function semAcento(s){return String(s||'').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
if(rotaCp())document.documentElement.classList.add('v125-cp','v126-cp');

/* ---------- transporte: nome + R$/km, nunca só o valor ---------- */
var TRANSPORTE_TEXTO={
  'a-pe':'A pé — R$ 2,70/km',
  'bicicleta':'Bicicleta — R$ 3,00/km',
  'moto':'Moto — R$ 3,30/km',
  'carro':'Carro — R$ 3,60/km'};
function transporte(){
  var tr=$('vc-cp-transporte');if(!tr)return;
  Array.prototype.forEach.call(tr.options,function(o){
    var certo=TRANSPORTE_TEXTO[o.value];
    if(certo&&o.textContent!==certo)o.textContent=certo;
  });
}

/* ---------- dica/erro dentro do próprio campo ---------- */
function posicaoDicaErro(){
  document.querySelectorAll(
    '.vc-cp-dupla > .v125-dica,.vc-cp-dupla > .v125-erro-campo')
  .forEach(function(p){
    var campo=p.previousElementSibling;
    var destino=campo&&campo.querySelector
      ?campo.querySelector('.vc-cp-campo-txt'):null;
    if(destino)destino.appendChild(p);
  });
}

/* ---------- profissão fora da lista: erro ao sair do campo ---------- */
function profissaoBlur(){
  var inp=$('vc-cp-cat');
  if(!inp||inp.dataset.v126blur)return;
  inp.dataset.v126blur='1';
  var campo=inp.closest('.vc-cp-campo');
  var destino=campo?campo.querySelector('.vc-cp-campo-txt'):null;
  if(!campo||!destino)return;
  function limpa(){
    var p=destino.querySelector('.v126-erro-campo');
    if(p)p.remove();
    campo.classList.remove('v126-campo-erro');
  }
  function confere(){
    var v=inp.value.trim();
    if(!v){limpa();return}
    var dl=$('vc-cp-categorias');
    var opcoes=dl?Array.prototype.map.call(dl.options,function(o){return o.value}):[];
    if(!opcoes.length)return;
    var valida=opcoes.some(function(x){return semAcento(x)===semAcento(v)});
    if(valida){limpa();return}
    if(!destino.querySelector('.v126-erro-campo')){
      var p=document.createElement('p');
      p.className='v126-erro-campo';p.setAttribute('role','alert');
      p.textContent='Escolha uma profissão da lista. Toque no campo e busque sua categoria.';
      destino.appendChild(p);
    }
    campo.classList.add('v126-campo-erro');
  }
  inp.addEventListener('blur',function(){setTimeout(confere,120)});
  inp.addEventListener('input',limpa);
  inp.addEventListener('change',confere);
}

/* ---------- carregamento sem overlay preso sobre formulário pronto --- */
function limpaCarregamento(){
  if(!$('vc-cp-nome'))return;
  document.querySelectorAll('#vc-body > *,#vc-chat .vc-box > *')
  .forEach(function(el){
    if(el.contains($('vc-cp-nome')))return;
    var t=el.textContent||'';
    if(/Carregando seu cadastro|Carregando formulário/.test(t)
       &&!el.querySelector('#vc-cp-nome')){
      el.classList.add('v126-oculto');
      el.setAttribute('aria-hidden','true');
    }
  });
  var splash=$('vc-vc-splash');
  if(splash)splash.remove();
}

/* ---------- Google: voltar destrava, um estado só ---------- */
function marcaRedirect(){
  try{return !!(localStorage.getItem('vc-google-redirect')
    ||sessionStorage.getItem('vc-google-redirect'))}catch(e){return false}
}
function destravaGoogle(){
  if(!$('vc-cp-nome'))return false;
  limpaCarregamento();
  var reserva=$('vc-google-redirect');
  var g=$('vc-cp-google')||$('vc-google');
  var travado=reserva||marcaRedirect()
    ||(g&&/Abrindo o Google/.test(g.textContent||''));
  if(!travado)return false;
  var enviar=$('vc-cp-enviar');
  var enviando=enviar&&/Enviando/.test(enviar.textContent||'');
  if(!enviando){
    document.querySelectorAll('#vc-body button').forEach(function(b){
      if(b.id==='vc-google-redirect'&&/Abrindo o Google/.test(b.textContent||''))
        return;
      b.disabled=false;b.style.opacity='1';
    });
  }
  if(g&&/Abrindo o Google/.test(g.textContent||''))
    g.innerHTML='<span class="vc-cp-g">G</span>&nbsp; Continuar com Google';
  var err=$('vc-err');
  if(err&&reserva)err.style.color='#0b2343';
  if(window.__vcV125&&window.__vcV125.varre)window.__vcV125.varre();
  transporte();posicaoDicaErro();
  return true;
}
window.addEventListener('pageshow',function(ev){
  if(ev.persisted||marcaRedirect())destravaGoogleSeguro();
});
function destravaGoogleSeguro(){try{destravaGoogle()}catch(e){}}
document.addEventListener('visibilitychange',function(){
  if(!document.hidden&&(marcaRedirect()||$('vc-google-redirect')))
    destravaGoogleSeguro();
});
window.addEventListener('focus',function(){
  if(marcaRedirect()||$('vc-google-redirect'))destravaGoogleSeguro();
});

/* ---------- home sem overlay/toast fantasma do Google ---------- */
var homeConferida=false;
function limpaFantasmaHome(){
  if(rotaCp()||homeConferida)return;
  var chat=$('vc-chat');
  if(!chat)return;
  var texto=chat.textContent||'';
  if(!/Você voltou do Google|Verificando sua conta/.test(texto))return;
  var usuario=null;
  try{usuario=window.firebase&&firebase.auth&&firebase.auth().currentUser}
  catch(e){}
  if(usuario)return;
  homeConferida=true;
  chat.style.display='none';
  chat.classList.add('v126-oculto');
  document.body.classList.remove('vc-travado');
  try{
    localStorage.removeItem('vc-google-redirect');
    sessionStorage.removeItem('vc-google-redirect');
    localStorage.removeItem('vc-intencao');
    sessionStorage.removeItem('vc-intencao');
  }catch(e){}
  document.querySelectorAll('body > div,body > section').forEach(function(el){
    if(el.id==='vc-chat')return;
    var t=(el.textContent||'').trim();
    if(t.length<300&&/Você voltou do Google|Verificando sua conta/.test(t))
      el.remove();
  });
}

/* ---------- lista fecha ao tocar fora (reforço) ---------- */
document.addEventListener('mousedown',function(ev){
  document.querySelectorAll('.v125-lista.aberta').forEach(function(lista){
    var campo=lista.closest('.vc-cp-campo');
    if(campo&&!campo.contains(ev.target))lista.classList.remove('aberta');
  });
},true);

function varre(){
  try{
    if(rotaCp())document.documentElement.classList.add('v125-cp','v126-cp');
    transporte();posicaoDicaErro();profissaoBlur();
    limpaCarregamento();
    if($('vc-google-redirect')||marcaRedirect())destravaGoogle();
  }catch(e){}
}
var ag=false;
function agenda(){if(ag)return;ag=true;
  setTimeout(function(){ag=false;varre()},200)}
function liga(){
  varre();
  if(window.MutationObserver)
    new MutationObserver(agenda).observe(document.body,
      {childList:true,subtree:true});
  /* retorno do Google / overlay preso: vigia curta, sem travar a tela */
  var vezes=0;
  var timer=setInterval(function(){
    vezes++;
    varre();
    if(vezes===5)limpaFantasmaHome();
    if(vezes>=40)clearInterval(timer);
  },500);
}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',liga);
else liga();
window.__vcV126={varre:varre,destravaGoogle:destravaGoogle};
})();
