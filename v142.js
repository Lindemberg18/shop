/* v142 telas 15-20 agrupado. Reforço sobre fluxo real existente;
   nenhum preço novo, nenhum dado de exemplo, nenhum envio falso. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v142');
function $(id){return document.getElementById(id)}
function visivel(el){if(!el)return false;var s=getComputedStyle(el);
 return s.display!=='none'&&s.visibility!=='hidden'&&el.getClientRects().length>0}
function box(classe,html){var b=document.createElement('section');
 b.className='v142-box '+classe;b.innerHTML=html;return b}
function acoes(b,lista){var d=document.createElement('div');d.className='v142-acoes';
 lista.forEach(function(it){var btn=document.createElement('button');btn.type='button';
  btn.textContent=it[0];if(it[2])btn.className='dourado';btn.onclick=it[1];d.appendChild(btn)});
 b.appendChild(d);return d}

/* 15 Serviços/Calculadora */
function calculadora(){
 var calc=$('calculadora');if(!calc)return;
 var audio=calc.querySelector(':scope>.calc-audio');
 if(audio&&calc.firstChild!==audio)calc.insertBefore(audio,calc.firstChild);
 var busca=$('calcSearch');
 if(busca)busca.placeholder='Buscar serviço ou sinônimo, sem acento — ex.: privada, goteira, tomada';
 var chips=$('calcChips');
 if(chips&&!document.querySelector('.v142-chips-rotulo')){
  var r=document.createElement('p');r.className='v142-chips-rotulo';
  r.textContent='Categorias na sequência da obra — deslize e toque:';
  chips.parentNode.insertBefore(r,chips);
 }
 var rotulos={};document.querySelectorAll('#calcChips .calc-chip').forEach(function(c){
  rotulos[c.getAttribute('data-filter')]=(c.textContent||'').replace(/\s*\(\d+\)\s*$/,'').trim()});
 document.querySelectorAll('#calcCards .svc').forEach(function(card){
  if(card.__v142)return;card.__v142=true;
  var topo=card.querySelector('.svc-top,h4');var cat=card.getAttribute('data-cat')||'';
  if(topo&&rotulos[cat]&&!card.querySelector('.v142-cat')){
   var s=document.createElement('span');s.className='v142-cat';s.textContent=rotulos[cat];
   var m=document.createElement('span');m.className='v142-cat v142-mao';m.textContent='Mão de obra';
   topo.appendChild(document.createElement('br'));topo.appendChild(s);topo.appendChild(m);
  }
  var titulo=card.querySelector('h4');
  if(titulo){titulo.style.cursor='pointer';titulo.title='Toque para ver o detalhe';
   titulo.addEventListener('click',function(){
    var d=card.querySelector('[data-detail]');if(d)d.click()});}
 });
 var badge=$('nbCartBadge'),rot=$('stickyLabel');
 if(badge&&rot){var n=parseInt(badge.textContent,10)||0;
  rot.textContent='Seu Pedido'+(n?' · '+n+(n===1?' item':' itens'):'');}
}

/* 16 Casa completa / financiamento: modelos separados */
function casa(){
 var alvos=[];
 var cc=$('casa-completa');if(cc&&visivel(cc))alvos.push(cc);
 var fin=$('vc-fin');if(fin&&visivel(fin))alvos.push(fin.querySelector('.vc-fin-caixa')||fin);
 alvos.forEach(function(alvo){
  if(!alvo||alvo.querySelector('.v142-casa'))return;
  var b=box('v142-casa','<h3>Modelos separados, sem misturar</h3>'
   +'<div class="v142-modelos">'
   +'<div class="v142-modelo"><b>Casa Modelo 70 m²</b><p>Mão de obra do pacote <b>R$ 46.000,00</b> (serviço por serviço R$ 56.000,00). <b>Material por conta do cliente.</b> Prazo e condições no orçamento conferido.</p></div>'
   +'<div class="v142-modelo"><b>Casa Completa 80 m²</b><p><b>Material + mão de obra</b>, estimativa <b>R$ 150.370,40</b> em Teresina/PI (materiais R$ 90.187,20 + mão de obra R$ 60.183,20). Estimativa, valor final após projeto e conferência.</p></div>'
   +'<div class="v142-modelo"><b>Casa expansível</b><p>Sem preço de casa entregue prometido. O cliente compra direto do fornecedor; a Viana acompanha e instala. Nada fechado sem proposta conferida.</p></div>'
   +'</div>'
   +'<p><b>Não inclui</b>, salvo escrito no orçamento: terreno, taxas e impostos, móveis, muro e piscina.</p>'
   +'<p><b>Checklist do financiamento:</b> terreno e matrícula, projeto aprovado na prefeitura, ART/RRT, orçamento SINAPI, cronograma/PCI, alvará, CNO, medições, retenção, habite-se e averbação.</p>'
   +'<p>O cliente paga 100% do que contratar. A Viana é intermediadora/instaladora e <b>não financia</b>: quem aprova crédito e sistema construtivo é o banco, antes de começar. Simulação é só estimativa, com taxa e condição reais do banco — nenhum valor ou parcela de imagem vale como proposta.</p>');
  alvo.insertBefore(b,alvo.firstChild);
  acoes(b,[['🗓️ Pedir visita',function(){location.href='/agendamento'},true],
   ['💬 Falar com o escritório no site',function(){location.hash='#chat'}]]);
 });
}

/* 17 Orçamento/contrato: conferir antes de assinar */
function contrato(){
 var btn=$('vc-contrato');if(!btn||!visivel(btn))return;
 var pai=btn.parentNode;if(!pai||pai.querySelector('.v142-contrato'))return;
 var b=box('v142-contrato','<h3>Confira antes de assinar</h3><ul>'
  +'<li>Código real do pedido, itens, quantidade, valor de cada item e total.</li>'
  +'<li>O que inclui e o que não inclui, prazo e cronograma.</li>'
  +'<li>Pagamento por etapas: a soma das etapas tem que fechar o total; parcelamento só quando estiver escrito.</li>'
  +'<li>Seus dados uma vez só, conferidos — documento nunca em branco.</li>'
  +'<li>Empresa: Viana Construção, CNPJ 40.232.119/0001-04, Rua Francisco Sampaio, 2447, Real Copagri, Teresina/PI.</li>'
  +'<li>Leia o contrato completo antes de assinar. Assinatura digital ou imprimir e assinar no local.</li>'
  +'<li>Baixar em PDF com o mesmo valor, prazo e dados da tela. Mudou algo? Nova versão, com nova aprovação.</li></ul>');
 pai.insertBefore(b,btn);
}

/* 18 Avaliar concluído: só pedido concluído de verdade */
function avaliar(){
 document.querySelectorAll('[class*="conversa"],[class*="pedido-card"],[data-pedido]')
 .forEach(function(card){
  var txt=card.textContent||'';
  if(card.__v142av||!visivel(card)||!/conclu[ií]do|finalizado/i.test(txt))return;
  if(/avalia[cç][aã]o enviada|você avaliou/i.test(txt))return;
  card.__v142av=true;
  var codigo=(/#[A-Z0-9-]{4,}/.exec(txt)||[])[0]||'';
  var b=box('v142-avaliar','<h3>★ Avaliar serviço concluído'+(codigo?' '+codigo:'')+'</h3>'
   +'<p>Uma avaliação por pedido. Estrelas obrigatórias; comentário e foto são opcionais. Média e contagem reais aparecem no perfil do profissional.</p>'
   +'<div class="v142-estrelas" role="radiogroup" aria-label="Nota de 1 a 5 estrelas">'
   +[1,2,3,4,5].map(function(n){return '<button type="button" data-nota="'+n+'" aria-label="'+n+' estrela'+(n>1?'s':'')+'">★</button>'}).join('')
   +'</div><p class="v142-nota-txt">Toque nas estrelas para dar a nota.</p>'
   +'<textarea rows="3" placeholder="Comentário (opcional): o que foi bem, o que pode melhorar"></textarea>'
   +'<label style="display:block;font-size:14.5px"><input type="checkbox" class="v142-consent"> Autorizo publicar minha avaliação no perfil do profissional.</label>'
   +'<p class="v142-aviso"></p>');
  card.appendChild(b);
  var nota=0;
  b.querySelectorAll('[data-nota]').forEach(function(s){
   s.onclick=function(){nota=parseInt(s.getAttribute('data-nota'),10);
    b.querySelectorAll('[data-nota]').forEach(function(x){
     x.classList.toggle('ativa',parseInt(x.getAttribute('data-nota'),10)<=nota)});
    b.querySelector('.v142-nota-txt').textContent='Nota: '+nota+' de 5.'
     +(nota<=2?' Nota baixa: fale também com o escritório para resolver — sua avaliação não é escondida.':'');};
  });
  acoes(b,[['Enviar avaliação',function(){
    var aviso=b.querySelector('.v142-aviso');
    if(!nota){aviso.textContent='Dê a nota nas estrelas primeiro.';return}
    if(!b.querySelector('.v142-consent').checked){
     aviso.textContent='Marque a autorização para publicar, ou fale com o escritório.';return}
    try{localStorage.setItem('vc-v142-avaliacao'+codigo,JSON.stringify({
     nota:nota,comentario:b.querySelector('textarea').value,
     quando:new Date().toISOString()}))}catch(e){}
    aviso.textContent='Avaliação registrada neste aparelho. Para valer no perfil, confirme o envio na conversa do pedido com o escritório.';
   },true],
   ['💬 Falar com o escritório',function(){location.hash='#chat'}],
   ['Avaliar depois',function(){
    try{if(!localStorage.getItem('vc-v142-avaliar-depois'+codigo))
     localStorage.setItem('vc-v142-avaliar-depois'+codigo,'1')}catch(e){}
    b.style.display='none'}]]);
 });
}

/* 19 Notificações: só evento real */
function notificacoes(){
 var titulo=Array.prototype.filter.call(document.querySelectorAll('h1,h2,h3'),
  function(h){return /^notifica[cç][oõ]es$/i.test((h.textContent||'').trim())&&visivel(h)})[0];
 if(!titulo||document.querySelector('.v142-notificacoes'))return;
 var perm=('Notification' in window)?Notification.permission:'sem suporte';
 var b=box('v142-notificacoes','<h3>Avisos</h3>'
  +'<p>Só evento real: pagamento confirmado, profissional a caminho, mensagem nova, avaliação pendente e orçamento salvo. Sem propaganda insistente.</p>'
  +'<p class="v142-perm">Permissão do navegador neste aparelho: <b>'
  +(perm==='granted'?'permitida':perm==='denied'?'negada — libere nas configurações do navegador':perm==='default'?'ainda não pedida':'sem suporte')+'</b>.</p>'
  +'<p>Toque num aviso para abrir a tela exata: acompanhamento, mapa, conversa, avaliação ou pedido. Hoje e ontem, com hora; não lida fica destacada.</p>');
 titulo.parentNode.insertBefore(b,titulo.nextSibling);
 acoes(b,[['Marcar todas como lidas',function(){
    document.querySelectorAll('[class*="notifica"]').forEach(function(n){
     n.classList.remove('nao-lida','unread')});
    try{localStorage.setItem('vc-v142-notif-lidas',new Date().toISOString())}catch(e){}
    b.querySelector('.v142-perm').textContent='✓ Todas marcadas como lidas neste aparelho.';
   },true],
  ['Configurar avisos',function(){
    if(!('Notification' in window))return;
    Notification.requestPermission().then(function(p){
     b.querySelector('.v142-perm').innerHTML='Permissão do navegador neste aparelho: <b>'
      +(p==='granted'?'permitida':'negada — libere nas configurações do navegador')+'</b>.'});
   }]]);
}

/* 20 Painel escritório: só admin, contadores reais da tela */
function escritorio(){
 var painel=$('painel-admin');
 var adminTxt=/painel mestre|administra[cç][aã]o do site|painel do escrit[oó]rio/i;
 var raiz=(painel&&visivel(painel))?painel:null;
 if(!raiz){
  var chat=$('vc-chat');
  if(chat&&visivel(chat)&&adminTxt.test(chat.textContent||'')&&
     chat.querySelector('.vc-admin-stat,[data-apr]'))raiz=chat;
 }
 if(!raiz||raiz.querySelector('.v142-escritorio'))return;
 var txt=raiz.textContent||'';
 var atrasada=/atrasad|atraso/i.test(txt);
 var b=box('v142-escritorio'+(atrasada?' v142-alerta':''),
  '<h3>Escritório — fila do dia</h3>'
  +'<p>Contadores reais nos cartões acima: Pix aguardando conferência, cadastros para aprovar, visitas de hoje e profissionais online.</p>'
  +'<ul><li><b>Pix:</b> conferir comprovante, valor, código, cliente e profissional. Confirmar só depois da conferência no banco, registrando quem confirmou e quando. “Já paguei” do cliente não confirma sozinho.</li>'
  +'<li><b>Cadastro:</b> Ver antes de Aprovar, só após triagem. Aprovado sem GPS fica no ponto do bairro/cidade.</li>'
  +(atrasada?'<li><b>⚠ Visita atrasada na tela:</b> conferir agora e avisar o cliente.</li>'
            :'<li>Visita atrasada aparece aqui como alerta quando houver.</li>')
  +'<li>A própria conta administradora não se suspende por aqui.</li></ul>');
 raiz.insertBefore(b,raiz.firstChild);
 acoes(b,[['Pedidos',function(){location.hash='#chat'},true],
  ['Conversas (cópia admin)',function(){location.hash='#chat'}],
  ['Profissionais',function(){location.href='/profissionais_disponiveis'}],
  ['Mapa',function(){location.href='/profissionais_disponiveis'}],
  ['Orçamentos',function(){location.hash='#caderno'}]]);
 /* não suspender a própria conta admin por engano */
 raiz.querySelectorAll('button').forEach(function(btn){
  if(btn.__v142susp||!/^suspender$/i.test((btn.textContent||'').trim()))return;
  btn.__v142susp=true;
  btn.addEventListener('click',function(e){
   var perto=(btn.closest('div,li,article')||{}).textContent||'';
   if(/administra|mestre de obras|escrit[oó]rio/i.test(perto)){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    alert('A própria conta administradora não se suspende por aqui.');}
  },true);
 });
}

function varre(){try{calculadora();casa();contrato();avaliar();notificacoes();escritorio()}catch(e){}}
varre();setInterval(varre,1000);
window.__vcV142={calculadora:calculadora,casa:casa,contrato:contrato,
 avaliar:avaliar,notificacoes:notificacoes,escritorio:escritorio};
})();
/* 21 Obras/vídeos vitrine */
(function(){
'use strict';
function visivel(el){if(!el)return false;var s=getComputedStyle(el);
 return s.display!=='none'&&s.visibility!=='hidden'&&el.getClientRects().length>0}
function obras(){
 var yt=document.getElementById('youtube');
 if(yt&&visivel(yt)&&!document.querySelector('.v142-obras')){
  var b=document.createElement('section');b.className='v142-box v142-obras';
  b.innerHTML='<h3>Obras e vídeos</h3>'
   +'<p>Só obra real da Viana entra como obra nossa, com foto/vídeo próprio. Imagem de modelo é <b>ilustrativa</b> e rotulada, sem passar como obra entregue.</p>'
   +'<p>Bairro só com permissão do cliente, sem endereço exato. Antes/depois só da mesma obra.</p>'
   +'<div class="v142-acoes">'
   +['Casas','Muros','Lajes','Reformas','Antes e depois'].map(function(f){
     return '<button type="button" data-v142-filtro="'+f+'">'+f+'</button>'}).join('')
   +'</div><p class="v142-obras-nota"></p>';
  yt.parentNode.insertBefore(b,yt.nextSibling);
  var d=document.createElement('div');d.className='v142-acoes';
  [['▶ Vídeos no YouTube da Viana',function(){window.open('https://www.youtube.com/@viana_construcao','_blank','noopener')},1],
   ['Quero um serviço parecido',function(){location.hash='#calculadora'},0],
   ['🗓️ Pedir visita',function(){location.href='/agendamento'},0]
  ].forEach(function(it){var btn=document.createElement('button');btn.type='button';
   btn.textContent=it[0];if(it[2])btn.className='dourado';btn.onclick=it[1];d.appendChild(btn)});
  b.appendChild(d);
  b.querySelectorAll('[data-v142-filtro]').forEach(function(f){
   f.onclick=function(){
    var termo=f.getAttribute('data-v142-filtro');
    b.querySelector('.v142-obras-nota').textContent=
     'Filtro: '+termo+'. Veja os vídeos reais no canal e o serviço parecido na calculadora.';
    var busca=document.getElementById('calcSearch');
    if(busca&&termo!=='Antes e depois'){
     busca.value=termo.replace(/s$/,'').toLowerCase();
     busca.dispatchEvent(new Event('input',{bubbles:true}));}
   };});
 }
 var fig=document.querySelector('#vc-calc-pacote-casa70 figcaption');
 if(fig&&!/ilustrativa/i.test(fig.textContent||''))
  fig.innerHTML+=' <small>(imagem ilustrativa do modelo)</small>';
 document.querySelectorAll('video').forEach(function(v){
  if(v.__v142)return;v.__v142=true;v.setAttribute('controls','');
  v.addEventListener('click',function(){if(v.paused)v.play();else v.pause()});
 });
}
obras();setInterval(function(){try{obras()}catch(e){}},1200);
})();
