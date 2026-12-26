/* v134 — defeitos ao vivo v133 + print mapa celular do gerente
   (26/12/2026): horário nomeado libera na hora, mapa Brasil
   visível sem painel gigante, GPS pequeno fechável, login volta
   à origem, data inválida limpa de verdade, logo/desktop,
   profissão técnico/mecânico. Sem preço/Pix/contrato/regra. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v134');
function $(id){return document.getElementById(id)}
function norm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function rota(){return String(location.pathname||'').replace(/\/+$/,'')||'/'}

/* cache: versão nova assume sem reload manual infinito */
try{
  if('serviceWorker' in navigator&&navigator.serviceWorker.controller){
    var recarregou=false;
    navigator.serviceWorker.addEventListener('controllerchange',function(){
      if(recarregou)return;recarregou=true;
      try{if(sessionStorage.getItem('vc-sw-v134'))return;
        sessionStorage.setItem('vc-sw-v134','1')}catch(e){}
      location.reload();
    });
    navigator.serviceWorker.getRegistration().then(function(r){
      if(r)r.update().catch(function(){});
    }).catch(function(){});
  }
}catch(e){}

/* ---------- origem exata (login/mapa voltam de onde veio) ---------- */
function gravaOrigem(){
  try{sessionStorage.setItem('vc-origem-rota',rota()+'|'+Date.now())}catch(e){}
}
function leOrigem(){
  try{
    var p=String(sessionStorage.getItem('vc-origem-rota')||'').split('|');
    if((p[0]==='/agendamento'||p[0]==='/cadastro_de_profissionais'||p[0]==='/')
      &&Date.now()-Number(p[1]||0)<600000)return p[0];
  }catch(e){}
  return null;
}
document.addEventListener('click',function(e){
  var a=e.target.closest&&e.target.closest('a,button');
  if(!a)return;
  var href=a.getAttribute&&a.getAttribute('href')||'';
  var txt=norm(a.textContent);
  if(/profissionais_disponiveis/.test(href))gravaOrigem();
  if((rota()==='/agendamento'||rota()==='/cadastro_de_profissionais')
    &&(/#chat/.test(href)||txt==='perfil'||/perfil$/.test(txt)))gravaOrigem();
},true);
document.addEventListener('click',function(e){
  var b=e.target.closest&&e.target.closest(
    '#vc-mf-fechar,.v124-fechar,#vc-back,.vc-lg-voltar-topo');
  if(!b)return;
  var origem=leOrigem();
  if(!origem||origem===rota())return;
  /* fechar login/mapa: volta à origem, nunca home por engano */
  var noLogin=!!b.closest('#vc-login-tela,#vc-chat');
  var noMapa=!!b.closest('#vc-mapa-filiais-tela');
  if(!noLogin&&!noMapa)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  try{sessionStorage.removeItem('vc-origem-rota')}catch(x){}
  location.href=origem;
},true);

/* ---------- agendamento: horário, data, rascunho ---------- */
var ocupados=['equipe-viana|2027-01-05|08:00'],buscou=false;
function chaveProf(nome){
  var n=norm(nome).replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,60);
  return n?'nome-'+n:'equipe-viana';
}
function hojeSP(){
  try{return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',
    year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
  catch(e){return new Date().toISOString().slice(0,10)}
}
function agoraSP(){
  try{return new Intl.DateTimeFormat('en-GB',{timeZone:'America/Sao_Paulo',
    hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date())}
  catch(e){return '00:00'}
}
function dataOk(v){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(v||''))return false;
  var p=v.split('-'),a=+p[0],m=+p[1],d=+p[2];
  if(a<2026||a>2100||m<1||m>12||d<1||d>31)return false;
  var dt=new Date(Date.UTC(a,m-1,d));
  return dt.getUTCFullYear()===a&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d
    &&v>=hojeSP();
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
  var data=$('vc-ag-data'),hora=$('vc-ag-hora'),prof=$('vc-ag-prof');
  if(!data||!hora)return;
  buscaOcupados();
  var nome=prof?prof.value.trim():'';
  var chave=chaveProf(nome)+'|'+data.value+'|';
  var hoje=hojeSP(),agora=agoraSP();
  Array.prototype.forEach.call(hora.options,function(o){
    if(!o.value){o.disabled=false;o.textContent='Escolha';return}
    var ocupado=!!data.value&&dataOk(data.value)
      &&ocupados.indexOf(chave+o.value)>=0;
    var passada=!!data.value&&(data.value<hoje
      ||(data.value===hoje&&o.value<=agora));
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
}
function erroData(msg){
  var e=$('vc-ag-erro-data'),c=$('vc-ag-data');
  if(e){e.textContent=msg;e.hidden=false}
  if(c){c.setAttribute('aria-invalid','true');
    try{c.focus();c.scrollIntoView({block:'center',behavior:'smooth'})}catch(x){}}
}
function validaData(forcar){
  var data=$('vc-ag-data'),hora=$('vc-ag-hora');
  if(!data)return;
  limpaRascunhoInvalido();
  if(data.value&&!dataOk(data.value)){
    var passada=/^\d{4}-/.test(data.value)&&data.value<hojeSP()
      &&+data.value.slice(0,4)>=2026;
    data.value='';if(hora)hora.value='';
    limpaRascunhoInvalido();
    erroData(passada?'Essa data já passou. Escolha um dia futuro.'
      :'Data inválida. Escolha um dia no calendário.');
    aplicaHorarios();
    return;
  }
  if(data.value&&dataOk(data.value)){
    var e=$('vc-ag-erro-data');
    if(e){e.textContent='';e.hidden=true}
    data.removeAttribute('aria-invalid');
  }
  aplicaHorarios();
}
document.addEventListener('input',function(e){
  if(e.target.id==='vc-ag-prof'||e.target.id==='vc-ag-data')aplicaHorarios();
},true);
document.addEventListener('change',function(e){
  if(e.target.id==='vc-ag-data')validaData(true);
  if(e.target.id==='vc-ag-prof')aplicaHorarios();
},true);
document.addEventListener('blur',function(e){
  if(e.target.id==='vc-ag-data')validaData(true);
  if(e.target.id==='vc-ag-prof')aplicaHorarios();
},true);

/* ---------- mapa: Brasil visível, sem painel gigante ---------- */
var BRASIL=[[-33.8,-73.99],[5.3,-34.8]];
var mapaAbertoEm=0,mapaInteragiu=false,mapaEstavaAberto=false;
function telaMapa(){return $('vc-mapa-filiais-tela')}
function mapaAberto(el){
  return !!el&&el.style.display!=='none'
    &&el.offsetParent!==null||(!!el&&el.style.display!=='none'
      &&getComputedStyle(el).display!=='none');
}
function fitBrasil(el){
  if(!el||!el._map||!window.L)return;
  if(el._alvo||el._fluxoRotaAgendamento
    ||el.classList.contains('profissional-selecionado'))return;
  try{
    el._map.options.zoomSnap=0.1;
    el._map.options.zoomDelta=0.5;
    el._map.invalidateSize();
    el._map.fitBounds(window.L.latLngBounds(BRASIL),{
      paddingTopLeft:[16,124],paddingBottomRight:[16,104],
      animate:false});
  }catch(e){}
}
function gateFechavel(el){
  var gate=el.querySelector('#vc-gate-gps-cliente');
  if(gate){
    var card=gate.querySelector('.vc-gate-gps-card')||gate;
    if(!card.querySelector('.v134-gps-fechar')){
      var x=document.createElement('button');
      x.type='button';x.className='v134-gps-fechar';x.textContent='✕';
      x.setAttribute('aria-label','Fechar aviso de localização');
      x.onclick=function(){gate.remove();fitBrasil(el)};
      card.appendChild(x);
    }
    var ver=gate.querySelector('.v124-ver-brasil');
    if(ver&&!ver.__v134){ver.__v134=true;
      ver.addEventListener('click',function(){
        setTimeout(function(){fitBrasil(el)},80);
        setTimeout(function(){fitBrasil(el)},600);
      });}
  }
  var st=el.querySelector('#vc-mf-status');
  if(st&&/localiza|gps/i.test(st.textContent||'')
    &&!st.querySelector('.v134-gps-fechar')){
    st.style.position='absolute';
    var x2=document.createElement('button');
    x2.type='button';x2.className='v134-gps-fechar';x2.textContent='✕';
    x2.setAttribute('aria-label','Fechar aviso');
    x2.onclick=function(){st.style.display='none'};
    st.appendChild(x2);
  }
}
function contadorMapa(el){
  var lista=[];
  try{if(typeof window.vcMapaListaAtual==='function')
    lista=window.vcMapaListaAtual(el)||[]}catch(e){}
  if(!lista.length)lista=el._extras||[];
  var folha=el.querySelector('.vc-mp-folha p');
  var total=lista.length,disp=null;
  if(lista.length&&typeof window.statusOf==='function'){
    disp=lista.filter(function(f){
      try{return window.statusOf(f)[0]==='online'}catch(e){return false}
    }).length;
  }
  if(folha){
    var m=/(\d+)\s+profissionais com ponto no mapa[^0-9]*(\d+)\s+disponíveis/
      .exec(folha.textContent||'');
    if(m&&!total){total=+m[1];disp=+m[2]}
    else if(m&&disp!==null){
      folha.textContent=folha.textContent
        .replace(/(\d+)(\s+profissionais com ponto no mapa)/,total+'$2')
        .replace(/(\d+)(\s+disponíveis)/,disp+'$2');
    }
  }
  if(!total)return;
  var bt=el.querySelector('.v124-barra-total');
  var bd=el.querySelector('.v124-barra-disp span');
  if(bt)bt.textContent=total+(total===1?' profissional':' profissionais');
  if(bd&&disp!==null)bd.textContent=disp
    +(disp===1?' disponível agora':' disponíveis agora');
}
function verLista(el){
  var btn=el.querySelector('.v124-ver-lista');
  if(!btn||btn.__v134)return;btn.__v134=true;
  btn.addEventListener('click',function(){
    setTimeout(function(){
      el.classList.add('v124-lista-aberta');
      if(typeof window.vcPdMostraLista==='function')
        try{window.vcPdMostraLista(el)}catch(e){}
      var card=el.querySelector('#vc-mu-card,#vc-mf-card');
      if(card){
        card.style.display='block';card.style.visibility='visible';
        card.classList.add('expandido');card.scrollTop=0;
      }
      contadorMapa(el);
    },60);
  });
}
function varreMapa(){
  var el=telaMapa();
  var aberto=mapaAberto(el);
  if(aberto&&!mapaEstavaAberto){
    mapaAbertoEm=Date.now();mapaInteragiu=false;
    [60,350,900,1800,3200,5000].forEach(function(t){
      setTimeout(function(){
        if(mapaAberto(el)&&!mapaInteragiu)fitBrasil(el);
      },t);
    });
  }
  mapaEstavaAberto=aberto;
  if(!aberto)return;
  gateFechavel(el);contadorMapa(el);verLista(el);
  if(!el.__v134interacao){
    el.__v134interacao=true;
    ['pointerdown','wheel','touchstart'].forEach(function(ev){
      el.addEventListener(ev,function(e){
        if(Date.now()-mapaAbertoEm>900
          &&e.target.closest&&e.target.closest('#vc-mf-map,.leaflet-container'))
          mapaInteragiu=true;
      },{passive:true});
    });
  }
}

/* ---------- logo com espaço / profissão técnico-mecânico ---------- */
var EXTRAS=['Técnico de climatizadores','Mecânico de climatizadores',
 'Soldador','Serralheiro','Marceneiro','Impermeabilizador',
 'Desentupidor','Jardineiro','Piscineiro'];
function logoEspaco(){
  document.querySelectorAll('.vc-ag-marca,.vc-cpl-logo,.vc-cp-logo,.v124-logo')
    .forEach(function(el){
      if(el.__v134logo)return;el.__v134logo=true;
      el.innerHTML=el.innerHTML.replace(/VIANA\s*CONSTRUÇÃO/g,
        'VIANA <span>CONSTRUÇÃO</span>');
    });
}
function profissaoExtra(){
  var inp=$('vc-cp-cat');if(!inp||inp.__v134)return;inp.__v134=true;
  inp.addEventListener('input',function(){
    var q=norm(inp.value);
    var antiga=document.querySelector('.v134-lista-prof');
    if(antiga)antiga.remove();
    if(q.length<3)return;
    var achou=EXTRAS.filter(function(x){return norm(x).indexOf(q)>=0});
    if(!achou.length)return;
    var campo=inp.closest('.vc-cp-campo')||inp.parentElement;
    if(!campo)return;
    campo.style.position='relative';
    var lista=document.createElement('div');
    lista.className='v125-lista aberta v134-lista-prof';
    lista.setAttribute('role','listbox');
    achou.forEach(function(nome){
      var b=document.createElement('button');
      b.type='button';b.textContent=nome;
      b.onclick=function(){
        inp.value=nome;lista.remove();
        inp.dispatchEvent(new Event('input',{bubbles:true}));
        inp.dispatchEvent(new Event('change',{bubbles:true}));
        var erro=document.querySelector('.v125-erro-campo,.v126-erro-campo');
        if(erro&&/profissão/i.test(erro.textContent||''))erro.remove();
      };
      lista.appendChild(b);
    });
    campo.appendChild(lista);
  });
}

function varre(){
  try{
    limpaRascunhoInvalido();
    if($('vc-ag-data'))aplicaHorarios();
    varreMapa();logoEspaco();profissaoExtra();
  }catch(e){}
}
varre();
setInterval(varre,700);
if(window.MutationObserver){
  var ag=false;
  new MutationObserver(function(){
    if(ag)return;ag=true;
    setTimeout(function(){ag=false;varre()},140);
  }).observe(document.body,{childList:true,subtree:true});
}
window.__vcV134={fitBrasil:fitBrasil,aplicaHorarios:aplicaHorarios,
  validaData:validaData,contadorMapa:contadorMapa};
})();
