/* v117 — pente fino cliente/profissional + defeitos do teste do
   pedido salvo (gerente 25/12 14:40). Rota do cliente limpa:
   início, serviços, Seu Pedido, mapa e perfil sem tela de
   profissional (carteira, PIN, selfie, desconto, extrato, agenda
   do profissional, transporte, saque). Profissional continua no
   painel/perfil dele e no cadastro profissional. Abertura não
   restaura mapa/chat/busca antigos por cima da navegação; item do
   Seu Pedido continua salvo e o cartão mostra a mesma quantidade
   e subtotal do pedido. Dados de teste antigos saem dos campos.
   Sem preço/Pix/regra. Idempotente. */
(function(){
'use strict';
var TESTE=/teste[-\s]?robo|n[aã]o atende/i;
function txt(el){return el?(el.textContent||'').replace(/\s+/g,' ').trim():''}
function rotaPro(){
  var p=String(location.pathname||'').replace(/\/+$/,'');
  return p==='/cadastro_de_profissionais';
}
function telaProAberta(){
  return !!document.querySelector(
    '#vc-pro-tela,.vc-pp-tela,.vc-pro-perfil,#vc-admin-tela,.vc-admin-tela');
}
/* 1) limpa dado de teste antigo guardado (só padrão de teste,
      nunca dado real do cliente) e intenção de mapa vencida */
function limpaGuardado(){
  try{
    var bruto=localStorage.getItem('vc-seu-pedido-v1');
    if(bruto){
      var d=JSON.parse(bruto),mudou=false;
      if(d&&d.cliente)Object.keys(d.cliente).forEach(function(k){
        if(TESTE.test(String(d.cliente[k]||''))){d.cliente[k]='';mudou=true}
      });
      if(mudou)localStorage.setItem('vc-seu-pedido-v1',JSON.stringify(d));
    }
  }catch(e){}
  try{
    var b2=localStorage.getItem('vc-estado-cliente-v1');
    if(b2){
      var e2=JSON.parse(b2),m2=false;
      if(e2){
        if(e2.chatAberto){e2.chatAberto=false;m2=true}
        if(e2.campos){
          if(e2.campos.calcSearch){delete e2.campos.calcSearch;m2=true}
          Object.keys(e2.campos).forEach(function(k){
            var v=e2.campos[k]&&e2.campos[k].v;
            if(v&&TESTE.test(String(v))){delete e2.campos[k];m2=true}
          });
        }
      }
      if(m2)localStorage.setItem('vc-estado-cliente-v1',JSON.stringify(e2));
    }
  }catch(e){}
  try{
    var o=JSON.parse(localStorage.getItem('vc-intencao-mapa-pro')||'null');
    if(o&&Date.now()-(o.quando||0)>30*60*1000)
      localStorage.removeItem('vc-intencao-mapa-pro');
  }catch(e){}
}
/* 2) cartão do serviço = Seu Pedido: mesma quantidade/subtotal */
function fmt(v){
  return 'R$ '+(Number(v)||0).toFixed(2).replace('.',',')
    .replace(/\B(?=(\d{3})+(?!\d))/g,'.');
}
function sincronizaCartoes(){
  var cart={};
  try{
    var d=JSON.parse(localStorage.getItem('vc-seu-pedido-v1')||'null');
    if(d&&d.cart)cart=d.cart;
  }catch(e){}
  document.querySelectorAll('input[id^="qty-"]').forEach(function(inp){
    var id=inp.id.slice(4),item=cart[id];
    if(!item||!(Number(item.qty)>0))return;
    if(document.activeElement===inp)return;
    var q=String(item.qty);
    if(inp.value!==q)inp.value=q;
    var sub=document.getElementById('sub-'+id);
    if(sub&&!/combinar/i.test(txt(sub))){
      var preco=Number(item.price);
      if(!(preco>0)){
        var p=document.getElementById('price-'+id);
        preco=p?Number(String(p.value).replace(',','.'))||0:0;
      }
      var alvo=fmt(preco*Number(item.qty));
      if(txt(sub)!==alvo)sub.textContent=alvo;
    }
    var btn=document.querySelector('[data-add="'+id+'"]');
    if(btn&&btn.disabled){btn.disabled=false;btn.removeAttribute('aria-disabled')}
  });
}
/* 3) campos do pedido sem dado de teste */
function limpaCampos(){
  ['cliNome','cliFone','cliLocal','cliObs'].forEach(function(id){
    var el=document.getElementById(id);
    if(el&&TESTE.test(el.value||''))el.value='';
  });
  var busca=document.getElementById('calcSearch');
  if(busca&&/administra/i.test(busca.value||'')&&window.__v117BuscaLimpa!==true){
    /* busca restaurada da sessão anterior não abre a calculadora */
    window.__v117BuscaLimpa=true;
    if(!/[?&]servico=/.test(location.search)){
      busca.value='';
      busca.dispatchEvent(new Event('input',{bubbles:true}));
    }
  }
}
/* 4) pente fino: tela de profissional fora da rota do cliente */
var OCULTAR_CLIENTE=[
  '.vc-cli2-wallet','#vc-trava-cliente-box','.vc-cli2-grade',
  '.vc-cli2-grafico','#vc-voz-painel-cliente',
  '#vc-voz-painel-cliente-audio',
  '[data-dash="pagamentos"]'
];
function penteFino(){
  var pro=rotaPro()||telaProAberta();
  document.body.classList.toggle('v117-cliente',!pro);
  if(pro)return;
  OCULTAR_CLIENTE.forEach(function(sel){
    document.querySelectorAll('#vc-cli-tela '+sel).forEach(function(el){
      el.classList.add('v117-fora-cliente');
    });
  });
  /* accordions de carteira/crédito/desconto/extrato do cliente */
  ['vc-acc-cli-credito','vc-acc-cli-desconto','vc-acc-cli-extrato']
  .forEach(function(id){
    var pan=document.getElementById(id);
    if(pan)pan.classList.add('v117-fora-cliente');
    var btn=document.querySelector('[data-vc-acc="'+id+'"]');
    if(btn){
      var grupo=btn.closest('[data-vc-acc-grupo]')||btn.parentNode;
      if(grupo)grupo.classList.add('v117-fora-cliente');
      btn.classList.add('v117-fora-cliente');
    }
  });
  /* cadastro profissional só na rota dele */
  var cad=document.getElementById('vc-gocadastropro');
  if(cad)cad.classList.add('v117-fora-cliente');
  var sup=document.getElementById('vc-sup-aviso-cadastro');
  if(sup)sup.classList.add('v117-fora-cliente');
}
var mexendo=false;
function arruma(){
  if(mexendo)return;mexendo=true;
  try{limpaGuardado();limpaCampos();sincronizaCartoes();penteFino()}
  catch(e){}
  mexendo=false;
}
var agendado=false,obs=null;
function agenda(){
  if(agendado)return;agendado=true;
  setTimeout(function(){
    agendado=false;
    if(obs)obs.disconnect();
    arruma();ligaObs();
  },60);
}
function ligaObs(){
  if(!obs)obs=new MutationObserver(agenda);
  obs.observe(document.body,{childList:true,subtree:true});
}
function liga(){arruma();ligaObs();setInterval(agenda,1500)}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vcV117={arruma:arruma,sincronizaCartoes:sincronizaCartoes};
})();
