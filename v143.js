/* v143 tela 22 ajuda/falar com o escritório.
   Sem regra inventada: cancelamento sem custo e horário de
   atendimento NÃO são publicados sem decisão do gerente. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v143');
function visivel(el){if(!el)return false;var s=getComputedStyle(el);
 return s.display!=='none'&&s.visibility!=='hidden'&&el.getClientRects().length>0}
function norm(t){return String(t||'').toLowerCase().normalize('NFD')
 .replace(/[\u0300-\u036f]/g,'')}
var TOPICOS=[
 ['💠 Pix do meu pedido','pix pagamento ja paguei comprovante',function(){location.hash='#chat'}],
 ['📋 Meu pedido','pedido codigo status acompanhamento',function(){location.hash='#chat'}],
 ['🗓️ Reagendar visita','reagendar remarcar trocar dia hora',function(){location.href='/agendamento'}],
 ['✕ Cancelar','cancelar desistir',function(){location.hash='#chat'}],
 ['⏰ Profissional atrasado','atrasado atraso nao chegou espera',function(){location.href='/profissionais_disponiveis'}],
 ['💬 Conversa / mapa','conversa mapa profissional rota',function(){location.href='/profissionais_disponiveis'}],
 ['🧾 Orçamento / contrato em PDF','orcamento contrato pdf baixar assinar',function(){location.hash='#caderno'}]
];
function ajuda(){
 var alvo=document.getElementById('atendimento');
 if(!alvo||!visivel(alvo)||alvo.querySelector('.v143-ajuda'))return;
 var b=document.createElement('section');b.className='v143-box v143-ajuda';
 b.innerHTML='<h3>Ajuda — falar com o escritório</h3>'
  +'<input class="v143-busca" type="search" placeholder="Buscar ajuda — ex.: Pix, reagendar, atrasado" aria-label="Buscar ajuda">'
  +'<div class="v143-topicos"></div>'
  +'<p class="v143-vazio" hidden>Nenhum tópico com essa palavra. Fale com o escritório na conversa do site.</p>'
  +'<div class="v143-faq">'
  +'<details><summary>Como pago a visita?</summary><p>Pix da empresa, CNPJ 40.232.119/0001-04, pelo valor exato da tela. Depois de pagar, toque em “Já paguei”: o escritório confere no banco e confirma. O profissional sai após essa confirmação.</p></details>'
  +'<details><summary>Preciso reagendar ou cancelar. Como faço?</summary><p>Abra a conversa do seu pedido no site e peça ao escritório, já com o código do pedido. A condição de cancelamento/reagendamento é confirmada pelo escritório no seu caso.</p></details>'
  +'<details><summary>O profissional está atrasado.</summary><p>Veja a rota ao vivo no mapa e fale na conversa do pedido. Se não resolver, o escritório acompanha pela cópia da conversa.</p></details>'
  +'<details><summary>Onde baixo orçamento/contrato?</summary><p>No Seu Pedido e na conversa do pedido, em PDF com o mesmo valor, prazo e dados da tela. Mudou algo, nova versão com nova aprovação.</p></details>'
  +'</div>'
  +'<p>A conversa com o escritório é aqui no site, registrada no seu pedido (Administração do site).</p>';
 alvo.appendChild(b);
 var grade=b.querySelector('.v143-topicos');
 TOPICOS.forEach(function(t){
  var btn=document.createElement('button');btn.type='button';btn.textContent=t[0];
  btn.setAttribute('data-busca',norm(t[0]+' '+t[1]));
  btn.onclick=function(){
   try{sessionStorage.setItem('vc-v143-ajuda-topico',t[0])}catch(e){}
   t[2]()};
  grade.appendChild(btn);
 });
 var falar=document.createElement('button');falar.type='button';falar.className='dourado';
 falar.textContent='💬 Falar com o escritório no site';
 falar.onclick=function(){location.hash='#chat'};
 grade.appendChild(falar);
 b.querySelector('.v143-busca').addEventListener('input',function(){
  var q=norm(this.value.trim());var vis=0;
  grade.querySelectorAll('[data-busca]').forEach(function(btn){
   var ok=!q||btn.getAttribute('data-busca').indexOf(q)>=0;
   btn.style.display=ok?'':'none';if(ok)vis++});
  b.querySelector('.v143-vazio').hidden=vis>0;
 });
}
ajuda();setInterval(function(){try{ajuda()}catch(e){}},1000);
window.__vcV143={ajuda:ajuda};
})();
