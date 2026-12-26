/* v144 telas 23 termos/privacidade, 24 entrar cliente, 25 instalar/offline.
   Cancelamento/reembolso: só regra do gerente, nada inventado.
   Código WhatsApp: só com provedor/custo aprovados pelo gerente. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v144');
function visivel(el){if(!el)return false;var s=getComputedStyle(el);
 return s.display!=='none'&&s.visibility!=='hidden'&&el.getClientRects().length>0}
var TERMOS='<h3>Termos e privacidade — português claro</h3>'
 +'<p><b>Versão de 26/12/2026.</b> Viana Construção, CNPJ 40.232.119/0001-04, Teresina/PI: construção, reforma e profissionais pelo site.</p><ul>'
 +'<li><b>Visita técnica:</b> base <b>R$ 3,00/km</b> conforme o transporte (a pé R$ 2,70, bicicleta R$ 3,00, moto R$ 3,30, carro R$ 3,60 por km). Urgente hoje +30%, emergência agora +50% sobre a taxa.</li>'
 +'<li><b>Pix:</b> pago para a empresa e <b>conferido pelo escritório no banco</b> antes de liberar. “Já paguei” não confirma sozinho; o profissional sai após a confirmação do escritório.</li>'
 +'<li><b>Seus dados:</b> nome e contato servem para orçamento, visita e contrato. Endereço exato só aparece para o profissional após aceite e pagamento.</li>'
 +'<li><b>Localização:</b> só com seu consentimento. GPS do profissional é usado só na visita/rota; sem GPS, ele aparece no ponto do bairro/cidade do cadastro, sem liberar contato.</li>'
 +'<li><b>Conversa:</b> a conversa do pedido tem cópia para a Administração do site, para acompanhar e resolver problema.</li>'
 +'<li><b>Cancelamento e reembolso:</b> vale a regra confirmada pelo escritório no seu caso. Peça na conversa do pedido antes de cancelar.</li>'
 +'<li><b>Preços:</b> mão de obra pelos preços aprovados da calculadora; material por conta do cliente, salvo escrito contrário no orçamento.</li></ul>';
function termosBox(){
 var b=document.createElement('section');b.className='v144-box v144-termos';
 b.innerHTML=TERMOS;return b;
}
/* 23: termos no rodapé/atendimento + link nos aceites */
function termos(){
 var alvo=document.getElementById('atendimento');
 if(alvo&&visivel(alvo)&&!alvo.querySelector('.v144-termos'))alvo.appendChild(termosBox());
 document.querySelectorAll('a,button').forEach(function(el){
  if(el.__v144t||!/termos|privacidade/i.test(el.textContent||''))return;
  el.__v144t=true;
  el.addEventListener('click',function(){
   setTimeout(function(){
    var aberto=document.querySelector('.v144-termos-modal');
    if(aberto)return;
    var m=document.createElement('div');m.className='v144-termos-modal';
    m.style.cssText='position:fixed;inset:0;z-index:2147482500;background:rgba(6,24,48,.62);overflow-y:auto;padding:14px;box-sizing:border-box';
    var caixa=termosBox();caixa.style.maxWidth='680px';caixa.style.margin='20px auto';
    var fechar=document.createElement('button');fechar.type='button';fechar.textContent='Fechar';
    fechar.style.cssText='width:100%;min-height:52px;border:0;border-radius:14px;background:#ffc107;color:#0a2540;font-weight:900;font-size:16px';
    fechar.onclick=function(){m.remove()};
    caixa.appendChild(fechar);m.appendChild(caixa);document.body.appendChild(m);
   },350);
  });
 });
}
/* 24: entrar/criar cliente simples */
function entrar(){
 var tela=document.getElementById('vc-login-tela')||document.getElementById('vc-login');
 if(!tela||!visivel(tela)||tela.querySelector('.v144-entrar'))return;
 var b=document.createElement('section');b.className='v144-box v144-entrar';
 b.innerHTML='<h3>Entrar só quando precisa</h3>'
  +'<p>Calculadora e mapa são livres, <b>sem conta</b>. Login só para conversar, confirmar e fechar — e você volta para a tela de onde veio, sem tela branca e sem reabrir o site.</p>'
  +'<p>Perfil aqui é de <b>cliente</b>. Cadastro de profissional é no link separado de profissionais.</p>'
  +'<p>Ao entrar, você aceita os <a href="#" class="v144-link-termos">Termos e privacidade</a>.</p>';
 tela.appendChild(b);
 var d=document.createElement('div');d.className='v144-acoes';
 [['Continuar sem conta — calculadora',function(){location.hash='#calculadora'},1],
  ['Continuar sem conta — mapa',function(){location.href='/profissionais_disponiveis'},0]
 ].forEach(function(it){var btn=document.createElement('button');btn.type='button';
  btn.textContent=it[0];if(it[2])btn.className='dourado';btn.onclick=it[1];d.appendChild(btn)});
 b.appendChild(d);
 b.querySelector('.v144-link-termos').addEventListener('click',function(e){
  e.preventDefault();
  var alvo=document.getElementById('atendimento');
  if(alvo){location.hash='#atendimento';setTimeout(function(){
   var t=alvo.querySelector('.v144-termos');if(t)t.scrollIntoView({block:'start'})},400);}
 });
 /* máscara WhatsApp nos campos de telefone visíveis */
 tela.querySelectorAll('input[type="tel"],input[id*="whats" i],input[id*="telefone" i]')
 .forEach(function(inp){
  if(inp.__v144mask)return;inp.__v144mask=true;inp.inputMode='tel';
  inp.placeholder='(86) 99999-9999';
  inp.addEventListener('input',function(){
   var n=inp.value.replace(/\D/g,'').slice(0,11);
   inp.value=n.length>6?'('+n.slice(0,2)+') '+n.slice(2,7)+'-'+n.slice(7)
    :n.length>2?'('+n.slice(0,2)+') '+n.slice(2)
    :n.length?'('+n:'';
  });
 });
}
/* 25: instalar só após pedido/visita paga; offline honesto */
var convite=null;
window.addEventListener('beforeinstallprompt',function(e){
 e.preventDefault();convite=e;talvezInstalar();
});
function pedidoPago(){
 var txt=document.body.textContent||'';
 return /pagamento confirmado|visita confirmada|pedido confirmado/i.test(txt);
}
function talvezInstalar(){
 if(!convite||document.querySelector('.v144-instalar'))return;
 try{if(localStorage.getItem('vc-v144-instalar-nao'))return}catch(e){}
 if(!pedidoPago())return; /* nunca bloquear a entrada */
 var b=document.createElement('div');b.className='v144-instalar';
 b.innerHTML='<b>Instalar o aplicativo da Viana Construção?</b>'
  +'<p style="margin:6px 0">Ícone na tela inicial e aviso da rota no celular. No Chrome Android, toque em Instalar.</p>';
 var sim=document.createElement('button');sim.type='button';sim.className='dourado';
 sim.textContent='Instalar';
 sim.onclick=function(){convite.prompt();convite.userChoice.then(function(){b.remove()})};
 var nao=document.createElement('button');nao.type='button';nao.textContent='Agora não';
 nao.onclick=function(){try{localStorage.setItem('vc-v144-instalar-nao','1')}catch(e){}b.remove()};
 b.appendChild(sim);b.appendChild(nao);document.body.appendChild(b);
}
function offline(){
 var existe=document.querySelector('.v144-offline');
 if(navigator.onLine){if(existe)existe.remove();return}
 if(existe)return;
 var b=document.createElement('div');b.className='v144-offline';
 b.innerHTML='<b>Sem internet agora.</b><p style="margin:6px 0">Seus pedidos e orçamento salvos neste aparelho continuam visíveis. Enviar, pagar e conversar precisam de internet.</p>';
 var btn=document.createElement('button');btn.type='button';btn.textContent='Tentar de novo';
 btn.onclick=function(){if(navigator.onLine){b.remove();location.reload()}
  else btn.textContent='Ainda sem internet — tente de novo'};
 b.appendChild(btn);document.body.appendChild(b);
}
window.addEventListener('offline',offline);
window.addEventListener('online',function(){
 /* voltou: sincroniza pela tela atual, sem duplicar pedido/mensagem */
 offline();
});
function varre(){try{termos();entrar();offline();talvezInstalar()}catch(e){}}
varre();setInterval(varre,1200);
window.__vcV144={termos:termos,entrar:entrar,offline:offline};
})();
