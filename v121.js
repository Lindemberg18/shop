/* v121 — clique garantido nos 3 botões da rota (gerente
   25/12 17:08). Delegação em captura no documento: funciona
   mesmo com ID duplicado no cartão (linha inserida + ações
   originais) e mesmo se a ligação antiga se perdeu ao
   reabrir a conversa. Voltar fecha a rota e mostra a
   conversa; Trocar fecha e abre o mapa de profissionais;
   Compartilhar usa a função original da conversa (link GPS
   + parar) e traz o retorno para a vista. Idempotente.
   Sem preço/Pix/regra. */
(function(){
'use strict';
function overlay(){return document.getElementById('vc-mapa-uber')}
function fechaRota(){
  var ov=overlay();
  if(ov)ov.classList.remove('aberto','rota-interna');
  return ov;
}
function mostraConversa(){
  var chat=document.getElementById('vc-chat');
  if(chat){chat.style.display='flex'}
  var msgs=document.getElementById('vc-msgs');
  if(msgs&&msgs.scrollIntoView){
    try{msgs.scrollIntoView({block:'end'})}catch(e){}
  }
}
function trocar(){
  fechaRota();
  var ctx=window.__vcConversaAtual||null;
  try{
    if(typeof window.vcAbrirMapaTrocaProfissional==='function'){
      window.vcAbrirMapaTrocaProfissional(ctx,null);return;
    }
  }catch(e){}
  try{
    if(typeof window.abrirMapaFiliais==='function'){
      window.abrirMapaFiliais(
        (ctx&&ctx.categoria)||'Pedreiro',
        (ctx&&ctx.cidade)||'Teresina',
        (ctx&&ctx.bairro)||'',null,
        {contextoConversa:ctx,
         filtroCategoria:(ctx&&ctx.categoria)||'Pedreiro'});
      return;
    }
  }catch(e){}
  mostraConversa();
}
function retornoShare(btn){
  /* depois da função original rodar, o link/aviso aparece
     dentro da vista do cartão (antes ficava fora da tela) */
  setTimeout(function(){
    var box=document.getElementById('vc-mu-link');
    var msg=document.getElementById('vc-mu-msg');
    var alvo=(box&&box.textContent.trim())?box:msg;
    if(alvo&&alvo.scrollIntoView){
      try{alvo.scrollIntoView({block:'nearest'})}catch(e){}
    }
    if(btn&&!btn.onclick&&msg&&!msg.textContent.trim()){
      msg.textContent='Toque de novo para compartilhar a rota.';
    }
  },350);
}
document.addEventListener('click',function(ev){
  var b=ev.target&&ev.target.closest?
    ev.target.closest('#vc-mu-voltar-conversa,'+
      '#vc-mu-trocar-profissional,#vc-mu-rota-share'):null;
  if(!b)return;
  var ov=overlay();
  if(!ov||!ov.contains(b))return;
  if(b.id==='vc-mu-voltar-conversa'){
    ev.preventDefault();ev.stopPropagation();
    fechaRota();mostraConversa();
  }else if(b.id==='vc-mu-trocar-profissional'){
    ev.preventDefault();ev.stopPropagation();
    trocar();
  }else if(b.id==='vc-mu-rota-share'){
    /* não bloqueia: a função original gera/para o link;
       aqui só garante o retorno visível */
    retornoShare(b);
  }
},true);
window.__vcV121={fechaRota:fechaRota,trocar:trocar};
})();
