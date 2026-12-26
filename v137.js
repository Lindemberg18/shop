/* v137 — simplificar caminho do cliente (gerente 26/12 06:49):
   fechar contrato, contato direto, escolher no mapa.
   Contato só para disponível de verdade (online+GPS). */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v137');
function rota(){return String(location.pathname||'').replace(/\/+$/,'')||'/'}
function visivel(el){
  if(!el)return false;
  var st=getComputedStyle(el);
  return st.display!=='none'&&st.visibility!=='hidden'
    &&el.getClientRects().length>0;
}
function contatoObvio(){
  var btn=document.getElementById('vc-chat-btn');
  if(btn&&!/Falar com profissional/.test(btn.textContent||''))
    btn.textContent='💬 Falar com profissional';
  var mapa=document.getElementById('vc-mapa-filiais-tela');
  document.body.classList.toggle('v137-mapa-aberto',
    !!(mapa&&visivel(mapa)));
  document.body.classList.toggle('v137-rota-profissional',
    rota()==='/cadastro_de_profissionais'||rota()==='/agendamento');
}
/* lista do mapa: nome/cidade/bairro + Conversar só se disponível */
function listaContato(){
  document.querySelectorAll(
    '#vc-mapa-filiais-tela .vc-mp-linha').forEach(function(linha){
    if(linha.__v137)return;linha.__v137=true;
    var txt=linha.textContent||'';
    var disponivel=/Disponível|disponível agora|GPS ligado/i.test(txt)
      &&!/Indisponível/i.test(txt);
    if(!linha.querySelector('.v137-linha-txt')){
      var wrap=document.createElement('div');
      wrap.className='v137-linha-txt';
      while(linha.firstChild)wrap.appendChild(linha.firstChild);
      linha.appendChild(wrap);
    }
    if(disponivel){
      var b=document.createElement('button');
      b.type='button';b.className='v137-conversar';
      b.textContent='💬 Conversar';
      b.onclick=function(e){
        e.preventDefault();e.stopPropagation();
        var chat=document.getElementById('vc-chat-btn');
        if(chat)chat.click();
        else location.hash='#chat';
      };
      linha.appendChild(b);
    }else{
      var s=document.createElement('span');
      s.className='v137-indisponivel';
      s.textContent='Indisponível agora';
      linha.appendChild(s);
    }
  });
}
/* barra do pedido: ação com nome claro de fechar */
function barraContrato(){
  document.querySelectorAll('.nb-sticky a,.nb-sticky button')
    .forEach(function(b){
      if(/pedido|caderno|ver/i.test(b.textContent||'')
        &&!/fechar/i.test(b.textContent||''))
        b.textContent='Fechar no Seu Pedido →';
    });
}
function varre(){
  try{contatoObvio();listaContato();barraContrato()}catch(e){}
}
varre();setInterval(varre,900);
if(window.MutationObserver){
  var ag=false;
  new MutationObserver(function(){
    if(ag)return;ag=true;
    setTimeout(function(){ag=false;varre()},150);
  }).observe(document.body,{childList:true,subtree:true});
}
window.__vcV137={listaContato:listaContato,contatoObvio:contatoObvio};
})();
