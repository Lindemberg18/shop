/* v87 — monitoramento individual dos links de divulgação.
   Sessão anônima por aba: entrada UTM → telas → saída, linha do tempo
   no painel do administrador/mestre. Nome só se logado (conferido no
   servidor pelo token). Sem telefone/e-mail/documento/IP/localização.
   Não conta aparelho do administrador (vc-nao-contar). */
(function(){
'use strict';
var CANAIS=[['facebook_teresina','Facebook Teresina'],['facebook_timon','Facebook Timon'],['facebook','Facebook'],['instagram','Instagram'],['threads','Threads'],['olx','OLX'],['mercado_profissional','Mercado Profissional'],['whatsapp','WhatsApp'],['google','Google'],['youtube','YouTube'],['tiktok','TikTok'],['outro','Outro']];
var TELAS={entrada:'🚪 Entrou pelo link',inicio:'🏠 Início',calculadora:'🧮 Calculadora',servico:'🧮 Calculadora — serviço',mapa:'🗺️ Mapa de profissionais',profissional:'⛑️ Profissional no mapa',chat:'💬 Chat',login:'🔑 Login',cadastro:'📝 Cadastro de profissional',agendamento:'📅 Agendamento',pix:'💳 Pix da visita',whatsapp:'📲 Clicou no WhatsApp',projetos:'📐 Projetos',catalogo:'🛍️ Catálogo',financiamento:'🏦 Financiamento casa expansível',perfil:'👤 Perfil',pedido:'🧾 Seu Pedido',atendimento:'🤝 Atendimento',obras:'🏗️ Obras',contato:'📞 Contato',youtube:'▶️ Vídeos',retorno:'↩️ Voltou à aba',ocultou:'🌙 Saiu da aba (minimizou/trocou)',saida:'🚪 Saiu do site'};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function rotuloCanal(c){for(var i=0;i<CANAIS.length;i++)if(CANAIS[i][0]===c)return CANAIS[i][1];return c||'Outro'}
function rotuloTela(t){return TELAS[t]||t||'Tela'}
function fmtDur(ms){if(!ms||ms<0)ms=0;var s=Math.round(ms/1000);if(s<60)return s+'s';var m=Math.floor(s/60);if(m<60)return m+'min '+(s%60)+'s';return Math.floor(m/60)+'h '+(m%60)+'min'}
function fmtHora(t){return new Date(t||0).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})}

/* ---------- rastreio da sessão ---------- */
var sessao=null;
try{
  if(localStorage.getItem('vc-nao-contar')!=='1'){
    var p=new URLSearchParams(location.search);
    var camp=(p.get('utm_campaign')||'').toLowerCase();
    var guardada=null;
    try{guardada=JSON.parse(sessionStorage.getItem('vc-div-sessao-v87')||'null')}catch(e){}
    if(camp==='clientes'||camp==='profissionais'){
      var canal=(p.get('utm_source')||'outro').toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,40)||'outro';
      if(guardada&&guardada.campanha===camp&&guardada.canal===canal){sessao=guardada}
      else{
        sessao={id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,10),campanha:camp,canal:canal,entradaEm:Date.now(),nova:true};
        sessionStorage.setItem('vc-div-sessao-v87',JSON.stringify(sessao));
      }
    }else if(guardada&&guardada.id){sessao=guardada}
  }
}catch(e){}
var ultimaTela='',ultimoEnvio=0,tokenCache='',tokenEm=0;
function pegarToken(cb){
  if(tokenCache&&Date.now()-tokenEm<20*60*1000){cb(tokenCache);return}
  try{
    var u=window.firebase&&firebase.auth&&firebase.auth().currentUser;
    if(!u){cb('');return}
    u.getIdToken().then(function(t){tokenCache=t;tokenEm=Date.now();cb(t)}).catch(function(){cb('')});
  }catch(e){cb('')}
}
function enviar(evento,detalhe,beacon){
  if(!sessao)return;
  var corpo={campanha:sessao.campanha,canal:sessao.canal,sessao:sessao.id,evento:evento,pagina:location.pathname};
  if(detalhe)corpo.detalhe=String(detalhe).slice(0,60);
  function manda(tok){
    if(tok)corpo.idToken=tok;
    var txt=JSON.stringify(corpo);
    if(beacon&&navigator.sendBeacon){
      try{if(navigator.sendBeacon('/api/divulgacao',new Blob([txt],{type:'application/json'})))return}catch(e){}
    }
    fetch('/api/divulgacao',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,body:txt}).catch(function(){});
  }
  /* Token (nome logado) só na entrada/login/cadastro e 1x no heartbeat:
     menos tráfego, e o servidor só guarda o nome de exibição. */
  if(evento==='entrada'||evento==='login'||evento==='cadastro'||(evento==='heartbeat'&&!tokenCache))pegarToken(manda);
  else manda('');
}
function visivel(el){
  if(!el)return false;
  try{var st=getComputedStyle(el);return st.display!=='none'&&st.visibility!=='hidden'&&el.offsetParent!==null||st.position==='fixed'&&st.display!=='none'}catch(e){return false}
}
function telaAtual(){
  var path=location.pathname.replace(/\/+$/,'')||'/';
  var hash=(location.hash||'').replace('#','').split('&')[0];
  if(path==='/cadastro_de_profissionais'||hash==='cadastro_de_profissionais')return['cadastro',''];
  if(path==='/profissionais_disponiveis'||hash==='profissionais_disponiveis')return['mapa',''];
  if(path==='/agendamento'||hash==='agendamento')return['agendamento',''];
  if(path==='/financiamento_casa_expansivel'||hash==='financiamento_casa_expansivel')return['financiamento',''];
  var ag=document.getElementById('vc-agendamento');
  if(ag&&visivel(ag))return['agendamento',''];
  var chat=document.getElementById('vc-chat');
  if(chat&&visivel(chat)){
    if(document.getElementById('vc-email')||document.getElementById('vc-senha'))return['login',''];
    return['chat',''];
  }
  if(hash==='chat')return['chat',''];
  var servico=null;
  try{servico=new URLSearchParams(location.search).get('servico')}catch(e){}
  if(servico)return['servico',servico];
  var mapa={inicio:'inicio',calculadora:'calculadora',caderno:'pedido',catalogo:'catalogo',projetos:'projetos','casa-completa':'projetos',atendimento:'atendimento',obras:'obras',contato:'contato',youtube:'youtube'};
  if(mapa[hash])return[mapa[hash],''];
  if(path==='/')return['inicio',''];
  return['inicio',''];
}
function registrarTela(forcar){
  if(!sessao)return;
  var t=telaAtual(),chave=t[0]+'|'+t[1];
  if(!forcar&&chave===ultimaTela)return;
  ultimaTela=chave;ultimoEnvio=Date.now();
  enviar(t[0],t[1]);
}
if(sessao){
  if(sessao.nova){enviar('entrada','');delete sessao.nova;try{sessionStorage.setItem('vc-div-sessao-v87',JSON.stringify(sessao))}catch(e){}}
  registrarTela(true);
  window.addEventListener('hashchange',function(){setTimeout(registrarTela,60)});
  window.addEventListener('popstate',function(){setTimeout(registrarTela,60)});
  setInterval(registrarTela,900);
  setInterval(function(){if(!document.hidden)enviar('heartbeat','')},15000);
  document.addEventListener('visibilitychange',function(){
    if(document.hidden)enviar('ocultou','',true);
    else{enviar('retorno','');registrarTela(true)}
  });
  window.addEventListener('pagehide',function(){enviar('saida','',true)});
  document.addEventListener('click',function(ev){
    var a=ev.target&&ev.target.closest?ev.target.closest('a,button,[data-vc-pagar-pix],[data-screen]'):null;
    if(!a)return;
    var href=a.getAttribute&&a.getAttribute('href')||'';
    if(/wa\.me|api\.whatsapp/.test(href)){enviar('whatsapp','');return}
    if(a.hasAttribute&&a.hasAttribute('data-vc-pagar-pix')){enviar('pix','');return}
    var id=a.id||'';
    if(/pix/i.test(id)){enviar('pix','');return}
    if(/perfil/i.test(id)){enviar('perfil','');return}
    var cat=a.getAttribute&&(a.getAttribute('data-categoria')||a.getAttribute('data-cat')||'');
    if(cat&&(a.closest('#vc-mapa-filiais,#vc-cli-mapa,#vc-ag-mapa-box')||/pro|profissional/i.test(a.className||''))){enviar('profissional',cat);return}
    setTimeout(registrarTela,120);
  },true);
}

/* ---------- tela do administrador/mestre ---------- */
function linkDe(campanha,canal){
  var base=campanha==='profissionais'?'https://www.vianaconstrucao.com.br/cadastro_de_profissionais':'https://www.vianaconstrucao.com.br/';
  return base+'?utm_source='+canal+'&utm_medium=divulgacao&utm_campaign='+campanha;
}
function linksHtml(canal){
  return '<label style="display:block;font-weight:900;margin-top:14px">Canal do anúncio'
    +'<select id="vc-div-canal">'+CANAIS.map(function(c){return '<option value="'+c[0]+'"'+(c[0]===canal?' selected':'')+'>'+c[1]+'</option>'}).join('')+'</select></label>'
    +'<div class="vc-div-link"><small>Link clientes</small><span id="vc-div-link-clientes">'+esc(linkDe('clientes',canal))+'</span>'
    +'<button type="button" data-div-copiar="clientes">📋 Copiar link clientes</button></div>'
    +'<div class="vc-div-link"><small>Link profissionais</small><span id="vc-div-link-profissionais">'+esc(linkDe('profissionais',canal))+'</span>'
    +'<button type="button" data-div-copiar="profissionais">📋 Copiar link profissionais</button></div>';
}
window.vcDivulgacaoHtml=function(){
  return '<section class="vc-div" id="vc-divulgacao"><h4>📣 Monitoramento dos links</h4>'
    +'<p>Cada acesso vira um painel individual com linha do tempo das telas, até sair do site. Sessão anônima; nome só se a pessoa estiver logada. Sem telefone, e-mail, documento, IP ou localização.</p>'
    +'<div id="vc-div-corpo">Carregando acessos…</div>'+linksHtml('facebook_teresina')
    +'<button type="button" id="vc-div-atualizar">🔄 Atualizar monitoramento</button></section>';
};
var dados={cliques:[],sessoes:[]},selecionada='';
function duracaoSessao(s){
  var ini=s.entradaEm||(s.eventos&&s.eventos[0]&&s.eventos[0].em)||0;
  var fim=s.saiuEm&&s.saiuEm>=ini?s.saiuEm:(s.ultimoEm||ini);
  return Math.max(0,fim-ini);
}
function ativa(s){return !s.saiuEm&&Date.now()-(s.ultimoEm||0)<45000}
function cartaoSessao(s){
  var quem=s.nome?esc(s.nome):'Visitante anônimo';
  var telas=(s.eventos||[]).filter(function(e){return e.evento!=='heartbeat'}).length;
  return '<button type="button" class="vc-div-sessao'+(selecionada===s.id?' ativa':'')+'" data-div-sessao="'+esc(s.id)+'">'
    +'<span><strong>'+(s.campanha==='clientes'?'👤':'⛑️')+' '+quem+'</strong>'
    +'<small>'+esc(rotuloCanal(s.canal))+' • entrou '+esc(fmtHora(s.entradaEm||s.ultimoEm))+'</small>'
    +'<small>'+telas+' telas • '+fmtDur(duracaoSessao(s))+' no site • último ponto: '+esc(rotuloTela(s.ultimaTela))+'</small></span>'
    +'<b>'+(ativa(s)?'🟢 no site':(s.saiuEm?'saiu':'parou'))+'</b></button>';
}
function painelIndividual(s){
  if(!s)return '';
  var ini=s.entradaEm||(s.eventos[0]&&s.eventos[0].em)||0;
  var evs=(s.eventos||[]).filter(function(e){return e.evento!=='heartbeat'});
  var h='<div class="vc-div-painel"><div class="vc-div-painel-topo"><div><h5>'+(s.campanha==='clientes'?'👤 Cliente':'⛑️ Profissional')+' — '+esc(s.nome||'Visitante anônimo')+'</h5>'
    +'<small>Sessão '+esc(String(s.id).slice(-6))+' • '+esc(rotuloCanal(s.canal))+' • '+(ativa(s)?'🟢 ainda no site':(s.saiuEm?'saiu '+esc(fmtHora(s.saiuEm)):'sem sinal desde '+esc(fmtHora(s.ultimoEm))))+'</small></div>'
    +'<button type="button" id="vc-div-fechar-painel">✕</button></div>'
    +'<div class="vc-div-meta"><span>⏱️ Tempo no site<b>'+fmtDur(duracaoSessao(s))+'</b></span>'
    +'<span>🧭 Telas<b>'+evs.length+'</b></span>'
    +'<span>📍 Último ponto<b>'+esc(rotuloTela(s.ultimaTela))+'</b></span></div>'
    +'<p class="vc-div-origem">Link de origem:<br><span>'+esc(linkDe(s.campanha,s.canal))+'</span></p>'
    +'<ol class="vc-div-timeline">';
  h+=evs.length?evs.map(function(e,i){
    return '<li><i></i><div><strong>'+esc(rotuloTela(e.evento))+(e.detalhe?' — '+esc(e.detalhe):'')+'</strong>'
      +'<small>'+esc(fmtHora(e.em))+' • +'+fmtDur((e.em||ini)-ini)+' desde a entrada'+(e.pagina?' • '+esc(e.pagina):'')+'</small></div></li>';
  }).join(''):'<li><div>Sem eventos registrados nesta sessão.</div></li>';
  return h+'</ol></div>';
}
function resumo(){
  var sessoes=dados.sessoes||[],cliques=dados.cliques||[];
  var agora=Date.now(),inicioHoje=new Date();inicioHoje.setHours(0,0,0,0);
  var hoje=inicioHoje.getTime(),sete=agora-7*24*60*60*1000;
  function contaS(f){return sessoes.filter(f).length}
  var cli=sessoes.filter(function(s){return s.campanha==='clientes'});
  var pro=sessoes.filter(function(s){return s.campanha==='profissionais'});
  var h='<div class="vc-div-grade">'
    +'<div class="vc-div-card"><small>Clientes</small><b>'+cli.length+'</b><span>sessões pelo link</span></div>'
    +'<div class="vc-div-card"><small>Profissionais</small><b>'+pro.length+'</b><span>sessões pelo link</span></div>'
    +'<div class="vc-div-card"><small>Hoje</small><b>'+contaS(function(s){return (s.entradaEm||s.ultimoEm)>=hoje})+'</b><span>clientes + profissionais</span></div>'
    +'<div class="vc-div-card"><small>Últimos 7 dias</small><b>'+contaS(function(s){return (s.entradaEm||s.ultimoEm)>=sete})+'</b><span>clientes + profissionais</span></div></div>';
  if(cliques.length)h+='<p class="vc-div-legado">Cliques antigos sem linha do tempo (v86): '+cliques.length+'.</p>';
  var sel=sessoes.filter(function(s){return s.id===selecionada})[0];
  h+=painelIndividual(sel);
  h+='<h5 class="vc-div-titulo-lista">👤 Sessões de clientes</h5>';
  h+=cli.length?cli.slice(0,30).map(cartaoSessao).join(''):'<p>Nenhum cliente pelo link ainda. Divulgue com o link abaixo.</p>';
  h+='<h5 class="vc-div-titulo-lista">⛑️ Sessões de profissionais</h5>';
  h+=pro.length?pro.slice(0,30).map(cartaoSessao).join(''):'<p>Nenhum profissional pelo link ainda.</p>';
  return h;
}
function ligarCorpo(){
  Array.prototype.forEach.call(document.querySelectorAll('[data-div-sessao]'),function(b){
    b.onclick=function(){
      selecionada=b.getAttribute('data-div-sessao');
      document.getElementById('vc-div-corpo').innerHTML=resumo();ligarCorpo();
      var painel=document.querySelector('.vc-div-painel');
      if(painel)painel.scrollIntoView({behavior:'smooth',block:'start'});
    };
  });
  var fechar=document.getElementById('vc-div-fechar-painel');
  if(fechar)fechar.onclick=function(){selecionada='';document.getElementById('vc-div-corpo').innerHTML=resumo();ligarCorpo()};
}
function carregar(tentativa){
  var corpo=document.getElementById('vc-div-corpo');if(!corpo)return;
  var user=null;try{user=window.firebase&&firebase.auth&&firebase.auth().currentUser}catch(e){}
  if(!user){if((tentativa||0)<10){setTimeout(function(){carregar((tentativa||0)+1)},700);return}
    corpo.innerHTML='<div class="vc-div-erro">Entre como administrador/mestre para ver o monitoramento.</div>';return}
  user.getIdToken().then(function(tok){
    return fetch('/api/divulgacao',{headers:{Authorization:'Bearer '+tok}});
  }).then(function(r){if(!r.ok)throw new Error('http');return r.json()}).then(function(j){
    dados={cliques:(j&&j.cliques)||[],sessoes:(j&&j.sessoes)||[]};
    corpo.innerHTML=resumo();ligarCorpo();
    var num=document.getElementById('vc-admin-num-div');if(num)num.textContent=dados.sessoes.length;
    var sub=document.getElementById('vc-aba-div-conta');if(sub)sub.textContent='sessões nos links';
  }).catch(function(){
    corpo.innerHTML='<div class="vc-div-erro">⚠️ Não consegui ler o monitoramento agora. Toque em Atualizar monitoramento para tentar de novo.</div>';
  });
}
window.vcLigaDivulgacao=function(){
  var sel=document.getElementById('vc-div-canal');
  if(sel)sel.onchange=function(){
    document.getElementById('vc-div-link-clientes').textContent=linkDe('clientes',sel.value);
    document.getElementById('vc-div-link-profissionais').textContent=linkDe('profissionais',sel.value);
  };
  Array.prototype.forEach.call(document.querySelectorAll('[data-div-copiar]'),function(b){
    b.onclick=function(){
      var alvo=document.getElementById('vc-div-link-'+b.getAttribute('data-div-copiar'));
      var texto=alvo?alvo.textContent:'';
      function feito(){b.textContent='✅ Link copiado';setTimeout(function(){b.textContent='📋 Copiar link '+b.getAttribute('data-div-copiar')},2200)}
      if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(texto).then(feito).catch(function(){window.prompt('Copie o link:',texto)});
      else window.prompt('Copie o link:',texto);
    };
  });
  var at=document.getElementById('vc-div-atualizar');
  if(at)at.onclick=function(){document.getElementById('vc-div-corpo').textContent='Carregando acessos…';carregar(0)};
  carregar(0);
};
})();
