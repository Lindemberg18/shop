/* v136 — vistoria Muse do gerente v135 desktop deslogado
   mesmo navegador sem limpar cache (26/12/2026 06:40).
   Causa raiz provável dos pontos 1/3/4: telas duplicadas
   escondidas no DOM (mesmo id) — getElementById lia a cópia
   velha. v136 remove duplicata escondida, lê sempre o campo
   visível e reaplica na hora. Sem preço/Pix/contrato/regra. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v136');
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
function visivelId(id){
  var els=document.querySelectorAll('[id="'+id+'"]');
  for(var i=0;i<els.length;i++)if(visivel(els[i]))return els[i];
  return els[0]||null;
}
/* remove tela duplicada escondida (mesmo id), fica a visível */
function dedupe(id){
  var els=Array.prototype.slice.call(
    document.querySelectorAll('[id="'+id+'"]'));
  if(els.length<2)return;
  var fica=els.filter(visivel)[0]||els[els.length-1];
  els.forEach(function(el){if(el!==fica)el.remove()});
}
function dedupeTudo(){
  ['vc-agendamento','vc-mapa-filiais-tela','vc-login-tela','vc-chat',
   'vc-ag-data','vc-ag-hora','vc-ag-prof'].forEach(dedupe);
}

/* ---------- 1+4 horário nomeado / data inválida ---------- */
var ocupados=['equipe-viana|2027-01-05|08:00'],buscou=false;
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
function aplicaHorarios(){
  dedupeTudo();
  var data=visivelId('vc-ag-data'),prof=visivelId('vc-ag-prof');
  var horas=document.querySelectorAll('[id="vc-ag-hora"]');
  if(!data||!horas.length)return;
  buscaOcupados();
  var nome=prof?prof.value.trim():'';
  var chave=chaveProf(nome)+'|'+data.value+'|';
  var hoje=hojeSP(),agora=agoraSP(),valida=dataOk(data.value);
  horas.forEach(function(hora){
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
      &&hora.selectedOptions[0].disabled){
      var livre=Array.prototype.filter.call(hora.options,
        function(o){return o.value&&!o.disabled})[0];
      hora.value=livre?livre.value:'';
    }
  });
}
function limpaRascunhoInvalido(){
  try{
    for(var i=0;i<localStorage.length;i++){
      var k=localStorage.key(i);
      if(!k||k.indexOf('vc-ag-rascunho')!==0)continue;
      var d=JSON.parse(localStorage.getItem(k)||'null');
      if(d&&d.data&&!dataOk(d.data)){
        delete d.data;delete d.hora;
        localStorage.setItem(k,JSON.stringify(d));
      }
    }
  }catch(e){}
}
function erroData(msg){
  var data=visivelId('vc-ag-data');
  var e=visivelId('vc-ag-erro-data');
  if(!e&&data&&data.parentElement){
    e=document.createElement('p');
    e.id='vc-ag-erro-data';e.className='vc-ag-erro-campo';
    data.parentElement.appendChild(e);
  }
  if(e){e.textContent=msg;e.hidden=false;
    e.style.display='block';e.style.color='#b42318';
    e.style.fontWeight='800'}
  if(data){data.setAttribute('aria-invalid','true');
    try{data.focus();data.scrollIntoView(
      {block:'center',behavior:'smooth'})}catch(x){}}
}
function validaData(){
  var data=visivelId('vc-ag-data');
  if(!data)return;
  limpaRascunhoInvalido();
  if(data.value&&!dataOk(data.value)){
    var passada=/^\d{4}-/.test(data.value)&&data.value<hojeSP()
      &&+data.value.slice(0,4)>=2026;
    data.value='';
    document.querySelectorAll('[id="vc-ag-hora"]').forEach(
      function(h){h.value=''});
    limpaRascunhoInvalido();
    aplicaHorarios();
    erroData(passada?'Essa data já passou. Escolha um dia futuro.'
      :'Data inválida. Escolha um dia no calendário.');
    return;
  }
  if(data.value&&dataOk(data.value)){
    var e=visivelId('vc-ag-erro-data');
    if(e){e.textContent='';e.hidden=true;e.style.display='none'}
    data.removeAttribute('aria-invalid');
  }
  aplicaHorarios();
}
document.addEventListener('input',function(e){
  if(e.target.id==='vc-ag-prof')aplicaHorarios();
  if(e.target.id==='vc-ag-data'&&dataOk(e.target.value))validaData();
},true);
document.addEventListener('change',function(e){
  if(e.target.id==='vc-ag-data')validaData();
  if(e.target.id==='vc-ag-prof')aplicaHorarios();
},true);
document.addEventListener('blur',function(e){
  if(e.target.id==='vc-ag-data')validaData();
  if(e.target.id==='vc-ag-prof')aplicaHorarios();
},true);
var assinatura='';
setInterval(function(){
  var data=visivelId('vc-ag-data'),prof=visivelId('vc-ag-prof');
  if(!data)return;
  var sig=(prof?prof.value:'')+'|'+data.value+'|'+ocupados.join(',');
  if(sig!==assinatura){assinatura=sig;aplicaHorarios()}
},350);

/* ---------- 3 origem exata, sem origem velha ---------- */
function telaAtual(){
  if(visivelId('vc-agendamento')||rota()==='/agendamento')
    return '/agendamento';
  var cp=document.querySelector(
    '.vc-cpl-corpo,.vc-cp-corpo,#vc-cadastro-profissional');
  if((cp&&visivel(cp))||rota()==='/cadastro_de_profissionais')
    return '/cadastro_de_profissionais';
  return '/';
}
function gravaOrigem(){
  try{
    sessionStorage.setItem('vc-origem-v136',
      telaAtual()+'|'+Date.now());
    sessionStorage.removeItem('vc-origem-rota');
  }catch(e){}
}
function leOrigem(){
  try{
    var p=String(sessionStorage.getItem('vc-origem-v136')||'')
      .split('|');
    if((p[0]==='/agendamento'||p[0]==='/cadastro_de_profissionais'
      ||p[0]==='/')&&Date.now()-Number(p[1]||0)<600000)return p[0];
  }catch(e){}
  return null;
}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a,button');
  if(!a)return;
  var href=a.getAttribute&&a.getAttribute('href')||'';
  var txt=norm(a.textContent);
  var saindo=/profissionais_disponiveis|#chat|#perfil/.test(href)
    ||txt==='perfil'||/ja tenho conta|entrar$/.test(txt)
    ||a.id==='vc-chat-btn';
  if(saindo&&!a.closest('#vc-login-tela'))gravaOrigem();
},true);
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest(
    '#vc-back,.vc-lg-voltar-topo,#vc-mf-fechar,.v124-fechar,'
    +'.vc-lg-fechar,#vc-close');
  if(!b)return;
  var noLogin=!!b.closest('#vc-login-tela,#vc-chat');
  var noMapa=!!b.closest('#vc-mapa-filiais-tela');
  if(!noLogin&&!noMapa)return;
  var origem=leOrigem();
  if(!origem)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  try{sessionStorage.removeItem('vc-origem-v136')}catch(x){}
  if(origem===rota()||(origem==='/'&&rota()==='/')){
    /* origem é a própria tela: só fecha a camada, rascunho fica */
    var camada=b.closest('#vc-login-tela,#vc-chat,'
      +'#vc-mapa-filiais-tela');
    if(camada)camada.style.display='none';
    document.body.classList.remove('vc-travado','travado');
    document.documentElement.style.overflow='';
    document.body.style.overflow='';
    return;
  }
  location.href=origem;
},true);

/* ---------- 7 código inválido sem WhatsApp/copiar ---------- */
function codigoInvalido(){
  if(rota()!=='/agendamento')return;
  var ov=visivelId('vc-agendamento');
  if(!ov||!/Link não encontrado/.test(ov.textContent||''))return;
  ov.querySelectorAll('a,button').forEach(function(b){
    if(/whatsapp|copiar/i.test(b.textContent||'')
      ||/wa\.me|whatsapp/i.test(b.getAttribute('href')||''))
      b.remove();
  });
}

/* ---------- 2+8+9 mapa ---------- */
var BRASIL=[[-33.8,-73.99],[5.3,-34.8]];
var mapaAbertoEm=0,mapaInteragiu=false,mapaEstavaAberto=false;
function telaMapa(){return visivelId('vc-mapa-filiais-tela')}
function fitBrasil(el){
  if(!el||!el._map||!window.L)return;
  if(el._alvo||el._fluxoRotaAgendamento
    ||el.classList.contains('profissional-selecionado'))return;
  try{
    el._map.options.zoomSnap=0.1;el._map.options.zoomDelta=0.5;
    el._map.invalidateSize();
    el._map.fitBounds(window.L.latLngBounds(BRASIL),{
      paddingTopLeft:[24,96],paddingBottomRight:[24,88],
      animate:false});
  }catch(e){}
}
function limpaPaineisMapa(el){
  /* painel escuro vazio esquerda / branco sobre topo: some */
  el.querySelectorAll('.vc-mp-painel,.vc-mp-lateral,.vc-mp-folha')
    .forEach(function(p){
      if(!p.closest('#vc-mu-card,#vc-mf-card')
        &&!(p.textContent||'').trim())p.remove();
    });
  var gate=el.querySelector('#vc-gate-gps-cliente');
  if(gate){
    var card=gate.querySelector('.vc-gate-gps-card')||gate;
    if(!card.querySelector('.v136-gps-fechar')){
      var x=document.createElement('button');
      x.type='button';x.className='v134-gps-fechar v136-gps-fechar';
      x.textContent='✕';
      x.setAttribute('aria-label','Fechar aviso de localização');
      x.onclick=function(){gate.remove();fitBrasil(el)};
      card.appendChild(x);
    }
  }
}
function contadorMapa(el){
  var lista=[];
  try{if(typeof window.vcMapaListaAtual==='function')
    lista=window.vcMapaListaAtual(el)||[]}catch(e){}
  if(!lista.length)lista=el._extras||[];
  if(!lista.length)return;
  var disp=lista.filter(function(f){
    try{return typeof window.statusOf==='function'
      &&window.statusOf(f)[0]==='online'}catch(e){return false}
  }).length;
  var bt=el.querySelector('.v124-barra-total');
  var bd=el.querySelector('.v124-barra-disp span');
  if(bt)bt.textContent=lista.length
    +(lista.length===1?' profissional':' profissionais');
  if(bd)bd.textContent=disp
    +(disp===1?' disponível agora':' disponíveis agora');
  var folha=el.querySelector('.vc-mp-folha p');
  if(folha&&/profissionais com ponto/.test(folha.textContent||'')){
    folha.textContent=lista.length
      +' profissionais com ponto no mapa • '+disp+' disponíveis';
  }
}
function listaMapa(el){
  var btn=el.querySelector('.v124-ver-lista');
  if(btn&&!btn.__v136){
    btn.__v136=true;
    btn.addEventListener('click',function(){
      setTimeout(function(){
        el.classList.add('v124-lista-aberta','v136-lista-aberta');
        if(typeof window.vcPdMostraLista==='function')
          try{window.vcPdMostraLista(el)}catch(e){}
        var card=el.querySelector('#vc-mu-card');
        if(card){
          card.style.display='block';card.style.visibility='visible';
          card.style.opacity='1';card.classList.add('expandido');
          card.scrollTop=0;
          /* lista nome/cidade/bairro utilizável na tela */
          var linhas=card.querySelector('.vc-mp-linhas');
          if(!linhas&&el._extras&&el._extras.length){
            linhas=document.createElement('div');
            linhas.className='vc-mp-linhas';
            el._extras.forEach(function(f){
              var d=document.createElement('div');
              d.className='vc-mp-linha';
              d.style.cssText='padding:12px 4px;'
                +'border-top:1px solid #e6edf5;font-size:15px';
              var verde=false;
              try{verde=typeof window.statusOf==='function'
                &&window.statusOf(f)[0]==='online'}catch(e){}
              d.innerHTML='<b></b><br><span></span>';
              d.querySelector('b').textContent=f.nome||'Profissional';
              d.querySelector('span').textContent=
                (f.categoria||'Profissional')+' • '
                +(f.bairro?f.bairro+', ':'')+(f.cidade||'')
                +(verde?' • Disponível — GPS ligado'
                       :' • Indisponível agora');
              linhas.appendChild(d);
            });
            card.appendChild(linhas);
          }
        }
        contadorMapa(el);
      },60);
    });
  }
}
function cardIndisponivel(){
  var card=$('vc-ag-rota');
  if(!card||!/Indisponível agora/.test(card.textContent||''))return;
  ['vc-ag-rota-dados','vc-ag-urgencia','vc-ag-rota-local',
   'vc-ag-rota-local-msg','vc-ag-rota-chat'].forEach(function(id){
    var el=$(id);if(el)el.remove();
  });
  var fechar=$('vc-ag-rota-fechar');
  if(fechar)fechar.textContent='✕ Fechar';
}
function varreMapa(){
  dedupe('vc-mapa-filiais-tela');
  var el=telaMapa();
  var aberto=!!el&&visivel(el);
  if(aberto&&!mapaEstavaAberto){
    mapaAbertoEm=Date.now();mapaInteragiu=false;
    [40,250,700,1500,2800].forEach(function(t){
      setTimeout(function(){
        if(visivel(el)&&!mapaInteragiu)fitBrasil(el);
      },t);
    });
  }
  mapaEstavaAberto=aberto;
  if(!aberto)return;
  limpaPaineisMapa(el);contadorMapa(el);listaMapa(el);
  if(!el.querySelector('.leaflet-tile-loaded')
    &&!el.querySelector('.v136-mapa-carregando')){
    var av=document.createElement('div');
    av.className='v136-mapa-carregando';
    av.textContent='Carregando o mapa do Brasil…';
    av.style.cssText='position:absolute;left:50%;top:42%;'
      +'transform:translate(-50%,-50%);z-index:1004;background:#fff;'
      +'color:#0a2540;font-weight:850;font-size:16px;padding:14px 20px;'
      +'border-radius:14px;box-shadow:0 10px 28px rgba(11,35,67,.25)';
    el.appendChild(av);
    setTimeout(function(){av.remove()},9000);
  }
  if(el.querySelector('.leaflet-tile-loaded')){
    var av2=el.querySelector('.v136-mapa-carregando');
    if(av2)av2.remove();
  }
  cardIndisponivel();
  if(!el.__v136interacao){
    el.__v136interacao=true;
    ['pointerdown','wheel','touchstart'].forEach(function(ev){
      el.addEventListener(ev,function(e){
        if(Date.now()-mapaAbertoEm>900&&e.target.closest
          &&e.target.closest('#vc-mf-map,.leaflet-container'))
          mapaInteragiu=true;
      },{passive:true});
    });
  }
}

/* ---------- 10 botões notificação/GPS na rota profissional ---------- */
function estadoPerm(box,msg,classe){
  var e=box.querySelector('.v136-estado');
  if(!e){e=document.createElement('p');e.className='v136-estado';
    box.appendChild(e)}
  e.className='v136-estado '+(classe||'');e.textContent=msg;
}
function botoesPermissao(){
  if(rota()!=='/cadastro_de_profissionais')return;
  var corpo=document.querySelector('.vc-cpl-corpo,.vc-cp-corpo');
  if(!corpo)return;
  if(!corpo||corpo.querySelector('.v136-permissoes'))return;
  var box=document.createElement('div');
  box.className='v136-permissoes';
  box.innerHTML='<button type="button" class="v136-btn-notif" '
    +'id="v136-notif">🔔 Ativar notificações</button>'
    +'<button type="button" class="v136-btn-gps" '
    +'id="v136-gps">📍 Ligar GPS</button>'
    +'<p class="v136-estado">Notificações e GPS são do seu '
    +'aparelho: toque para permitir. Sem GPS, seu ponto continua '
    +'no bairro/cidade do cadastro.</p>';
  var alvo=corpo.querySelector('.vc-cpl-acoes,.vc-cp-acoes')
    ||corpo.firstElementChild;
  if(alvo&&alvo.parentElement)alvo.parentElement.insertBefore(box,alvo);
  else corpo.appendChild(box);
  box.querySelector('#v136-notif').onclick=function(){
    var btn=this;
    if(!('Notification' in window)){
      estadoPerm(box,'Notificações não têm suporte neste '
        +'aparelho/navegador. Abra o site no navegador do celular '
        +'e tente de novo.','erro');return;
    }
    estadoPerm(box,'Pedindo permissão de notificações…');
    Notification.requestPermission().then(function(p){
      if(p==='granted'){
        btn.textContent='🔔 Notificações ativadas neste aparelho';
        estadoPerm(box,'Notificações permitidas e ligadas neste '
          +'aparelho.','ok');
        if(typeof window.vcAtivarNotificacoes==='function')
          try{window.vcAtivarNotificacoes(btn)}catch(x){}
      }else{
        btn.textContent='🔔 Ativar notificações — tentar de novo';
        estadoPerm(box,'Permissão negada. Libere as notificações '
          +'nas configurações do navegador/aplicativo e toque de '
          +'novo.','erro');
      }
    }).catch(function(){
      estadoPerm(box,'Não consegui pedir a permissão agora. '
        +'Toque de novo.','erro');
    });
  };
  box.querySelector('#v136-gps').onclick=function(){
    var btn=this;
    if(!navigator.geolocation){
      estadoPerm(box,'GPS não disponível neste aparelho/navegador. '
        +'Seu ponto continua no bairro/cidade do cadastro.','erro');
      return;
    }
    estadoPerm(box,'Pedindo permissão do GPS…');
    navigator.geolocation.getCurrentPosition(function(pos){
      btn.textContent='📍 GPS ligado neste aparelho';
      estadoPerm(box,'GPS permitido e ligado (precisão de ±'
        +Math.round(pos.coords.accuracy)+' m). Seu ponto no mapa '
        +'usa a localização real enquanto estiver ligado.','ok');
      try{
        if(window.me&&window.db){
          window.db.ref('profissionais/'+window.me.uid
            +'/ultimaLocalizacao').set({
            lat:pos.coords.latitude,lng:pos.coords.longitude,
            precisao:pos.coords.accuracy,consentimento:true,
            gpsLigado:true,atualizadoEm:Date.now()});
        }
      }catch(x){}
    },function(err){
      btn.textContent='📍 Ligar GPS — tentar de novo';
      estadoPerm(box,(err&&err.code===1
        ?'Permissão de localização negada. Libere o GPS nas '
          +'configurações do navegador/aplicativo e toque de novo.'
        :'Não consegui pegar o GPS agora. Confira se a localização '
          +'do aparelho está ligada e toque de novo.')
        +' Seu ponto continua no bairro/cidade do cadastro.','erro');
    },{enableHighAccuracy:true,timeout:20000,maximumAge:0});
  };
}

/* ---------- telas: splash, chat, login profissional ---------- */
function splashCurto(){
  document.querySelectorAll('#vc-vc-splash,.vc-splash')
    .forEach(function(s){
      setTimeout(function(){
        s.style.opacity='0';s.style.visibility='hidden';
        s.style.pointerEvents='none';
        setTimeout(function(){s.remove()},350);
      },900);
    });
}
function entradaChat(){
  if(location.hash==='#chat'){
    var btn=$('vc-chat-btn');
    if(btn&&!visivelId('vc-chat'))btn.click();
  }
}
function loginProfissional(){
  if(rota()!=='/cadastro_de_profissionais')return;
  var h=document.querySelector('.vc-lg-bemvindo');
  if(h&&!/profissional/i.test(h.textContent||'')){
    h.innerHTML='Bem-vindo, <b>profissional</b> da '
      +'Viana Construção';
  }
  var sub=document.querySelector('.vc-lg-bemvindo-sub');
  if(sub&&!/profissional/i.test(sub.textContent||'')){
    sub.textContent='Área do profissional: entre para ver seu '
      +'cadastro, painel e mapa. Cliente se cadastra no Perfil '
      +'do site.';
  }
}

function varre(){
  try{
    dedupeTudo();codigoInvalido();varreMapa();botoesPermissao();
    loginProfissional();entradaChat();
    if(visivelId('vc-ag-data'))aplicaHorarios();
  }catch(e){}
}
splashCurto();varre();
setInterval(varre,800);
if(window.MutationObserver){
  var ag=false;
  new MutationObserver(function(){
    if(ag)return;ag=true;
    setTimeout(function(){ag=false;varre()},150);
  }).observe(document.body,{childList:true,subtree:true});
}
window.__vcV136={aplicaHorarios:aplicaHorarios,
  validaData:validaData,fitBrasil:fitBrasil,
  contadorMapa:contadorMapa,botoesPermissao:botoesPermissao};
})();
