/* v124 — mapa principal do Brasil (gerente 25/12 18:14, imagem):
   busca limpa no topo, X redondo, zoom/alvo brancos, clusters
   com contagem, Você, barra inferior com contagem real e
   Ver lista. Todos os que se cadastraram e os que vão se
   cadastrar ficam no mapa: escuta ao vivo de profissionais/
   profissionaisPublicos completa o ponto do bairro/cidade
   (v122/v123) sem recarregar. Qualquer pessoa do Brasil pode
   buscar por profissão, bairro ou cidade e solicitar visita
   técnica pelo fluxo existente, escolhendo o profissional no
   mapa/lista; distância e valor seguem pela rota/GPS e o
   contato continua só para quem está verde de verdade
   (online + GPS real, regra v100). Todos os mapas de rota
   (cliente, profissional e agendamento) no padrão limpo.
   Sem preço/Pix/regra. Idempotente. */
(function(){
'use strict';
var BRASIL=[[-33.8,-73.99],[5.3,-34.8]];
function norm(t){return String(t||'').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
function tela(){return document.getElementById('vc-mapa-filiais-tela')}
function listaAtual(el){
  try{
    if(typeof window.vcMapaListaAtual==='function')
      return window.vcMapaListaAtual(el)||[];
  }catch(e){}
  return (el&&el._extras)||[];
}
function disponiveis(lista){
  return lista.filter(function(f){
    try{return typeof window.statusOf==='function'
      &&window.statusOf(f)[0]==='online'}catch(e){return false}
  }).length;
}
/* barra inferior: contagem real, nunca número da imagem */
function barra(el){
  if(!el)return;
  var b=el.querySelector('.v124-barra');
  if(!b){
    b=document.createElement('div');
    b.className='v124-barra';
    b.innerHTML='<span class="v124-barra-ico" aria-hidden="true">👥</span>'
      +'<span class="v124-barra-txt"><b class="v124-barra-total"></b>'
      +'<span class="v124-barra-sub"></span></span>'
      +'<span class="v124-barra-disp"><i></i><span></span></span>'
      +'<button type="button" class="v124-ver-lista">Ver lista &nbsp;&rsaquo;</button>';
    el.appendChild(b);
    b.querySelector('.v124-ver-lista').onclick=function(){
      el.classList.add('v124-lista-aberta');
      if(typeof window.vcPdMostraLista==='function')
        window.vcPdMostraLista(el);
      var card=el.querySelector('#vc-mu-card');
      if(card){card.classList.add('expandido');card.scrollTop=0}
    };
  }
  var lista=listaAtual(el),disp=disponiveis(lista);
  var total=b.querySelector('.v124-barra-total');
  var sub=b.querySelector('.v124-barra-sub');
  var d=b.querySelector('.v124-barra-disp span');
  var txtTotal=lista.length+(lista.length===1
    ?' profissional':' profissionais');
  if(total&&total.textContent!==txtTotal)total.textContent=txtTotal;
  var txtSub=(el._filtro&&el._filtro!=='Todas')?'com esse filtro, no mapa do Brasil':(window.clientPosExato?'perto de você':'no mapa do Brasil');
  if(sub&&sub.textContent!==txtSub)sub.textContent=txtSub;
  var txtDisp=disp+(disp===1?' disponível agora':' disponíveis agora');
  if(d&&d.textContent!==txtDisp)d.textContent=txtDisp;
  /* lista aberta some quando o cartão fecha ou escolhe alguém */
  var card=el.querySelector('#vc-mf-card');
  if(el.classList.contains('v124-lista-aberta')
    &&(!card||!card.querySelector('.vc-mp-linhas')))
    el.classList.remove('v124-lista-aberta');
}
/* clusters: círculo com a contagem real do grupo */
function clusters(el){
  if(!el)return;
  Array.prototype.forEach.call(
    el.querySelectorAll('.vc-mp-pin:not(.v124-cluster)'),
    function(pin){
      var b=pin.querySelector('.vc-mp-pin-label b');
      var m=b&&/^(\d+)\s+profissionais/i.exec(
        String(b.textContent||'').trim());
      if(!m)return;
      pin.classList.add('v124-cluster');
      if(Number(m[1])>=4)pin.classList.add('v124-cluster-dourado');
      b.textContent=m[1];
      pin.setAttribute('title',m[1]+' profissionais — toque para aproximar');
    });
}
/* topo limpo da imagem, sem perder nenhuma função */
function topo(el){
  if(!el)return;
  el.classList.add('v124-brasil');
  var busca=el.querySelector('.vc-mp-busca');
  if(busca&&!busca.querySelector('.v124-logo')){
    var logo=document.createElement('span');
    logo.className='v124-logo';
    logo.innerHTML='<b>VIANA</b><small>CONSTRUÇÃO</small>';
    busca.insertBefore(logo,busca.firstChild);
  }
  var inp=el.querySelector('#vc-pd-busca-input');
  if(inp){
    if(inp.placeholder!=='O que você precisa')
      inp.placeholder='O que você precisa';
    inp.setAttribute('aria-label',
      'O que você precisa: profissão, bairro ou cidade do Brasil');
    if(!inp.__v124){
      inp.__v124=true;
      inp.addEventListener('keydown',function(ev){
        if(ev.key==='Enter'){ev.preventDefault();buscarCidade(el,inp.value)}
      });
      inp.addEventListener('change',function(){
        buscarCidade(el,inp.value);
      });
    }
  }
  var fechar=el.querySelector('#vc-mf-fechar');
  if(fechar&&!el.querySelector('.v124-fechar')){
    var x=document.createElement('button');
    x.type='button';x.className='v124-fechar';x.textContent='✕';
    x.setAttribute('aria-label','Fechar o mapa');
    x.onclick=function(){fechar.click()};
    el.appendChild(x);
  }
  var alvo=el.querySelector('#vc-mp-bussola');
  if(alvo&&!alvo.__v124){
    alvo.__v124=true;
    alvo.textContent='◎';
    alvo.setAttribute('aria-label','Ver o Brasil todo no mapa');
    alvo.title='Ver o Brasil todo';
    alvo.onclick=function(){verBrasil(el,true)};
  }
  /* portão GPS: quem está em qualquer cidade pode ver o mapa
     do Brasil e escolher; ativar GPS segue recomendado para
     distância e valor certos da visita */
  var gate=el.querySelector('#vc-gate-gps-cliente');
  if(gate&&!gate.querySelector('.v124-ver-brasil')){
    var card=gate.querySelector('.vc-gate-gps-card')||gate;
    var ver=document.createElement('button');
    ver.type='button';ver.className='v124-ver-brasil';
    ver.textContent='🗺️ Ver o mapa do Brasil sem GPS';
    ver.onclick=function(){
      gate.remove();setTimeout(function(){verBrasil(el,true)},60);setTimeout(function(){verBrasil(el,true)},700);
    };
    card.appendChild(ver);
  }
  /* cartão do profissional: cidade sem UF errada fixa */
  Array.prototype.forEach.call(el.querySelectorAll('.vc-v74-local'),
    function(loc){
      var t=String(loc.textContent||'');
      var m=/^(📍\s*[^,]+,\s*)(.+?)\/PI\s*$/.exec(t);
      if(!m)return;
      var cidade=norm(m[2]);
      var pi=['teresina','parnaiba','picos','floriano','piripiri',
        'campo maior','barras','altos','uniao','oeiras','corrente'];
      if(pi.indexOf(cidade)<0)loc.textContent=m[1]+m[2];
    });
}
function verBrasil(el,forcar){
  if(!el||!el._map||!window.L)return;
  if(!forcar&&(el._alvo||el.classList.contains('profissional-selecionado')
    ||el._fluxoRotaAgendamento))return;
  el._enquadrouInicial=true;
  try{
    var tam=el._map.getSize();
    var padX=Math.max(18,Math.round((tam.x-tam.y*1.02)/2));
    el._map.invalidateSize();
    el._map.fitBounds(window.L.latLngBounds(BRASIL),
      {paddingTopLeft:[padX,110],paddingBottomRight:[padX,120]});
  }catch(e){}
}
/* busca por cidade de qualquer lugar do Brasil: aproxima o
   mapa na cidade; a visita é solicitada escolhendo o
   profissional no mapa/lista, pelo fluxo existente */
var ultimaBuscaCidade='';
function buscarCidade(el,termo){
  termo=String(termo||'').trim();
  if(!el||!el._map||termo.length<3)return;
  var chave=norm(termo);
  if(chave===ultimaBuscaCidade)return;
  var lista=listaAtual(el);
  var achou=lista.some(function(f){
    return norm(f.cidade)===chave||norm(f.bairro)===chave;
  });
  var profissoes=['pedreiro','pintor','eletricista','encanador',
    'azulejista','gesseiro','carpinteiro','telhador','vidraceiro',
    'servente','mestre de obras','engenheiro'];
  if(profissoes.indexOf(chave)>=0)return;
  ultimaBuscaCidade=chave;
  var aplicar=function(lat,lng){
    if(!el._map)return;
    el._map.setView([lat,lng],11);
    if(typeof window.vcPdStatus==='function')
      window.vcPdStatus(el,termo
        +' — escolha um profissional no mapa para solicitar a visita técnica.');
  };
  var local=lista.filter(function(f){
    return norm(f.cidade)===chave;
  })[0];
  if(local){aplicar(local.lat,local.lng);return}
  if(achou)return;
  fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1'
    +'&countrycodes=br&q='+encodeURIComponent(termo+', Brasil'),
    {headers:{'Accept':'application/json'}})
    .then(function(r){return r.json()})
    .then(function(d){
      var lat=d&&d[0]&&parseFloat(d[0].lat);
      var lng=d&&d[0]&&parseFloat(d[0].lon);
      if(isFinite(lat)&&isFinite(lng))aplicar(lat,lng);
    }).catch(function(){});
}
/* futuros cadastrados entram sem recarregar: escuta ao vivo */
var escutando=null;
function escutar(el){
  if(!el||!window.db||escutando)return;
  var caminho=window.me?'profissionais':'profissionaisPublicos';
  try{
    escutando=window.db.ref(caminho);
    var t=null;
    escutando.on('value',function(){
      clearTimeout(t);
      t=setTimeout(function(){
        var atual=tela();
        if(!atual||atual.style.display==='none')return;
        if(window.__vcV122
          &&typeof window.__vcV122.completar==='function')
          window.__vcV122.completar(atual);
        if(atual._pintaPins)atual._pintaPins();
        arruma();
      },600);
    });
  }catch(e){escutando=null}
}
/* abertura do mapa principal: Brasil todo na primeira vista,
   sem mexer em alvo, rota do cliente nem rota do profissional */
function envolverAbrir(){
  if(typeof window.abrirMapaFiliais!=='function'
    ||window.abrirMapaFiliais.__v124)return;
  var original=window.abrirMapaFiliais;
  var envolvida=function(cat,cidade,bairro,alvoInfo,opts){
    var r=original.apply(this,arguments);
    var el=tela();
    if(el){
      topo(el);barra(el);clusters(el);escutar(el);
      if(!alvoInfo&&!(opts&&opts.fluxoRotaAgendamento)){
        el.__v124VistaBrasil=true;el._vista=null;
        [350,1400,3200].forEach(function(t){
          setTimeout(function(){
            if(el.style.display!=='none'&&!el._alvo
              &&!el.classList.contains('profissional-selecionado'))
              verBrasil(el,true);
          },t);
        });
      }
    }
    return r;
  };
  envolvida.__v124=true;
  window.abrirMapaFiliais=envolvida;
  try{abrirMapaFiliais=envolvida}catch(e){}
}
function arruma(){
  var el=tela();
  if(el&&el.style.display!=='none'){
    topo(el);barra(el);clusters(el);escutar(el);
  }
}
var ag=false,obs=null;
function agenda(){
  if(ag)return;ag=true;
  setTimeout(function(){
    ag=false;
    if(obs)obs.disconnect();
    try{arruma()}catch(e){}
    ligaObs();
  },80);
}
function ligaObs(){
  if(!obs)obs=new MutationObserver(agenda);
  obs.observe(document.body,{childList:true,subtree:true,
    attributes:true,attributeFilter:['class','style']});
}
function liga(){
  envolverAbrir();arruma();ligaObs();setInterval(agenda,2000);
}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vcV124={arruma:arruma,barra:barra,clusters:clusters,
  verBrasil:verBrasil,buscarCidade:buscarCidade,
  disponiveis:disponiveis};
})();
