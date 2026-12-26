/* v127 — voltar para a rota de origem (agendamento), uma tela por
   vez para acessibilidade e painel do profissional completo.
   Sem preço/Pix/contrato/regra comercial. */
(function(){
'use strict';
function rotaAg(){return location.pathname.replace(/\/+$/,'')==='/agendamento'||location.hash==='#agendamento'}
/* saindo do agendamento para mapa/login: lembrar a origem */
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('#vc-agendamento .vc-ag-menu a,#vc-agendamento a[href*="#chat"],#vc-agendamento a[href*="profissionais_disponiveis"]');
  if(a&&rotaAg()){try{sessionStorage.setItem('vc-origem-rota','/agendamento|'+Date.now())}catch(x){}}
},true);
/* fechar mapa/login volta para o agendamento de onde veio */
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('#vc-mf-fechar,.v124-fechar,#vc-back,.vc-lg-voltar-topo');
  if(!b)return;
  var origem=null;try{origem=sessionStorage.getItem('vc-origem-rota')}catch(x){}
  var _partes=String(origem||'').split('|');if(_partes[0]==='/agendamento'&&Date.now()-Number(_partes[1]||0)<600000&&!rotaAg()){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    try{sessionStorage.removeItem('vc-origem-rota')}catch(x){}
    location.href='/agendamento';
  }
},true);
/* uma tela por vez: home oculta atrás da rota sai do leitor de tela */
function umaTela(){
  var ov=document.getElementById('vc-agendamento');
  Array.prototype.forEach.call(document.body.children,function(el){
    if(el===ov||el.id==='vc-chat'||el.id==='vc-mapa-filiais-tela')return;
    if(ov){el.setAttribute('aria-hidden','true');try{el.inert=true}catch(x){}}
    else if(el.getAttribute('aria-hidden')==='true'&&el.dataset.v127inert){el.removeAttribute('aria-hidden');try{el.inert=false}catch(x){}}
    if(ov)el.dataset.v127inert='1';
  });
}
var timer=null;
function agenda(){clearTimeout(timer);timer=setTimeout(umaTela,120)}
if(window.MutationObserver){new MutationObserver(agenda).observe(document.body,{childList:true})}
agenda();
/* painel aberto: garantir topo e contadores visíveis uma vez */
var painelVisto=false;
setInterval(function(){
  var cab=document.querySelector('#vc-body .vc-pp-cab');
  if(cab&&!painelVisto){
    painelVisto=true;
    var body=document.getElementById('vc-body');
    if(body)body.scrollTop=0;
    var box=document.querySelector('#vc-chat .vc-box');if(box)box.scrollTop=0;
  }
  if(!cab)painelVisto=false;
},700);
})();
