/* v104: apos Pix visita (Ja paguei/conferencia/confirmado) instalar app + notificacoes rota */
(function(){'use strict';
var promptInstalar=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();promptInstalar=e;var b=document.getElementById('vc104-instalar');if(b)b.style.display='block'});
window.addEventListener('appinstalled',function(){promptInstalar=null;try{localStorage.setItem('vc-app-instalado','1')}catch(e){}var c=document.getElementById('vc104-cartao');if(c)c.remove()});
function instalado(){try{return localStorage.getItem('vc-app-instalado')==='1'||window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true}catch(e){return false}}
function iphone(){return /iphone|ipad|ipod/i.test(navigator.userAgent||'')}
function mostrar(){
 if(document.getElementById('vc104-cartao'))return;
 try{localStorage.setItem('vc-instalar-apos-pix','1')}catch(e){}
 var c=document.createElement('section');c.id='vc104-cartao';c.setAttribute('role','dialog');c.setAttribute('aria-label','Instalar aplicativo Viana Construção');
 c.innerHTML='<button type="button" id="vc104-fechar" aria-label="Fechar">✕</button>'
 +'<h3>📲 Instale o aplicativo da Viana</h3>'
 +'<p>Pagamento da visita registrado. Instale na tela inicial e ative as notificações para ser avisado do <b>caminho do profissional até sua casa</b>, mesmo saindo desta página.</p>'
 +'<p class="vc104-nota">A notificação só chega com sua permissão e este aparelho inscrito. Sem isso, acompanhe a rota aqui no site, na conversa.</p>'
 +(instalado()?'<p class="vc104-ok">✓ Aplicativo já instalado neste aparelho.</p>'
   :iphone()?'<p class="vc104-passos"><b>iPhone:</b> toque em <b>Compartilhar</b> no Safari → <b>Adicionar à Tela de Início</b> → abra o aplicativo e ative as notificações.</p>'
   :'<button type="button" id="vc104-instalar" style="display:'+(promptInstalar?'block':'none')+'">📲 Instalar aplicativo</button>'
    +'<p class="vc104-passos"><b>Android:</b> se o botão não aparecer, toque nos <b>três pontos do Chrome</b> → <b>Instalar aplicativo</b> / <b>Adicionar à tela inicial</b>.</p>')
 +'<button type="button" id="vc104-notif">🔔 Ativar notificações da rota</button>'
 +'<p id="vc104-msg" role="status"></p>';
 document.body.appendChild(c);
 c.querySelector('#vc104-fechar').onclick=function(){c.remove()};
 var bi=c.querySelector('#vc104-instalar');
 if(bi)bi.onclick=function(){if(!promptInstalar)return;promptInstalar.prompt();promptInstalar.userChoice.then(function(r){if(r&&r.outcome==='accepted'){try{localStorage.setItem('vc-app-instalado','1')}catch(e){}}promptInstalar=null;bi.style.display='none'}).catch(function(){})};
 var bn=c.querySelector('#vc104-notif'),msg=c.querySelector('#vc104-msg');
 if('Notification' in window&&Notification.permission==='granted')msg.textContent='✓ Notificações permitidas neste aparelho. Confira se ele está inscrito no Perfil.';
 bn.onclick=function(){
  if(typeof window.vcAtivarNotificacoes==='function'){window.vcAtivarNotificacoes(bn);return}
  if(!('Notification' in window)){msg.textContent='Este navegador não libera notificação. Instale o aplicativo e tente de novo.';return}
  Notification.requestPermission().then(function(p){
   msg.textContent=p==='granted'?'✓ Permissão dada. Abra o Perfil e toque em Ativar notificações para inscrever este aparelho.':'Notificação não permitida. Você pode acompanhar a rota aqui no site.';
  }).catch(function(){msg.textContent='Não consegui pedir a permissão agora. Acompanhe a rota aqui no site.'});
 };
}
function gatilhoTexto(t){return /visita (já )?paga|pagamento (da visita )?(confirmado|registrado)|saída liberada|comprovante de pagamento pix/i.test(t||'')}
function varrer(){
 try{if(localStorage.getItem('vc-instalar-apos-pix')==='1'&&!instalado()){/* volta a pagina: mostra de novo uma vez por abertura */ if(!window.__vc104Mostrou){window.__vc104Mostrou=1;mostrar()} return}}catch(e){}
 var txt=document.body?document.body.textContent:'';
 if(gatilhoTexto(txt)&&/visita/i.test(txt))mostrar();
}
document.addEventListener('click',function(e){
 var b=e.target&&e.target.closest?e.target.closest('button'):null;
 if(b&&/já paguei/i.test(b.textContent||''))setTimeout(mostrar,600);
},true);
function liga(){varrer();new MutationObserver(function(){varrer()}).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vc104MostrarInstalar=mostrar;
})();
