/* v145 — supervisão ao vivo 07:58-08:02 + defeitos v139-v144.
   Causa na tela real, sem preço/Pix/contrato novo, nenhum envio. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v145');
function $(id){return document.getElementById(id)}
function norm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function visivel(el){if(!el)return false;var s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&el.getClientRects().length>0}
function moeda(v){return 'R$ '+(Number(v)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})}

/* selo de versão visível para a prova/reconferência */
function selo(){if(document.documentElement.getAttribute('data-vc-versao')&&document.documentElement.getAttribute('data-vc-versao')!=='v145')return;if($('vc-selo-versao'))return;var s=document.createElement('div');
  s.id='vc-selo-versao';s.textContent='v145';s.setAttribute('aria-label','Versão v145');
  document.body.appendChild(s)}

/* abertura em sessão restaurada: hash manda na tela, aviso não cobre */
function rotaHash(){
  var h=location.hash||'';
  document.body.classList.toggle('v145-caderno',h==='#caderno');
  if(h==='#caderno'){var c=$('caderno');if(c){c.scrollIntoView({block:'start'});fecharTopo()}}
  if(h==='#chat'){var chat=$('vc-chat');
    if(chat){chat.classList.add('v145-chat-largo');chat.scrollIntoView({block:'start'})}
    else{var b=document.querySelector('.v138-falar-home,#vc-chat-btn');if(b)b.click()}}
}
window.addEventListener('hashchange',function(){setTimeout(rotaHash,80)});

/* Fechar contrato de volta ao topo da primeira tela do Pedido */
function fecharTopo(){
  var c=$('caderno'),enviar=$('sendBudgetProBtn');if(!c||!enviar)return;
  var barra=$('v138-fechar-pedido');
  if(!barra){barra=document.createElement('div');barra.id='v138-fechar-pedido';
    barra.innerHTML='<button type="button" class="v138-fechar-contrato">✓ Fechar contrato — enviar orçamento</button>'
      +'<button type="button" class="v138-falar-pedido">💬 Falar com profissional</button>';
    barra.querySelector('.v138-fechar-contrato').onclick=function(){enviar.scrollIntoView({block:'center'});setTimeout(function(){enviar.click()},250)};
    barra.querySelector('.v138-falar-pedido').onclick=function(){location.href='/profissionais_disponiveis'};}
  if(c.firstElementChild!==barra)c.insertBefore(barra,c.firstElementChild);
  codigoPedido(c);
}
/* campo de código em Pedidos + erro claro, sem cair na calculadora */
function codigoPedido(c){
  if(c.querySelector('.v145-codigo-box'))return;
  var box=document.createElement('section');box.className='v145-codigo-box';
  box.innerHTML='<h3>Consultar pelo código</h3><input type="text" placeholder="VC-XXXXXX" aria-label="Código do pedido ou agendamento">'
    +'<button type="button">Consultar código</button><p class="v145-erro-codigo" hidden></p>';
  var barra=$('v138-fechar-pedido');
  if(barra&&barra.nextSibling)c.insertBefore(box,barra.nextSibling);else c.appendChild(box);
  box.querySelector('button').onclick=function(){
    var v=box.querySelector('input').value.trim().toUpperCase(),erro=box.querySelector('.v145-erro-codigo');
    if(!/^VC-[A-Z0-9]{6}$/.test(v)||v==='VC-XXXXXX'){
      erro.hidden=false;erro.textContent='Código não encontrado. Confira o código (ex.: VC-ABC123) ou faça um novo agendamento.';
      box.querySelector('input').focus();return;}
    location.href='/agendamento?codigo='+encodeURIComponent(v);};
}
function codigoInvalido(){
  var m=/[?&]codigo=([^&]+)/.exec(location.search||'');if(!m)return;
  var cod=decodeURIComponent(m[1]).toUpperCase();
  if(cod!=='VC-XXXXXX'&&/^VC-[A-Z0-9]{6}$/.test(cod))return;
  if(document.querySelector('.v145-codigo-invalido'))return;
  var box=document.createElement('section');box.className='v145-codigo-box v145-codigo-invalido';
  box.innerHTML='<h2>Link não encontrado</h2><p class="v145-erro-codigo">O código '+cod+' não foi encontrado. Confira o link ou faça um novo agendamento.</p>'
    +'<button type="button" onclick="location.href=\'/agendamento\'">Fazer agendamento</button>';
  var alvo=$('vc-agendamento')||document.querySelector('main')||document.body;
  alvo.insertBefore(box,alvo.firstChild);box.scrollIntoView({block:'start'});
}

/* busca da calculadora filtra de verdade e conta certo */
function buscaCalculadora(){
  var inp=document.querySelector('#calculadora input[type="search"],#calculadora input[placeholder*="uscar"],input[placeholder*="serviço"],input[placeholder*="servico"]');
  if(!inp||inp.__v145)return;inp.__v145=true;
  inp.addEventListener('input',function(){
    var q=norm(inp.value);if(!q)return;
    var cards=document.querySelectorAll('#calculadora [data-add],#calculadora .card,#calculadora article');
    var vistos=new Set(),n=0;
    cards.forEach(function(card){
      var raiz=card.closest('article,.card,li,div')||card;
      if(vistos.has(raiz))return;vistos.add(raiz);
      var ok=norm(raiz.textContent).indexOf(q)>=0;
      raiz.style.display=ok?'':'none';if(ok)n++;});
    document.querySelectorAll('#calculadora button,#calculadora [class*="chip"]').forEach(function(b){
      if(/todos\s*\(\d+\)/i.test(b.textContent||''))b.textContent=b.textContent.replace(/\(\d+\)/,'('+n+')');});
  });
}
/* Limpeza/conta coerente: campo, resumo e subtotal na mesma quantidade */
function contaDetalhe(){
  document.querySelectorAll('.vc-detail-dialog,.vc-detail,[class*="detalhe"]').forEach(function(modal){
    if(!visivel(modal))return;
    var txt=modal.textContent||'';
    var preco=/R\$\s*([\d.]+,\d{2})/.exec(txt);if(!preco)return;
    var unit=parseFloat(preco[1].replace(/\./g,'').replace(',','.'));
    var qtd=modal.querySelector('input[type="number"],input[inputmode="decimal"],input[class*="qtd"],input[class*="quant"]');
    if(!qtd)return;
    var area=/(\d+(?:[.,]\d+)?)\s*m²/.exec(txt);
    if(area&&(!qtd.value||qtd.value==='1')&&parseFloat(area[1].replace(',','.'))!==1&&!qtd.__v145tocado)
      qtd.value=area[1].replace(',','.');
    if(!qtd.__v145){qtd.__v145=true;
      qtd.addEventListener('input',function(){qtd.__v145tocado=true;contaDetalhe()});}
    var q=parseFloat(String(qtd.value||'0').replace(',','.'))||0;
    modal.querySelectorAll('p,div,span,strong').forEach(function(el){
      if(el.children.length)return;
      if(/subtotal|total/i.test(el.textContent||'')&&/R\$/.test(el.textContent||''))
        el.textContent=el.textContent.replace(/R\$\s*[\d.]+,\d{2}/,moeda(unit*q));});
  });
}

/* mapa: Ver lista expande, Conversar clicável, cluster, GPS */
function mapa(){
  var el=$('vc-mapa-filiais-tela');if(!el||!visivel(el))return;
  var busca=el.querySelector('#vc-pd-busca-input');if(busca)busca.placeholder='Profissão, bairro ou cidade';
  var card=el.querySelector('#vc-mu-card');
  var ver=el.querySelector('.v124-ver-lista');
  if(ver&&!ver.__v145){ver.__v145=true;ver.addEventListener('click',function(){
    if(card){card.classList.add('expandido','v138-lista-visivel');card.classList.remove('recolhida');
      var linhas=card.querySelector('.vc-mp-linhas');if(linhas){linhas.style.display='block';linhas.scrollTop=0}
      card.scrollIntoView({block:'end'});}});}
  el.querySelectorAll('.v138-conversar').forEach(function(b){b.style.pointerEvents='auto';b.disabled=false});
  el.querySelectorAll('.vc-mp-pin').forEach(function(pin){
    var b=pin.querySelector('.vc-mp-pin-label b');if(!b)return;
    var m=/^(\d+)\s+profissionais/i.exec(String(b.textContent||'').trim())
      ||/(\d+)\s+profissionais/i.exec(pin.getAttribute('title')||'');
    if(m){pin.classList.add('v145-cluster','v139-cluster','v124-cluster');b.textContent=m[1];
      pin.setAttribute('title',m[1]+' profissionais — toque para aproximar');}});
  var gate=el.querySelector('#vc-gate-gps-cliente .vc-gate-gps-card');
  if(gate&&!gate.querySelector('.v145-gps-fechar')){
    var x=document.createElement('button');x.type='button';x.className='v145-gps-fechar';
    x.textContent='✕';x.setAttribute('aria-label','Fechar aviso de GPS');
    x.onclick=function(){var g=$('vc-gate-gps-cliente');if(g)g.style.display='none'};
    gate.appendChild(x);}
  /* Pix duplicado no perfil: fica um só */
  if(card){var pixs=Array.prototype.filter.call(card.querySelectorAll('button,a'),
      function(b){return /pix/i.test(b.textContent||'')&&visivel(b)});
    pixs.slice(1).forEach(function(b){b.remove()});}
}

/* agendamento: sem pré-data de sessão, mês certo, WhatsApp rotulado */
function agendamento(){
  if(!/agendamento/.test(location.pathname))return;
  var params=new URLSearchParams(location.search);
  var data=$('vc-ag-data');
  if(data&&!params.get('data')&&data.value==='2027-01-05'&&!data.__v145tocado){
    /* Allan segue reservado no servidor; campo abre limpo p/ novo cliente */
    data.value='';}
  if(data&&!data.__v145){data.__v145=true;data.addEventListener('input',function(){data.__v145tocado=true})}
  document.querySelectorAll('#vc-agendamento h1,#vc-agendamento h2,#vc-agendamento h3,#vc-agendamento p,#vc-agendamento span,#vc-agendamento div').forEach(function(el){
    if(el.children.length)return;
    if(/Janeiro De \d{4}/.test(el.textContent||''))el.textContent=el.textContent.replace(' De ',' de ');});
  var whats=document.querySelector('#vc-agendamento input[type="tel"],#vc-ag-whatsapp');
  if(whats&&!whats.__v145){whats.__v145=true;whats.placeholder='(86) 99999-9999';
    whats.setAttribute('aria-label','Seu WhatsApp');
    whats.addEventListener('input',function(){
      var d=whats.value.replace(/\D/g,'').slice(0,11);
      whats.value=d.length>6?'('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7)
        :d.length>2?'('+d.slice(0,2)+') '+d.slice(2):d;});}
}

/* sino = notificações; login com rótulo e rota do profissional */
function sinoLogin(){
  document.querySelectorAll('button,a').forEach(function(b){
    var t=(b.textContent||'').trim();
    if((t==='🔔'||/notifica/i.test(b.getAttribute('aria-label')||''))&&!b.__v145){
      b.__v145=true;b.addEventListener('click',function(e){
        var painel=document.querySelector('.v142-notificacoes');
        if(painel){e.preventDefault();e.stopPropagation();painel.scrollIntoView({block:'center'});}
      },true);}
    if(/ver mapa/i.test(t)&&b.closest('#vc-login-tela'))b.textContent='Voltar ao início';
  });
  var login=$('vc-login-tela');
  if(login&&visivel(login)){
    login.querySelectorAll('input').forEach(function(inp){
      if(inp.__v145rotulo)return;inp.__v145rotulo=true;
      var rotulo=/pass|senha/i.test(inp.type+inp.id+inp.name)?'Senha'
        :/mail/i.test(inp.type+inp.id+inp.name)?'E-mail':'Seu dado';
      if(!inp.placeholder)inp.placeholder=rotulo;
      inp.setAttribute('aria-label',rotulo);
      if(!inp.previousElementSibling||inp.previousElementSibling.tagName!=='LABEL'){
        var l=document.createElement('label');l.textContent=rotulo;inp.parentNode.insertBefore(l,inp);}});
    if(!login.querySelector('.v145-link-profissional')){
      var a=document.createElement('a');a.className='v145-link-profissional';
      a.href='/cadastro_de_profissionais';a.textContent='Sou profissional — cadastro de profissional';
      login.appendChild(a);}
  }
}
/* obras: vídeo embutido só no clique, canal certo */
function obras(){
  document.querySelectorAll('a[href*="youtube.com/@viana_construcao"]').forEach(function(a){
    if(a.__v145||a.closest('.v145-obras-video'))return;a.__v145=true;
    var box=document.createElement('div');box.className='v145-obras-video';
    var b=document.createElement('button');b.type='button';b.textContent='▶ Ver vídeos da Viana Construção';
    b.style.cssText='min-height:52px;padding:12px 18px;border:0;border-radius:13px;background:#0a2540;color:#ffd34d;font-weight:950;cursor:pointer';
    b.onclick=function(){var f=document.createElement('iframe');f.className='v145-video';
      f.src='https://www.youtube-nocookie.com/embed?listType=user_uploads&list=viana_construcao&rel=0';
      f.title='Vídeos da Viana Construção';f.allow='accelerometer; autoplay; encrypted-media; picture-in-picture';
      f.allowFullscreen=true;box.replaceChildren(f);};
    box.appendChild(b);a.parentNode.insertBefore(box,a.nextSibling);});
}
/* Pintura/Elétrica com foto embutida (sem arquivo externo) */
var V145_FOTOS={"Pintura":"data:image/webp;base64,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","Elétrica":"data:image/webp;base64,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"};
function fotosCards(){
  document.querySelectorAll('.v138-card').forEach(function(card){
    var nome=(card.textContent||'').trim();
    Object.keys(V145_FOTOS).forEach(function(k){
      if(nome.indexOf(k)<0||card.querySelector('img'))return;
      var img=document.createElement('img');img.src=V145_FOTOS[k];img.alt=k+' — foto ilustrativa';
      var ico=card.querySelector('.v138-card-ico');if(ico)ico.replaceWith(img);else card.prepend(img);});});
}
function varre(){try{selo();rotaHash();fecharTopo();codigoInvalido();buscaCalculadora();
  contaDetalhe();mapa();agendamento();sinoLogin();obras();fotosCards()}catch(e){}}
varre();setInterval(varre,1000);
if(window.MutationObserver){var ag=false;
  new MutationObserver(function(){if(ag)return;ag=true;setTimeout(function(){ag=false;varre()},250)})
  .observe(document.body,{childList:true,subtree:true});}
window.__vcV145={varre:varre,fecharTopo:fecharTopo,mapa:mapa};
})();
