/* v93 — correção do botão "Conversar no chat" do painel admin (25/12/2026),
   sobre a v92 publicada. Causa do defeito: a v92 procurava window.me,
   window.isAdmin, window.abrirConversa e window.vcEnviarMensagem, mas
   me/isAdmin/abrirConversa/vcEnviarMensagem vivem dentro do fechamento
   (IIFE) do chat no index.html e nunca foram expostos em window — só
   window.db era. Resultado: mesmo com o mestre logado, o botão dizia
   "Entre como administrador...".
   Correção: a ponte window.vcAdminConversarProfissional(uid) é definida
   DENTRO do fechamento (index.html), onde me/isAdmin/db/abrirConversa/
   vcEnviarMensagem existem; ela só age se me && isAdmin() e não expõe
   e-mail nem contato. Este arquivo só intercepta o toque no botão da
   v92 (captura, antes do manipulador antigo) e chama a ponte. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v93');
document.addEventListener('click',function(e){
  var btn=e.target&&e.target.closest?e.target.closest('.vc-pro-chat,[data-chat-pro]'):null;
  if(!btn)return;
  e.preventDefault();
  e.stopPropagation();
  if(e.stopImmediatePropagation)e.stopImmediatePropagation();
  var uid=btn.getAttribute('data-chat-pro');
  if(typeof window.vcAdminConversarProfissional!=='function'){
    alert('Chat ainda carregando. Toque de novo em instantes.');
    return;
  }
  if(btn.disabled)return;
  var rotulo=btn.textContent;
  btn.disabled=true;
  btn.textContent='Abrindo conversa…';
  Promise.resolve(window.vcAdminConversarProfissional(uid)).then(function(r){
    btn.disabled=false;
    btn.textContent=rotulo;
    if(r&&r.ok)return;
    if(r&&r.motivo==='nao-admin'){
      alert('Entre como administrador para conversar com o profissional.');
    }else{
      alert('Não consegui abrir a conversa agora. Confira a internet e toque de novo.');
    }
  }).catch(function(){
    btn.disabled=false;
    btn.textContent='💬 Conversar no chat';
    alert('Não consegui abrir a conversa agora. Confira a internet e toque de novo.');
  });
},true);
})();
