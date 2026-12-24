/* v86 — cliques UTM clientes/profissionais + tela do administrador/mestre */
(function(){
'use strict';
var CANAIS=[['facebook_teresina','Facebook Teresina'],['facebook_timon','Facebook Timon'],['facebook','Facebook'],['instagram','Instagram'],['threads','Threads'],['olx','OLX'],['mercado_profissional','Mercado Profissional'],['whatsapp','WhatsApp'],['google','Google'],['youtube','YouTube'],['tiktok','TikTok'],['outro','Outro']];
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function rotuloCanal(c){for(var i=0;i<CANAIS.length;i++)if(CANAIS[i][0]===c)return CANAIS[i][1];return c||'Outro'}
/* Registro do acesso: sem nome, telefone, e-mail, IP ou localização.
   Não conta aparelho do administrador (vc-nao-contar) nem reload na mesma sessão. */
try{
  var p=new URLSearchParams(location.search);
  var campanha=(p.get('utm_campaign')||'').toLowerCase();
  if((campanha==='clientes'||campanha==='profissionais')&&localStorage.getItem('vc-nao-contar')!=='1'){
    var canal=(p.get('utm_source')||'outro').toLowerCase().replace(/[^a-z0-9_]/g,'').slice(0,40)||'outro';
    var chave='vc-div-clique-'+campanha+'-'+canal+'-'+location.pathname;
    if(!sessionStorage.getItem(chave)){
      sessionStorage.setItem(chave,'1');
      fetch('/api/divulgacao',{method:'POST',headers:{'Content-Type':'application/json'},keepalive:true,
        body:JSON.stringify({campanha:campanha,canal:canal,pagina:location.pathname})}).catch(function(){});
    }
  }
}catch(e){}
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
  return '<section class="vc-div" id="vc-divulgacao"><h4>📣 Cliques da divulgação</h4>'
    +'<p>Monitora os dois links: clientes e profissionais. Sem dado pessoal de quem clicou.</p>'
    +'<div id="vc-div-corpo">Carregando cliques…</div>'+linksHtml('facebook_teresina')
    +'<button type="button" id="vc-div-atualizar">🔄 Atualizar cliques</button></section>';
};
function resumo(cliques){
  var agora=Date.now(),inicioHoje=new Date();inicioHoje.setHours(0,0,0,0);
  var hoje=inicioHoje.getTime(),sete=agora-7*24*60*60*1000;
  function conta(f){return cliques.filter(f).length}
  var porCanal={};
  cliques.forEach(function(c){porCanal[c.canal]=(porCanal[c.canal]||0)+1});
  var canais=Object.keys(porCanal).sort(function(a,b){return porCanal[b]-porCanal[a]});
  var h='<div class="vc-div-grade">'
    +'<div class="vc-div-card"><small>Clientes</small><b>'+conta(function(c){return c.campanha==='clientes'})+'</b><span>cliques no total</span></div>'
    +'<div class="vc-div-card"><small>Profissionais</small><b>'+conta(function(c){return c.campanha==='profissionais'})+'</b><span>cliques no total</span></div>'
    +'<div class="vc-div-card"><small>Hoje</small><b>'+conta(function(c){return c.criadoEm>=hoje})+'</b><span>clientes + profissionais</span></div>'
    +'<div class="vc-div-card"><small>Últimos 7 dias</small><b>'+conta(function(c){return c.criadoEm>=sete})+'</b><span>clientes + profissionais</span></div></div>'
    +'<h5 style="font-size:19px;margin:16px 0 6px">Por canal</h5>';
  h+=canais.length?canais.map(function(c){
    var cli=conta(function(x){return x.canal===c&&x.campanha==='clientes'});
    var pro=conta(function(x){return x.canal===c&&x.campanha==='profissionais'});
    return '<div class="vc-div-canal"><span>'+esc(rotuloCanal(c))+'<br><small>'+cli+' clientes • '+pro+' profissionais</small></span><b>'+porCanal[c]+'</b></div>';
  }).join(''):'<p>Nenhum clique registrado ainda. Divulgue com os links abaixo.</p>';
  h+='<h5 style="font-size:19px;margin:16px 0 6px">Últimos acessos</h5>';
  h+=cliques.length?cliques.slice(0,15).map(function(c){
    var quando=new Date(c.criadoEm||0).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'});
    return '<div class="vc-div-ultimo"><strong>'+(c.campanha==='clientes'?'👤 Cliente':'⛑️ Profissional')+' • '+esc(rotuloCanal(c.canal))+'</strong>'
      +'<small>'+esc(quando)+' • página '+esc(c.pagina||'/')+'</small></div>';
  }).join(''):'<p>Sem acessos ainda.</p>';
  return h;
}
function carregar(tentativa){
  var corpo=document.getElementById('vc-div-corpo');if(!corpo)return;
  var user=null;try{user=window.firebase&&firebase.auth&&firebase.auth().currentUser}catch(e){}
  if(!user){if((tentativa||0)<10){setTimeout(function(){carregar((tentativa||0)+1)},700);return}
    corpo.innerHTML='<div class="vc-div-erro">Entre como administrador/mestre para ver os cliques.</div>';return}
  user.getIdToken().then(function(tok){
    return fetch('/api/divulgacao',{headers:{Authorization:'Bearer '+tok}});
  }).then(function(r){if(!r.ok)throw new Error('http');return r.json()}).then(function(j){
    var cliques=(j&&j.cliques)||[];
    corpo.innerHTML=resumo(cliques);
    var num=document.getElementById('vc-admin-num-div');if(num)num.textContent=cliques.length;
    var sub=document.getElementById('vc-aba-div-conta');if(sub)sub.textContent='cliques nos links';
  }).catch(function(){
    corpo.innerHTML='<div class="vc-div-erro">⚠️ Não consegui ler os cliques agora. Toque em Atualizar cliques para tentar de novo.</div>';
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
  if(at)at.onclick=function(){document.getElementById('vc-div-corpo').textContent='Carregando cliques…';carregar(0)};
  carregar(0);
};
})();
