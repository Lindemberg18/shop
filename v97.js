/* v97 — outras rotas fora das 9 telas do chat (25/12/2026).
   Aditivo: não muda preço, regra nem conteúdo. Não publicado sem ordem. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v97');
function $(id){return document.getElementById(id)}
function visivel(el){if(!el)return false;var r=el.getBoundingClientRect();
  return r.width>0&&r.height>0&&getComputedStyle(el).display!=='none'}

/* Barra Seu Pedido: "SEU PEDIDO · 3 ITENS" vira rótulo legível inteiro */
function rotuloPedido(){
  var l=$('stickyLabel');if(!l)return;
  var t=(l.textContent||'').trim();
  var m=t.match(/(\d+)\s+ite/i);
  if(m){var novo='Seu Pedido · '+m[1]+(m[1]==='1'?' item':' itens');
    if(t!==novo)l.textContent=novo;}
}

/* Fallback v88: some quando o mapa carrega e nunca na rota de cadastro */
function fallback(){
  document.querySelectorAll('.vc-v88-fallback').forEach(function(el){
    if(document.querySelector('.leaflet-container')||
       /cadastro_de_profissionais/.test(location.pathname))el.remove();
  });
}

/* Lista de profissionais abre no topo, não rolada até o fim */
var listaVista='';
function listaTopo(){
  var card=$('vc-mf-card');if(!card)return;
  var linhas=card.querySelector('.vc-mp-linhas');
  if(!linhas){listaVista='';return}
  var assinatura=linhas.children.length+'|'+(linhas.textContent||'').slice(0,80);
  if(assinatura!==listaVista){listaVista=assinatura;card.scrollTop=0;}
}

/* Banner retomada fora de mapa/Detalhes abertos */
function sobreposto(){
  var aberto=visivel($('vc-mapa-filiais-tela'))||
    !!document.querySelector('.vc-detail-overlay:not([hidden])');
  document.body.classList.toggle('vc-sobreposto-aberto',aberto);
}

/* Chips da calculadora mantêm a rolagem ao buscar */
var chipsX=0;
document.addEventListener('input',function(e){
  if(e.target&&e.target.id==='calcSearch'){
    var c=$('calcChips');if(c)chipsX=c.scrollLeft;
    setTimeout(function(){var n=$('calcChips');if(n&&chipsX)n.scrollLeft=chipsX;},60);
  }
},true);

/* Projetos: botão dentro do label não abre o seletor duas vezes */
document.addEventListener('click',function(e){
  if(e.target&&e.target.closest&&e.target.closest('#vcproj-abrir-planta'))
    e.preventDefault();
},true);

/* Esvaziar pedido pede confirmação (toque acidental não perde o orçamento) */
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?
    e.target.closest('[data-clear-cart],#clearCartBtn'):null;
  if(b&&!window.confirm('Esvaziar o Seu Pedido? Os itens montados serão removidos.')){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  }
},true);

/* Primeira abertura com painel restaurado em #chat pousa na inicial.
   Link direto com intenção (?servico, agendamento etc.) não é tocado. */
function aberturaInicial(){
  try{
    if(location.hash!=='#chat'||location.search)return;
    if(sessionStorage.getItem('vc97-abertura'))return;
    sessionStorage.setItem('vc97-abertura','1');
    var painel=/Últimas atividades|Mestre de obras/.test(document.body.textContent||'');
    if(!painel)return;
    history.replaceState(null,'','#inicio');
    var ini=document.querySelector('[data-screen="inicio"]');
    if(ini)ini.click();
    var fechar=$('vc-close');
    if(fechar&&visivel(fechar))fechar.click();
  }catch(e){}
}

var timer=null;
function varre(){rotuloPedido();fallback();listaTopo();sobreposto();}
var obs=new MutationObserver(function(){
  clearTimeout(timer);timer=setTimeout(varre,150);});
function liga(){
  obs.observe(document.body,{childList:true,subtree:true});
  varre();setTimeout(aberturaInicial,900);
}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',liga);else liga();
})();
/* Conta: Início da navegação global destrava a página; Termos não
   alterna o aceite; sair-e-cadastrar rola até a confirmação. */
document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target.closest(
    '#vc-nav button,#vc-cp-termos,#vc-cp-privacidade,#vc-sair-outro-profissional-v68'):null;
  if(!t)return;
  if(t.id==='vc-cp-termos'||t.id==='vc-cp-privacidade')e.preventDefault();
  if(t.closest('#vc-nav')&&/Início|Inicio/.test(t.textContent||''))
    document.body.classList.remove('vc-travado');
  if(t.id==='vc-sair-outro-profissional-v68')setTimeout(function(){
    var c=document.getElementById('vc-sair-confirmar-v68');
    if(c)c.scrollIntoView({block:'center'});},80);
},true);
