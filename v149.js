/* v149 — supervisão estrita: versão única, navegação determinística,
   busca profissional no mapa, folhas próprias, código inválido sem
   WhatsApp, visita sem valor fixo inventado. Sem preço/Pix/contrato
   novo, nenhum envio, WhatsApp aberto intacto. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v149');
function $(id){return document.getElementById(id)}
function norm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function vis(el){if(!el)return false;var s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&el.getClientRects().length>0}
function selo(){return;/* v156: selo unico, nao disputar */
  var todos=document.querySelectorAll('#vc-selo-versao');
  for(var i=1;i<todos.length;i++)todos[i].remove();
  var s=todos[0];
  if(!s){s=document.createElement('div');s.id='vc-selo-versao';document.body.appendChild(s)}
  if(s.textContent!=='v149')s.textContent='v149';
  s.setAttribute('aria-label','Versão v149');
}
function mostrar(tela){
  try{if(typeof window.__vianaShow==='function')window.__vianaShow(tela)}catch(e){}
  var el=$(tela);if(el)el.scrollIntoView({block:'start'});
  try{history.replaceState(null,'',location.pathname+location.search+'#'+tela)}catch(e){location.hash='#'+tela}
  if(tela==='inicio')window.scrollTo(0,0);
  document.body.classList.toggle('v149-caderno',tela==='caderno');
}
function abrirMapa(cat){
  if(typeof window.vcAbrirMapaSemLogin==='function'){window.vcAbrirMapaSemLogin(cat||'Todas','');return}
  location.href='/profissionais_disponiveis';
}
function abrirPerfil(){
  if(typeof window.vcAbrirPerfil==='function'){window.vcAbrirPerfil()}
  setTimeout(function(){
    var chat=$('vc-chat');
    if(chat&&!vis(chat)){chat.style.display='flex';document.body.classList.add('vc-travado');
      if(typeof window.vcAbrirPerfil==='function')window.vcAbrirPerfil()}
  },350);
}
var PROF={pedreiro:'Pedreiro',eletricista:'Eletricista',encanador:'Encanador',pintor:'Pintor',telhadista:'Telhadista',gesseiro:'Gesseiro',marceneiro:'Marceneiro',climatizador:'Climatizador',servente:'Servente',ajudante:'Ajudante'};
function buscar(termo){
  termo=String(termo||'').trim();var q=norm(termo);
  if(PROF[q]){abrirMapa(PROF[q]);return}
  mostrar('calculadora');
  setTimeout(function(){
    var todos=document.querySelector('#calcChips .calc-chip[data-filter="all"]');
    if(todos&&!todos.classList.contains('active'))todos.click();
    var inp=$('calcSearch');
    if(inp){inp.value=termo;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}))}
    var calc=$('calculadora');if(calc)calc.scrollIntoView({block:'start'});
  },260);
}
function folha(titulo,corpo,acoes){
  var antiga=document.querySelector('.v149-folha');if(antiga)antiga.remove();
  var m=document.createElement('div');m.className='v149-folha';m.setAttribute('role','dialog');m.setAttribute('aria-label',titulo);
  var caixa=document.createElement('div');caixa.className='v149-caixa';
  caixa.innerHTML='<button type="button" class="v149-fechar">✕ Fechar</button><h2>'+titulo+'</h2>'+corpo;
  var grade=document.createElement('div');grade.className='v149-acoes';
  (acoes||[]).forEach(function(a){var b=document.createElement('button');b.type='button';b.textContent=a[0];if(a[2])b.className='dourado';b.onclick=function(){a[1](caixa,m)};grade.appendChild(b)});
  caixa.appendChild(grade);m.appendChild(caixa);document.body.appendChild(m);
  caixa.querySelector('.v149-fechar').onclick=function(){m.remove()};
  m.addEventListener('click',function(e){if(e.target===m)m.remove()});
  caixa.scrollTop=0;return caixa;
}
function ajuda(){
  folha('Ajuda — falar com o escritório',
   '<p>Escolha o assunto. A conversa com o escritório é aqui no site, registrada no pedido como <b>Administração do site</b>.</p><ul>'
   +'<li><b>Pix do pedido:</b> valor exato da tela, “Já paguei” e conferência do escritório no banco.</li>'
   +'<li><b>Reagendar ou cancelar:</b> peça na conversa do pedido com o código; a condição é confirmada pelo escritório no seu caso.</li>'
   +'<li><b>Profissional atrasado:</b> abra a rota ao vivo e fale na conversa do pedido.</li>'
   +'<li><b>Orçamento/contrato:</b> mesmo valor e dados da tela, em PDF no Seu Pedido.</li></ul>',
   [['💬 Falar com o escritório no site',function(c,m){m.remove();location.hash='#chat'},1],
    ['🗓️ Pedir visita',function(){location.href='/agendamento'}],
    ['Ver meus pedidos',function(c,m){m.remove();mostrar('caderno')}]]);
}
function termos(){
  folha('Termos e privacidade — português claro',
   '<p><b>Versão de 26/12/2026.</b> Viana Construção, CNPJ 40.232.119/0001-04, Teresina/PI.</p><ul>'
   +'<li><b>Visita técnica:</b> base <b>R$ 3,00/km</b> conforme o transporte (a pé R$ 2,70, bicicleta R$ 3,00, moto R$ 3,30, carro R$ 3,60). Urgente +30%, emergência +50%. Sem distância real, nenhum valor fechado é inventado.</li>'
   +'<li><b>Pix:</b> conferido pelo escritório no banco antes de liberar; “Já paguei” não confirma sozinho.</li>'
   +'<li><b>Dados:</b> contato para orçamento, visita e contrato. Endereço exato só após aceite e pagamento.</li>'
   +'<li><b>Localização:</b> só com consentimento; GPS do profissional só na visita. Sem GPS, ponto do bairro/cidade, sem liberar contato.</li>'
   +'<li><b>Conversa:</b> cópia para a Administração do site.</li>'
   +'<li><b>Cancelamento/reembolso:</b> vale a regra confirmada pelo escritório no seu caso.</li>'
   +'<li><b>Preços:</b> mão de obra da calculadora aprovada; material por conta do cliente, salvo escrito contrário.</li></ul>',
   [['🗓️ Pedir visita',function(){location.href='/agendamento'},1]]);
}
function obras(){
  folha('🏗️ Obras e vídeos',
   '<p>Vídeos reais do canal da Viana Construção. Imagem de modelo é <b>ilustrativa</b>; obra de cliente só com permissão e sem endereço exato. Antes/depois só da mesma obra.</p>'
   +'<iframe class="v149-video" title="Vídeos da Viana Construção" src="https://www.youtube-nocookie.com/embed?listType=user_uploads&list=viana_construcao&rel=0" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'
   +'<p>Casas • Muros • Lajes • Reformas • Antes e depois</p>',
   [['Quero um serviço parecido',function(c,m){m.remove();buscar('')},1],
    ['🗓️ Pedir visita',function(){location.href='/agendamento'}]]);
}
function casa(){
  folha('Casa completa e financiamento',
   '<div class="v149-modelos">'
   +'<div class="v149-modelo"><b>Casa Modelo 70 m²</b><p>Mão de obra do pacote <b>R$ 46.000,00</b>. Material por conta do cliente.</p></div>'
   +'<div class="v149-modelo"><b>Casa Completa 80 m²</b><p>Material + mão de obra, estimativa <b>R$ 150.370,40</b> em Teresina/PI.</p></div>'
   +'<div class="v149-modelo"><b>Casa expansível</b><p>Sem preço de casa entregue prometido. Cliente compra direto; Viana acompanha e instala.</p></div></div>'
   +'<p><b>Checklist:</b> terreno e matrícula, projeto, prefeitura, ART/RRT, orçamento SINAPI, cronograma/PCI, alvará, CNO, medições, retenção, habite-se e averbação.</p>'
   +'<p>O cliente paga 100% do que contratar. A Viana <b>não financia</b>: o banco aprova crédito e sistema antes de começar. Simulação é estimativa, sem valor ou parcela de imagem.</p>',
   [['Ver financiamento',function(){location.href='/financiamento_casa_expansivel'},1],
    ['🗓️ Pedir visita',function(){location.href='/agendamento'}],
    ['Calcular casa',function(c,m){m.remove();buscar('casa')}]]);
}
function notificacoes(){
  var perm=('Notification' in window)?Notification.permission:'sem suporte';
  folha('🔔 Notificações',
   '<p>Só evento real: pagamento confirmado pelo escritório, profissional a caminho, mensagem nova, avaliação pendente e orçamento salvo. Sem propaganda insistente.</p>'
   +'<p>Permissão neste aparelho: <b>'+(perm==='granted'?'permitida':perm==='denied'?'negada — libere no navegador':perm==='default'?'ainda não pedida':'sem suporte')+'</b>.</p>',
   [['Configurar avisos',function(){if('Notification' in window)Notification.requestPermission().then(notificacoes)},1],
    ['Ver meus pedidos',function(c,m){m.remove();mostrar('caderno')}]]);
}
window.addEventListener('click',function(e){
  var t=e.target;if(!t||!t.closest)return;
  var nav=t.closest('.bottom > button,.bottom > a,.vc-ag-menu > button,.vc-ag-menu > a');
  if(nav){
    var txt=norm(nav.textContent),tela=nav.getAttribute('data-screen');
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    if(nav.id==='vc-bottom-mapa'||txt==='mapa'||/ mapa$/.test(txt)){abrirMapa('Todas');return}
    if(nav.id==='vc-bottom-perfil'||/perfil/.test(txt)){abrirPerfil();return}
    if(tela==='caderno'||/pedidos|seu pedido/.test(txt)){
      if(/\/agendamento/.test(location.pathname)){location.href='/#caderno';return}
      mostrar('caderno');return}
    if(tela==='calculadora'||/servicos/.test(txt)){mostrar('calculadora');return}
    mostrar('inicio');return;
  }
  var chip=t.closest('#v138-abertura [data-busca]');
  if(chip){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    var termo=chip.getAttribute('data-busca');
    if(norm(termo)==='casa'&&chip.classList.contains('v138-card'))casa();else buscar(termo);return}
  var link=t.closest('.v147-links button,.v138-sino,a[href="#ajuda"],a[href="#termos"],a[href="#obras"]');
  if(link){var lt=norm(link.textContent),href=link.getAttribute&&link.getAttribute('href');
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    if(link.classList.contains('v138-sino'))notificacoes();
    else if(href==='#ajuda'||/ajuda/.test(lt))ajuda();
    else if(href==='#termos'||/termos/.test(lt))termos();
    else obras();return}
  var ver=t.closest('#vc-mapa-filiais-tela .v124-ver-lista');
  if(ver){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    var mapa=$('vc-mapa-filiais-tela'),card=mapa&&mapa.querySelector('#vc-mu-card');
    if(card){card.classList.add('v138-lista-visivel','expandido','v138-lista-grande');card.classList.remove('recolhida');
      var linhas=card.querySelector('.vc-mp-linhas');if(linhas){linhas.style.display='block';linhas.scrollTop=0}
      card.scrollIntoView({block:'end'})}return}
  var fecharGps=t.closest('#vc-gate-gps-cliente button');
  if(fecharGps&&/fechar|×|✕/.test(norm(fecharGps.textContent)+' '+(fecharGps.getAttribute('aria-label')||''))){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    var gate=$('vc-gate-gps-cliente');if(gate)gate.style.display='none';return}
  var perfil=t.closest('.v139-ver-perfil');
  if(perfil&&perfil.closest('#vc-mapa-filiais-tela')){
    var wrap=perfil.closest('.v138-linha-wrap'),linha=wrap&&wrap.querySelector('.vc-mp-linha-pro');
    if(linha){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();linha.click()}return}
},true);
window.addEventListener('submit',function(e){
  var f=e.target&&e.target.closest?e.target.closest('.v138-busca'):null;
  if(!f)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  buscar(f.querySelector('input').value);
},true);
function codigoInvalido(){
  var m=/[?&]codigo=([^&]+)/.exec(location.search||'');if(!m)return false;
  var cod=decodeURIComponent(m[1]).toUpperCase();
  return cod==='VC-XXXXXX'||cod==='VC-000000'||!/^VC-[A-Z0-9]{6}$/.test(cod);
}
function textos(){
  document.querySelectorAll('body *').forEach(function(el){
    if(el.children.length||el.__v149txt)return;
    var txt=el.textContent||'';
    if(/1 profissionais\b/.test(txt)){el.textContent=txt.replace(/1 profissionais\b/g,'1 profissional');el.__v149txt=true}
  });
  if(codigoInvalido()){
    document.querySelectorAll('a,button').forEach(function(b){
      if(/whatsapp/i.test(b.textContent||'')||/wa\.me|whatsapp/i.test(b.getAttribute('href')||''))b.remove();
    });
    if(!document.querySelector('.v149-codigo-invalido')){
      var box=document.createElement('section');box.className='v149-codigo-invalido v145-codigo-box';
      box.innerHTML='<h2>Link não encontrado</h2><p>Confira o código do agendamento ou faça um novo agendamento.</p><button type="button">Fazer agendamento</button>';
      box.querySelector('button').onclick=function(){location.href='/agendamento'};
      var alvo=$('vc-agendamento')||document.querySelector('main')||document.body;
      alvo.insertBefore(box,alvo.firstChild);
    }
  }
}
function agendamento(){
  var form=$('vc-agendamento');if(!form)return;
  form.querySelectorAll('input').forEach(function(inp){
    if(/teste/i.test(inp.value||''))inp.value='';
    if(/teste/i.test(inp.placeholder||''))inp.placeholder=inp.placeholder.replace(/teste/gi,'').trim();
    if(/whatsapp|telefone|celular/i.test((inp.placeholder||'')+' '+(inp.name||'')+' '+inp.id))
      inp.placeholder='(86) 99999-9999';
  });
  document.querySelectorAll('#vc-agendamento button,#vc-ag-confirmar').forEach(function(b){
    if(/confirmar/i.test(b.textContent||'')&&/R\$\s*50(?:,00)?/.test(b.textContent||''))
      b.textContent='Confirmar visita — valor pela rota, base R$ 3,00/km';
  });
  if(!form.querySelector('.v149-visita-valor')){
    var p=document.createElement('p');p.className='v149-visita-valor';
    p.innerHTML='<b>Visita técnica:</b> base <b>R$ 3,00/km</b> conforme o transporte. Sem distância real dos dois lados, nenhum valor fechado é inventado.';
    var confirmar=$('vc-ag-confirmar');
    if(confirmar&&confirmar.parentNode)confirmar.parentNode.insertBefore(p,confirmar);else form.appendChild(p);
  }
}
function pedidos(){
  var c=$('caderno');if(!c)return;
  document.body.classList.toggle('v149-caderno',vis(c)&&location.hash==='#caderno');
  c.querySelectorAll('article,li,.vc-orc-item,[class*="item"]').forEach(function(item){
    if(/\bteste\b/i.test(item.textContent||'')&&item.querySelector('button'))item.remove();
  });
  var itens=c.querySelectorAll('[data-remove],[data-remover],button').length;
  var badge=$('nbCartBadge');
  var totalEl=$('stickyTotal');
  var totalTxt='';
  c.querySelectorAll('*').forEach(function(el){
    if(!el.children.length&&/total/i.test(el.textContent||'')&&/R\$/.test(el.textContent||''))totalTxt=el.textContent;
  });
  var m=/R\$\s*[\d.]+,\d{2}/.exec(totalTxt||'');
  if(totalEl&&m)totalEl.textContent=m[0];
  if(badge&&itens>=0){
    var remover=0;c.querySelectorAll('button').forEach(function(b){if(/remover/i.test(b.textContent||''))remover++});
    if(remover)badge.textContent=String(remover);
  }
}
function mapa(){
  var el=$('vc-mapa-filiais-tela');if(!el||!vis(el))return;
  el.querySelectorAll('.vc-mp-pin').forEach(function(pin){
    var b=pin.querySelector('.vc-mp-pin-label b');
    var m=/(\d+)\s+profissiona/.exec((b&&b.textContent)||'');
    if(!m)return;
    pin.classList.add('v149-cluster','v148-cluster');
    var cap=pin.querySelector('.vc-mp-pin-cap');if(!cap)return;
    var n=cap.querySelector('.v149-cluster-num');
    if(!n){n=document.createElement('span');n.className='v149-cluster-num';cap.appendChild(n)}
    n.textContent=m[1];
    if(b)b.textContent=m[1]+(m[1]==='1'?' profissional':' profissionais');
  });
  var gate=el.querySelector('#vc-gate-gps-cliente .vc-gate-gps-card');
  if(gate&&!gate.querySelector('.v149-gps-fechar')){
    var x=document.createElement('button');x.type='button';x.className='v149-gps-fechar';x.textContent='✕';
    x.setAttribute('aria-label','Fechar aviso de GPS');gate.appendChild(x);
  }
  var card=el.querySelector('#vc-mu-card');
  if(card&&!el.classList.contains('profissional-selecionado')){
    card.classList.add('v138-lista-visivel','expandido');card.classList.remove('recolhida');
  }
}
function loginCadastro(){
  var rota=location.pathname.replace(/\/+$/,'');
  if(rota==='/cadastro_de_profissionais'||location.hash==='#cadastro_de_profissionais'){
    document.title='Cadastro de profissional — Viana Construção';
    document.querySelectorAll('h1,h2,h3').forEach(function(h){
      if(/cadastro de cliente|criar conta de cliente/i.test(h.textContent||''))h.textContent='Cadastro de profissional';
    });
  }
  ['vc-gosignup','vc-signup','vc-google','vc-google-signup'].forEach(function(id){
    var b=$(id);if(b){b.style.display='block';b.style.visibility='visible';b.style.opacity='1'}
  });
}
function imagens(){
  document.querySelectorAll('img').forEach(function(img){
    if(img.__v149)return;img.__v149=true;
    function quebrou(){img.classList.add('v149-quebrada')}
    img.addEventListener('error',quebrou);
    if(img.complete&&img.naturalWidth===0&&img.src)quebrou();
  });
}
function rotas(){
  if(location.hash==='#ajuda')ajuda();
  else if(location.hash==='#termos')termos();
  else if(location.hash==='#obras')obras();
  else if(location.hash==='#perfil')abrirPerfil();
  else if(location.hash==='#caderno')mostrar('caderno');
  else if(location.hash==='#calculadora')mostrar('calculadora');
  else if(location.hash==='#inicio')mostrar('inicio');
}
window.addEventListener('hashchange',function(){setTimeout(rotas,60)});
function varre(){try{selo();textos();agendamento();pedidos();mapa();loginCadastro();imagens()}catch(e){}}
varre();setInterval(varre,450);
if(window.MutationObserver){var ag=false;
  new MutationObserver(function(){if(ag)return;ag=true;setTimeout(function(){ag=false;varre()},160)})
  .observe(document.body,{childList:true,subtree:true});}
window.__vcV149={varre:varre,buscar:buscar,ajuda:ajuda,termos:termos,obras:obras,casa:casa,mostrar:mostrar,abrirPerfil:abrirPerfil};
})();
