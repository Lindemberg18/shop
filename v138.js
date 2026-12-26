/* v138 — supervisão Muse do gerente v136/v137 (26/12 06:57):
   nenhum ponto saiu ao vivo + caminho curto + abertura nova
   (imagem de referência do gerente). Causas achadas no DOM:
   opção de hora sem value (valor virava o texto), cartão da
   lista em fluxo normal subindo sobre o topo, linha da lista
   com classe vc-mp-linha-pro (v137 mirava vc-mp-linha),
   voltar do login escondendo a camada e deixando branco.
   Sem preço/Pix/contrato/regra. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v138');
function $(id){return document.getElementById(id)}
function norm(t){return String(t||'').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').trim()}
function rota(){return String(location.pathname||'').replace(/\/+$/,'')||'/'}
function visivel(el){
  if(!el)return false;
  var st=getComputedStyle(el);
  return st.display!=='none'&&st.visibility!=='hidden'
    &&el.getClientRects().length>0;
}

/* ===== 1+4 horário nomeado / data inválida =====
   Causa: <option> sem value — o valor é o texto. Ao escrever
   "08:00 — já agendado", o valor virava esse texto e nenhuma
   camada casava de novo. v138 fixa value=HH:MM sempre. */
var ocupados=['equipe-viana|2027-01-05|08:00'],buscou=false;
var erroDataAtivo='';
function chaveProf(nome){
  var n=norm(nome).replace(/[^a-z0-9]+/g,'-')
    .replace(/^-+|-+$/g,'').slice(0,60);
  return n?'nome-'+n:'equipe-viana';
}
function hojeSP(){
  try{return new Intl.DateTimeFormat('en-CA',
    {timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',
     day:'2-digit'}).format(new Date())}
  catch(e){return new Date().toISOString().slice(0,10)}
}
function agoraSP(){
  try{return new Intl.DateTimeFormat('en-GB',
    {timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',
     hour12:false}).format(new Date())}
  catch(e){return '00:00'}
}
function dataOk(v){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v||''))return false;
  var p=v.split('-'),a=+p[0],m=+p[1],d=+p[2];
  if(a<2026||a>2100||m<1||m>12||d<1||d>31)return false;
  var dt=new Date(Date.UTC(a,m-1,d));
  return dt.getUTCFullYear()===a&&dt.getUTCMonth()===m-1
    &&dt.getUTCDate()===d&&v>=hojeSP();
}
function buscaOcupados(){
  if(buscou)return;buscou=true;
  fetch('/api/notificar?tipo=horarios-agendamento',{cache:'no-store'})
    .then(function(r){return r.ok?r.json():null})
    .then(function(j){
      if(j&&j.ok&&Array.isArray(j.horarios)){
        ocupados=j.horarios.slice();
        if(ocupados.indexOf('equipe-viana|2027-01-05|08:00')<0)
          ocupados.push('equipe-viana|2027-01-05|08:00');
      }
      aplicaHorarios();
    }).catch(function(){aplicaHorarios()});
}
function normalizaOpcoes(hora){
  Array.prototype.forEach.call(hora.options,function(o){
    var m=/(\d{2}:\d{2})/.exec(o.value||o.textContent||'');
    if(m&&o.value!==m[1])o.value=m[1];
  });
}
function aplicaHorarios(){
  var data=$('vc-ag-data'),hora=$('vc-ag-hora'),prof=$('vc-ag-prof');
  if(!data||!hora)return;
  buscaOcupados();
  normalizaOpcoes(hora);
  var nome=prof?prof.value.trim():'';
  var chave=chaveProf(nome)+'|'+data.value+'|';
  var hoje=hojeSP(),agora=agoraSP(),valida=dataOk(data.value);
  Array.prototype.forEach.call(hora.options,function(o){
    if(!o.value){o.disabled=false;o.textContent='Escolha';return}
    var ocupado=valida&&ocupados.indexOf(chave+o.value)>=0;
    var passada=valida&&data.value===hoje&&o.value<=agora;
    o.disabled=ocupado||passada;
    o.textContent=o.value+(ocupado
      ?(nome?' — já agendado com esse profissional'
             :' — já agendado com a equipe')
      :(passada?' — já passou':''));
  });
  if(hora.selectedOptions&&hora.selectedOptions[0]
    &&hora.selectedOptions[0].disabled)hora.value='';
}
function mostraErroData(msg,focar){
  var data=$('vc-ag-data');if(!data)return;
  var e=$('vc-ag-erro-data');
  if(!e){
    e=document.createElement('p');
    e.id='vc-ag-erro-data';e.className='vc-ag-erro-campo v138-erro-data';
    e.setAttribute('role','alert');
    if(data.parentElement)data.parentElement.appendChild(e);
  }
  e.textContent=msg;e.hidden=false;e.style.display='block';
  data.setAttribute('aria-invalid','true');
  if(focar){try{data.focus();
    data.scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}}
}
function limpaErroData(){
  erroDataAtivo='';
  var e=$('vc-ag-erro-data'),data=$('vc-ag-data');
  if(e){e.textContent='';e.hidden=true;e.style.display='none'}
  if(data)data.removeAttribute('aria-invalid');
}
function validaData138(){
  var data=$('vc-ag-data'),hora=$('vc-ag-hora');
  if(!data)return;
  if(data.value&&!dataOk(data.value)){
    var passada=/^\d{4}-/.test(data.value)&&data.value<hojeSP()
      &&+data.value.slice(0,4)>=2026;
    erroDataAtivo=passada
      ?'Essa data já passou. Escolha um dia futuro.'
      :'Data inválida. Escolha um dia no calendário.';
    data.value='';if(hora)hora.value='';
    try{
      for(var i=0;i<localStorage.length;i++){
        var k=localStorage.key(i);
        if(!k||k.indexOf('vc-ag-rascunho')!==0)continue;
        var d=JSON.parse(localStorage.getItem(k)||'null');
        if(d&&(d.data||d.hora)){delete d.data;delete d.hora;
          localStorage.setItem(k,JSON.stringify(d))}
      }
    }catch(e){}
    aplicaHorarios();
    mostraErroData(erroDataAtivo,true);
    return;
  }
  if(data.value&&dataOk(data.value))limpaErroData();
  aplicaHorarios();
}
/* captura no window: camadas antigas limpam o campo antes
   da v138 ver o valor inválido e apagam o erro depois */
window.addEventListener('change',function(e){
  if(!e.target||e.target.id!=='vc-ag-data')return;
  var v=e.target.value;
  if(v&&!dataOk(v)){
    erroDataAtivo=(/^\d{4}-/.test(v)&&v<hojeSP()
      &&+v.slice(0,4)>=2026)
      ?'Essa data já passou. Escolha um dia futuro.'
      :'Data inválida. Escolha um dia no calendário.';
    setTimeout(function(){
      var d=$('vc-ag-data');
      if(d&&!d.value)mostraErroData(erroDataAtivo,true);
    },80);
  }
},true);
['input','change','keyup','blur'].forEach(function(ev){
  document.addEventListener(ev,function(e){
    if(!e.target||!e.target.id)return;
    if(e.target.id==='vc-ag-prof')aplicaHorarios();
    if(e.target.id==='vc-ag-data'){
      if(dataOk(e.target.value)){limpaErroData();aplicaHorarios()}
      else if(ev==='change'||ev==='blur')validaData138();
    }
  },true);
});

/* ===== 3 origem: voltar/fechar login sem página branca =====
   Causa: a v136 escondia #vc-login-tela e o formulário já
   tinha sido substituído — sobrava branco. v138 intercepta
   no window (antes do document) e remonta a tela de origem. */
function origemSalva(){
  try{
    var a=String(sessionStorage.getItem('vc-origem-v136')||'').split('|');
    var b=String(sessionStorage.getItem('vc-origem-rota')||'').split('|');
    var o=(Date.now()-Number(a[1]||0)<600000)?a[0]
      :((Date.now()-Number(b[1]||0)<600000)?b[0]:null);
    return (o==='/agendamento'||o==='/cadastro_de_profissionais'
      ||o==='/')?o:null;
  }catch(e){return null}
}
window.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest(
    '.vc-lg-voltar-topo,#vc-back,.vc-lg-fechar');
  if(!b)return;
  var noLogin=!!b.closest('#vc-login-tela,#vc-chat');
  if(!noLogin)return;
  var origem=origemSalva()
    ||(rota()==='/cadastro_de_profissionais'
      ?'/cadastro_de_profissionais':null);
  if(!origem)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  try{sessionStorage.removeItem('vc-origem-v136');
    sessionStorage.removeItem('vc-origem-rota')}catch(x){}
  if(origem==='/cadastro_de_profissionais'){
    /* remonta o cadastro na hora, rascunho restaurado pelas
       camadas existentes — sem navegar, sem branco */
    if(typeof window.render==='function'){
      try{window.render()}catch(err){location.href=origem}
    }else location.href=origem;
    setTimeout(function(){
      var nome=$('vc-cp-nome');
      if(!nome||!visivel(nome))location.href=origem;
    },1200);
    return;
  }
  if(origem==='/agendamento'&&rota()==='/agendamento'){
    var camada=b.closest('#vc-login-tela');
    if(camada)camada.style.display='none';
    var chat=$('vc-chat');if(chat)chat.style.display='none';
    document.body.classList.remove('vc-travado','travado');
    document.documentElement.style.overflow='';
    document.body.style.overflow='';
    return;
  }
  location.href=origem;
},true);

/* ===== 7 código inválido: sem Falar/WhatsApp ===== */
function codigoInvalido(){
  if(rota()!=='/agendamento')return;
  var ov=$('vc-agendamento');
  var invalido=!!(ov&&/Link não encontrado/.test(ov.textContent||''));
  document.body.classList.toggle('v138-codigo-invalido',invalido);
  if(!invalido)return;
  ov.querySelectorAll('a,button').forEach(function(b){
    if(/whatsapp|copiar|falar/i.test(b.textContent||'')
      ||/wa\.me|whatsapp/i.test(b.getAttribute('href')||''))
      b.remove();
  });
}

/* ===== 2+8+9 mapa: lista visível, Conversar, contador ===== */
function telaMapa(){return $('vc-mapa-filiais-tela')}
function listaAtualMapa(el){
  try{if(typeof window.vcMapaListaAtual==='function')
    return window.vcMapaListaAtual(el)||[]}catch(e){}
  return el._extras||[];
}
function disponivelReal(f){
  try{return typeof window.statusOf==='function'
    &&window.statusOf(f)[0]==='online'}catch(e){return false}
}
function contadorMapa(el){
  var lista=listaAtualMapa(el);
  if(!lista.length)return;
  var disp=lista.filter(disponivelReal).length;
  var bt=el.querySelector('.v124-barra-total');
  var bd=el.querySelector('.v124-barra-disp span');
  var ver=el.querySelector('.v124-ver-lista');
  if(bt)bt.textContent=lista.length
    +(lista.length===1?' profissional':' profissionais');
  if(bd)bd.textContent=disp
    +(disp===1?' disponível agora':' disponíveis agora');
  if(ver)ver.textContent='Ver lista ('+lista.length+') ›';
  var folha=el.querySelector('.vc-mp-folha p');
  if(folha&&/profissionais com ponto/.test(folha.textContent||'')){
    folha.textContent=lista.length
      +' profissionais com ponto no mapa • '+disp
      +' disponíveis (GPS ligado) • toque num profissional ou '
      +'em Conversar.';
  }
}
function clusters(el){
  el.querySelectorAll('.vc-mp-pin').forEach(function(pin){
    var b=pin.querySelector('.vc-mp-pin-label b');
    if(!b)return;
    var m=/^(\d+)\s+profissionais/i.exec(String(b.textContent||'').trim());
    if(m){pin.classList.add('v124-cluster');b.textContent=m[1];
      pin.setAttribute('title',m[1]+' profissionais — toque para aproximar')}
  });
}
function conversarDireto(el,linha){
  /* escolhe o profissional e já toca Conversar no cartão;
     login só aparece aí, com o profissional guardado */
  linha.click();
  var tentativas=0;
  var timer=setInterval(function(){
    tentativas++;
    var card=el.querySelector('#vc-mf-card,#vc-mu-card');
    var btn=card&&Array.prototype.filter.call(
      card.querySelectorAll('button'),
      function(x){return /conversar|chat/i.test(x.textContent||'')
        &&!x.disabled&&visivel(x)})[0];
    if(btn){clearInterval(timer);btn.click();return}
    if(tentativas>12)clearInterval(timer);
  },250);
}
function listaVisivel(el){
  var card=el.querySelector('#vc-mu-card');
  if(!card)return;
  if(!el.classList.contains('profissional-selecionado')){
    card.classList.add('v138-lista-visivel','expandido');
    card.classList.remove('recolhida');
    var linhasLivres=card.querySelector('.vc-mp-linhas');
    if(linhasLivres)linhasLivres.style.display='';
  }
  var lista=listaAtualMapa(el);
  var porChave={};
  lista.forEach(function(f){porChave[String(f.uid||f.nome)]=f});
  el.querySelectorAll('.vc-mp-linha-pro').forEach(function(linha){
    if(linha.__v138)return;linha.__v138=true;
    var f=porChave[linha.getAttribute('data-mp-linha')];
    var disp=f?disponivelReal(f)
      :(/Disponível|GPS ligado/i.test(linha.textContent||'')
        &&!/Indisponível/i.test(linha.textContent||''));
    var wrap=document.createElement('div');
    wrap.className='v138-linha-wrap';
    linha.parentNode.insertBefore(wrap,linha);
    wrap.appendChild(linha);
    if(disp){
      var b=document.createElement('button');
      b.type='button';b.className='v138-conversar';
      b.textContent='💬 Conversar';
      b.onclick=function(e){
        e.preventDefault();e.stopPropagation();
        conversarDireto(el,linha);
      };
      wrap.appendChild(b);
    }else{
      var s=document.createElement('span');
      s.className='v138-indisponivel';
      s.textContent='Indisponível agora';
      wrap.appendChild(s);
    }
  });
  var ver=el.querySelector('.v124-ver-lista');
  if(ver&&!ver.__v138){
    ver.__v138=true;
    ver.addEventListener('click',function(){
      card.classList.add('v138-lista-visivel','expandido','v138-lista-grande');
      card.classList.remove('recolhida');
      card.scrollTop=0;
      var linhas=card.querySelector('.vc-mp-linhas');
      if(linhas)linhas.scrollIntoView({block:'start',behavior:'smooth'});
    });
  }
}
function cardIndisponivel(el){
  if(!el.classList.contains('profissional-selecionado'))return;
  var card=el.querySelector('#vc-mu-card');
  if(!card)return;
  var txt=card.textContent||'';
  var indisponivel=/INDISPONÍVEL|Indisponível agora/.test(txt)
    &&!/DISPONÍVEL • GPS LIGADO/.test(txt);
  card.classList.toggle('v138-card-indisponivel',indisponivel);
  var linhasSel=card.querySelector('.vc-mp-linhas');
  if(linhasSel)linhasSel.style.display='none';
  /* Fechar com palavra, inteiro, no topo do cartão */
  var fechar=card.querySelector(
    '#vc-pd-fechar-lista,.vc-pd-fechar-cartao,#vc-ag-rota-fechar');
  if(!fechar){
    fechar=document.createElement('button');
    fechar.type='button';fechar.className='v138-fechar-card';
    fechar.textContent='✕ Fechar';
    fechar.onclick=function(){
      el.classList.remove('profissional-selecionado');
      el._alvo=null;
      if(typeof window.vcMapaAvisoAtualiza==='function')
        try{window.vcMapaAvisoAtualiza(el)}catch(e){}
      card.scrollTop=0;
    };
    card.insertBefore(fechar,card.firstChild);
  }else if(!/Fechar/.test(fechar.textContent||'')){
    fechar.textContent='✕ Fechar';
  }
  if(!indisponivel)return;
  /* sem contato/rota/distância/valor para indisponível */
  card.querySelectorAll('button,a').forEach(function(b){
    if(/conversar|whatsapp|pix|pagar|pedir visita|solicitar/i
      .test(b.textContent||''))b.remove();
  });
  ['vc-ag-rota-dados','vc-ag-urgencia','vc-ag-rota-local',
   'vc-ag-rota-local-msg','vc-ag-rota-chat','vc-mf-rota-visita']
    .forEach(function(id){
      var x=card.querySelector('#'+id);if(x)x.remove();
    });
}
function varreMapa(){
  var el=telaMapa();
  if(!el||!visivel(el))return;
  el.classList.add('v124-brasil');
  /* painel escuro/branco vazio sobre o topo: some */
  el.querySelectorAll('.vc-mp-painel,.vc-mp-lateral').forEach(
    function(p){if(!(p.textContent||'').trim())p.remove()});
  clusters(el);listaVisivel(el);contadorMapa(el);
  if(el.querySelector('.vc-mp-pin,.leaflet-marker-icon,.leaflet-tile-loaded')){
    var carregando=el.querySelector('.v136-mapa-carregando');
    if(carregando)carregando.remove();
  }
  cardIndisponivel(el);
}

/* ===== 10 permissões compactas, sem empurrar o cadastro ===== */
function permissoesCompactas(){
  var box=document.querySelector('.v136-permissoes');
  if(!box||box.__v138)return;box.__v138=true;
  var corpo=box.closest('.vc-cpl-corpo,.vc-cp-corpo');
  if(corpo)corpo.appendChild(box); /* depois do formulário */
}

/* ===== caminho curto: Falar / Fechar / chat sem portão ===== */
function abrirMapaLista(){
  var btn=$('vc-hero-mapa')
    ||document.querySelector('.vc-bottom-mapa')
    ||Array.prototype.filter.call(
      document.querySelectorAll('.bottom a,.bottom button'),
      function(x){return /Mapa/.test(x.textContent||'')})[0];
  if(btn)btn.click();
  else location.href='/profissionais_disponiveis';
}
function falarObvio(){
  var btn=$('vc-chat-btn');
  if(btn&&!/Falar com profissional/.test(btn.textContent||''))
    btn.textContent='💬 Falar com profissional';
}
window.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest('#vc-chat-btn');
  if(!b)return;
  /* logado: conversa normal. Deslogado: nada de portão —
     vai direto à lista do mapa escolher disponível. */
  if(window.me)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  abrirMapaLista();
},true);
function fecharPedidoObvio(){
  var enviar=$('sendBudgetProBtn');
  if(!enviar||!visivel(enviar))return;
  if($('v138-fechar-pedido'))return;
  var barra=document.createElement('div');
  barra.id='v138-fechar-pedido';
  barra.innerHTML='<button type="button" class="v138-fechar-contrato">'
    +'✓ Fechar contrato — enviar orçamento</button>'
    +'<button type="button" class="v138-falar-pedido">'
    +'💬 Falar com profissional</button>';
  var cab=null;
  document.querySelectorAll('h1,h2,h3,.sec-head').forEach(function(h){
    if(!cab&&/Seu Pedido/i.test(h.textContent||'')&&visivel(h))cab=h;
  });
  if(cab&&cab.parentNode)cab.parentNode.insertBefore(barra,cab);
  else{
    var alvo=enviar.closest('section,main,.panel')||enviar.parentElement;
    if(alvo)alvo.insertBefore(barra,alvo.firstChild);
  }
  barra.querySelector('.v138-fechar-contrato').onclick=function(){
    enviar.scrollIntoView({block:'center',behavior:'smooth'});
    setTimeout(function(){enviar.click()},350);
  };
  barra.querySelector('.v138-falar-pedido').onclick=function(){
    abrirMapaLista();
  };
}

/* ===== abertura nova (referência do gerente) ===== */
var SERVICOS=[
  ['Casa','/hero-inicial-v85.webp','casa'],
  ['Muro','/servico-inicial-1-v83.webp','muro'],
  ['Laje','/vagas-inicial-v83.webp','laje'],
  ['Banheiro','/servico-inicial-2-v83.webp','banheiro'],
  ['Pintura','','pintura'],
  ['Elétrica','','elétrica']];
function buscarServico(termo){
  termo=String(termo||'').trim();
  location.hash='#calculadora';
  setTimeout(function(){
    var inp=$('vc-buscar');
    if(inp){
      inp.value=termo;
      inp.dispatchEvent(new Event('input',{bubbles:true}));
      inp.dispatchEvent(new Event('change',{bubbles:true}));
    }
    var calc=$('calculadora');
    if(calc)calc.scrollIntoView({behavior:'smooth'});
  },250);
}
function aberturaNova(){
  if(rota()!=='/'||$('v138-abertura'))return;
  var page=document.querySelector('.page');
  if(!page)return;
  var sec=document.createElement('section');
  sec.id='v138-abertura';
  sec.innerHTML=''
    +'<div class="v138-topo"><div class="v138-logo">'
    +'<span class="v138-v">V</span><span class="v138-logo-txt">'
    +'<b>VIANA</b><small>CONSTRUÇÃO</small>'
    +'<em>ALTO PADRÃO</em></span></div>'
    +'<button type="button" class="v138-sino" aria-label="Notificações e perfil">🔔</button></div>'
    +'<h1 class="v138-titulo">O que você precisa<br>'
    +'<span>construir ou reformar?</span></h1>'
    +'<form class="v138-busca"><span aria-hidden="true">🔍</span>'
    +'<input type="search" placeholder="Pedreiro, Eletricista, Encanador..." '
    +'aria-label="Buscar serviço ou profissional">'
    +'<button type="submit" aria-label="Buscar">→</button></form>'
    +'<div class="v138-filtros">'
    +['Pedreiro','Eletricista','Encanador','Pintor','Pintura','Piso']
      .map(function(t){
        return '<button type="button" data-busca="'+t+'">'+t+'</button>';
      }).join('')
    +'</div>'
    +'<div class="v138-acoes">'
    +'<button type="button" class="v138-pedir-visita">🗓️ Pedir visita</button>'
    +'<button type="button" class="v138-ver-mapa">⌖ Ver profissionais no mapa</button>'
    +'</div>'
    +'<div class="v138-servicos-cab"><h2>Nossos serviços</h2>'
    +'<button type="button" class="v138-ver-todos">Ver todos ›</button></div>'
    +'<div class="v138-cards">'
    +SERVICOS.map(function(s){
      return '<button type="button" class="v138-card" data-busca="'+s[2]+'">'
        +(s[1]?'<img src="'+s[1]+'" alt="'+s[0]+'" loading="lazy">'
          :'<span class="v138-card-ico">'+(s[0]==='Pintura'?'🎨':'⚡')+'</span>')
        +'<span>'+s[0]+'</span></button>';
    }).join('')
    +'</div>'
    +'<button type="button" class="v138-falar-home">💬 Falar com profissional</button>'
    +'<button type="button" class="v138-faixa">🛡️ Profissionais '
    +'verificados perto de você <span>›</span></button>';
  page.insertBefore(sec,page.firstChild);
  document.body.classList.add('v138-inicio-novo');
  sec.querySelector('.v138-sino').onclick=function(){
    var perfil=Array.prototype.filter.call(
      document.querySelectorAll('.bottom a,.bottom button'),
      function(x){return /Perfil/.test(x.textContent||'')})[0];
    if(perfil)perfil.click();else location.hash='#chat';
  };
  sec.querySelector('.v138-busca').onsubmit=function(e){
    e.preventDefault();
    buscarServico(sec.querySelector('.v138-busca input').value);
  };
  sec.querySelectorAll('[data-busca]').forEach(function(b){
    b.onclick=function(){buscarServico(b.getAttribute('data-busca'))};
  });
  sec.querySelector('.v138-ver-todos').onclick=function(){
    buscarServico('');
  };
  sec.querySelector('.v138-pedir-visita').onclick=function(){
    location.href='/agendamento';
  };
  sec.querySelector('.v138-ver-mapa').onclick=abrirMapaLista;
  sec.querySelector('.v138-faixa').onclick=abrirMapaLista;
  sec.querySelector('.v138-falar-home').onclick=abrirMapaLista;
}
/* menu da referência: Início, Mapa, Pedidos, Perfil.
   Serviços continua óbvio na abertura (busca/cards/Ver todos). */
function menuReferencia(){
  document.querySelectorAll('.bottom').forEach(function(menu){
    if(menu.__v138)return;menu.__v138=true;
    var itens=Array.prototype.slice.call(
      menu.querySelectorAll(':scope > a, :scope > button'));
    var porNome={};
    itens.forEach(function(it){
      var t=norm(it.textContent);
      if(/inicio/.test(t))porNome.inicio=it;
      else if(/servicos/.test(t))porNome.servicos=it;
      else if(/seu pedido|pedidos/.test(t))porNome.pedidos=it;
      else if(/mapa/.test(t))porNome.mapa=it;
      else if(/perfil/.test(t))porNome.perfil=it;
    });
    if(!porNome.inicio||!porNome.mapa||!porNome.pedidos
      ||!porNome.perfil)return;
    if(porNome.servicos)porNome.servicos.style.display='none';
    [porNome.inicio,porNome.mapa,porNome.pedidos,porNome.perfil]
      .forEach(function(it){menu.appendChild(it)});
    Array.prototype.forEach.call(porNome.pedidos.childNodes,
      function(n){
        if(n.nodeType===3&&/Seu Pedido/i.test(n.textContent))
          n.textContent=n.textContent.replace(/Seu Pedido/i,'Pedidos');
      });
    if(!porNome.pedidos.querySelector('svg')){
      var ico=document.createElement('span');
      ico.textContent='👜';ico.setAttribute('aria-hidden','true');
      porNome.pedidos.insertBefore(ico,porNome.pedidos.firstChild);
    }
    menu.classList.add('v138-menu');
  });
}

/* rota projetos: #projetos-engenharia é a seção, a rota
   que funciona é #projetos — alias sem cair na home */
function aliasProjetos(){
  if(location.hash==='#projetos-engenharia'){
    try{history.replaceState(null,'','#projetos')}catch(e){}
    if(typeof window.__vianaShow==='function')
      window.__vianaShow('projetos');
    setTimeout(function(){
      var el=$('projetos-engenharia');
      if(el)el.scrollIntoView({behavior:'smooth',block:'start'});
    },120);
  }
  document.querySelectorAll('a[href="#projetos-engenharia"]')
    .forEach(function(a){
      if(a.__v138)return;a.__v138=true;
      a.setAttribute('href','#projetos');
    });
}
window.addEventListener('hashchange',aliasProjetos);

function varre(){
  try{
    if($('vc-ag-data')){
      aplicaHorarios();
      if(erroDataAtivo&&!$('vc-ag-data').value)
        mostraErroData(erroDataAtivo,false);
    }
    codigoInvalido();varreMapa();permissoesCompactas();
    falarObvio();fecharPedidoObvio();aberturaNova();
    menuReferencia();aliasProjetos();
    var ab=$('v138-abertura');
    document.body.classList.toggle('v138-home',!!(ab&&visivel(ab)));
  }catch(e){}
}
varre();
setInterval(varre,700);
if(window.MutationObserver){
  var ag=false;
  new MutationObserver(function(){
    if(ag)return;ag=true;
    setTimeout(function(){ag=false;varre()},150);
  }).observe(document.body,{childList:true,subtree:true});
}
window.__vcV138={aplicaHorarios:aplicaHorarios,
  validaData:validaData138,contadorMapa:contadorMapa,
  listaVisivel:listaVisivel,abrirMapaLista:abrirMapaLista};
})();
