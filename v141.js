/* v141 telas 13 cadastro profissional 3 passos + 14 painel.
   Fluxo real existente; reforço visual/estado, nada inventado. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v141');
function visivel(el){if(!el)return false;var s=getComputedStyle(el);
 return s.display!=='none'&&s.visibility!=='hidden'&&el.getClientRects().length>0}
function cadastro(){
 if(location.pathname.replace(/\/+$/,'')!=='/cadastro_de_profissionais')return;
 var corpo=document.querySelector('.vc-cpl-corpo,.vc-cp-corpo,main');
 if(!corpo||document.querySelector('.v141-passos'))return;
 var passos=document.createElement('div');passos.className='v141-passos';
 passos.innerHTML='<span class="ativo">1 · Dados</span><span>2 · Serviços</span><span>3 · Revisão</span>';
 corpo.insertBefore(passos,corpo.firstChild);
 var box=document.createElement('section');box.className='v141-box';
 box.innerHTML='<p><b>Dados:</b> nome, WhatsApp com máscara, profissão (busca sem acento), cidade/bairro com sugestão sem acento sem sobrepor, foto do rosto.</p>'
 +'<p><b>Serviços:</b> escolha pelo menos um serviço, experiência, transporte com R$/km e disponibilidade.</p>'
 +'<p><b>Revisão:</b> confira, aceite os termos e envie. O escritório aprova antes de aparecer no mapa. Sem GPS, seu ponto fica no bairro/cidade do cadastro; contato só disponível com GPS ligado.</p>'
 +'<p>Rascunho guardado neste aparelho; erro aparece junto do campo.</p>';
 passos.after(box);
}
function painel(){
 /* menu profissional 4 itens quando o painel estiver na tela */
 document.querySelectorAll('.bottom,.vc-pro-menu,[class*="menu-pro"]').forEach(function(menu){
  var txt=(menu.textContent||'').toLowerCase();
  if(/conversas/.test(txt)&&/pedidos/.test(txt))menu.classList.add('v141-menu-pro');
 });
 /* Disponível só no perfil: reforço de estado sem inventar */
 document.querySelectorAll('button').forEach(function(b){
  if(b.__v141disp||!/disponível agora|ficar disponível|ficar indisponível/i.test(b.textContent||''))return;
  b.__v141disp=true;b.setAttribute('aria-pressed',
   /indisponível|desligar/i.test(b.textContent||'')?'true':'false');
 });
}
function varre(){try{cadastro();painel()}catch(e){}}
varre();setInterval(varre,1000);
window.__vcV141={cadastro:cadastro,painel:painel};
})();
