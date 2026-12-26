/* v129 — correções provadas ao vivo na v128 (26/12/2026):
   mapa Brasil primeira vista com portão GPS compacto, contador
   único, texto solto do Google fora, login oculto fora do leitor
   de tela no agendamento. Sem preço/Pix/contrato/regra. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v129');
function $(id){return document.getElementById(id)}
function rotaAg(){
  try{var p=String(location.pathname||'').replace(/\/+$/,'');
    return p==='/agendamento'||location.hash==='#agendamento';
  }catch(e){return false}
}
/* primeira vista Brasil todo, mesmo com o portão GPS aberto */
var vistaTentativas=0;
function vistaBrasil(){
  var el=$('vc-mapa-filiais-tela');
  if(!el||el.style.display==='none'||!el._map)return;
  if(el._alvo||el.classList.contains('profissional-selecionado')
    ||el._fluxoRotaAgendamento)return;
  if(window.__vcV124&&window.__vcV124.verBrasil)
    window.__vcV124.verBrasil(el,true);
}
/* contador único: barra e lista dizem o mesmo número real */
function contadorUnico(){
  var el=$('vc-mapa-filiais-tela');
  if(!el||el.style.display==='none')return;
  var folha=el.querySelector('.vc-mp-folha p');
  var barraDisp=el.querySelector('.v124-barra-disp span');
  var barraTotal=el.querySelector('.v124-barra-total');
  if(!folha||!barraDisp)return;
  var m=/(\d+)\s+profissionais com ponto no mapa[^0-9]*(\d+)\s+disponíveis/.exec(folha.textContent||'');
  if(!m)return;
  var txtDisp=m[2]+(m[2]==='1'?' disponível agora':' disponíveis agora');
  if(barraDisp.textContent!==txtDisp)barraDisp.textContent=txtDisp;
  var txtTotal=m[1]+(m[1]==='1'?' profissional':' profissionais');
  if(barraTotal&&barraTotal.textContent!==txtTotal
    &&!/filtro/.test((el.querySelector('.v124-barra-sub')||{}).textContent||''))
    barraTotal.textContent=txtTotal;
}
/* texto solto do Google no rodapé do cadastro: limpa ao voltar */
function limpaTextoGoogle(){
  if(!$('vc-cp-nome'))return;
  var err=$('vc-err');
  if(err&&/Escolha sua conta do Google|Abrindo o Google/.test(err.textContent||'')
    &&!err.closest('#vc-login-tela')){
    err.textContent='';err.style.display='none';
  }
  document.querySelectorAll('#vc-body > p,#vc-body > div').forEach(function(el){
    if(el.contains($('vc-cp-nome')))return;
    var t=(el.textContent||'').trim();
    if(t.length<160&&/^Escolha sua conta do Google/.test(t))el.remove();
  });
}
/* agendamento: diálogo de login oculto fora do leitor de tela */
function loginOcultoAg(){
  var chat=$('vc-chat');
  if(!chat)return;
  var ov=$('vc-agendamento');
  if(rotaAg()&&ov&&chat.style.display==='none'){
    chat.setAttribute('aria-hidden','true');
    try{chat.inert=true}catch(e){}
  }else if(chat.dataset.v129inert){
    chat.removeAttribute('aria-hidden');
    try{chat.inert=false}catch(e){}
  }
  if(rotaAg()&&ov)chat.dataset.v129inert='1';
}
function varre(){
  try{
    contadorUnico();limpaTextoGoogle();loginOcultoAg();
    var el=$('vc-mapa-filiais-tela');
    if(el&&el.style.display!=='none'&&vistaTentativas<20){
      vistaTentativas++;vistaBrasil();
    }
    if(!el||el.style.display==='none')vistaTentativas=0;
  }catch(e){}
}
var ag=false;
function agenda(){if(ag)return;ag=true;
  setTimeout(function(){ag=false;varre()},160)}
function liga(){
  varre();
  if(window.MutationObserver)
    new MutationObserver(agenda).observe(document.body,
      {childList:true,subtree:true});
  setInterval(varre,1500);
}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',liga);
else liga();
/* painel profissional na rota do cadastro: Voltar/Escape volta ao cadastro */
document.addEventListener('click',function(e){
  var p=String(location.pathname||'').replace(/\/+$/,'');
  if(p!=='/cadastro_de_profissionais')return;
  var b=e.target.closest&&e.target.closest('#vc-chat button,#vc-chat a');
  if(!b)return;
  var t=(b.textContent||'').trim();
  var painel=document.querySelector('#vc-body .vc-pp-cab,#vc-body .vc-pro-secao');
  if(painel&&/^(‹|←)?\s*voltar$/i.test(t)){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    location.href='/cadastro_de_profissionais';
  }
},true);
document.addEventListener('keydown',function(e){
  var p=String(location.pathname||'').replace(/\/+$/,'');
  if(e.key==='Escape'&&p==='/cadastro_de_profissionais'
    &&document.querySelector('#vc-body .vc-pp-cab,#vc-body .vc-pro-secao')){
    e.preventDefault();location.href='/cadastro_de_profissionais';
  }
},true);
window.__vcV129={varre:varre,vistaBrasil:vistaBrasil};
})();
