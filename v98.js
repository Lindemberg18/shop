/* v98 — revisão geral (25/12/2026). Aditivo, sem preço/regra. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v98');
/* rota antiga de catálogo/loja não existe mais: cai na inicial limpa */
if((location.hash||'')==='#catalogo'){
  try{history.replaceState(null,'',location.pathname+location.search+'#inicio')}catch(e){}
  setTimeout(function(){if(window.__vianaShow)window.__vianaShow('inicio')},60);
}
/* splash: uma vez, some rápido, toque dispensa */
function splash(){
  var el=document.getElementById('vc-abertura');if(!el)return;
  var sair=function(){el.classList.add('vc-saiu');
    setTimeout(function(){el.style.display='none'},400)};
  el.addEventListener('click',sair);
  setTimeout(sair,1800);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',splash);else splash();
/* calculadora abre no topo da busca, não no meio da lista */
document.addEventListener('click',function(e){
  var t=e.target&&e.target.closest?e.target.closest('[data-screen="calculadora"],a[href="#calculadora"]'):null;
  if(!t)return;
  setTimeout(function(){
    var busca=document.getElementById('calcSearch');
    var alvo=document.querySelector('.calc-toolbar')||busca;
    if(alvo)alvo.scrollIntoView({block:'start'});
  },120);
},true);
/* áudio: um de cada vez, nunca duplicado/sobreposto */
document.addEventListener('play',function(e){
  document.querySelectorAll('audio').forEach(function(a){
    if(a!==e.target&&!a.paused)a.pause();
  });
},true);
/* sinônimos de busca (acento já tratado no normSearch existente) */
var SIN=[
 [/encanador|hidraulica|vazamento|cano|torneira|descarga|ralo|esgoto|agua/,'encanador hidraulica vazamento cano torneira descarga ralo esgoto agua'],
 [/eletricista|eletrica|tomada|interruptor|luz|disjuntor|quadro|chuveiro/,'eletricista eletrica tomada interruptor luz disjuntor quadro chuveiro'],
 [/pintor|pintura|tinta|massa|textura|grafiato/,'pintor pintura tinta massa textura grafiato parede'],
 [/telhado|telha|goteira|retelhamento|calha|rufo/,'telhado telha goteira retelhamento calha rufo cobertura'],
 [/piso|ceramica|porcelanato|azulejo|rejunte|contrapiso/,'piso ceramica porcelanato azulejo rejunte contrapiso'],
 [/parede|alvenaria|tijolo|bloco|reboco|muro/,'parede alvenaria tijolo bloco reboco muro'],
 [/porta|janela|fechadura|dobradica|portao|grade/,'porta janela fechadura dobradica portao grade'],
 [/banheiro|vaso|pia|box|lavatorio/,'banheiro vaso pia box lavatorio'],
 [/garagem/,'garagem estrutura sapata coluna viga cinta'],
 [/sapata|coluna|viga|cinta/,'sapata coluna viga cinta estrutura'],
 [/piscina/,'piscina'],[/grama|jardim/,'grama jardim quintal'],
 [/diaria|pedreiro|servente|ajudante/,'diaria pedreiro servente ajudante equipe']
];
window.vcSinonimos98=function(item){
  var base=((item&&item.name)||'')+' '+((item&&item.professional)||'');
  var n=base.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  var extra='';
  SIN.forEach(function(par){if(par[0].test(n))extra+=' '+par[1]});
  return extra;
};
})();
