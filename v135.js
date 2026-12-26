/* v135 — pontos 7 a 10 (26/12/2026). Sem preço/Pix/regra. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v135');
function $(id){return document.getElementById(id)}
function norm(t){return String(t||'').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').trim()}

/* 7) código inválido: fantasma nunca fica na tela (celular/cache) */
function guardaCodigo(){
  if(String(location.pathname||'').replace(/\/+$/,'')!=='/agendamento')return;
  var cod=new URLSearchParams(location.search).get('codigo');
  if(!cod)return;
  var ov=$('vc-agendamento');if(!ov)return;
  var txt=ov.textContent||'';
  var fantasma=/Status a confirmar|Não consegui conferir o status/.test(txt)
    &&/A definir|Bairro\s*(Profissional|Código)/.test(txt.replace(/\s+/g,' '));
  var vazio=/às\s*Bairro/.test(txt.replace(/\s+/g,' '));
  if(!fantasma&&!vazio)return;
  ov.innerHTML='<div class="v135-invalido"><div class="vc-ag-card" '
    +'style="background:#fff;border-radius:18px;padding:22px">'
    +'<h1 style="color:#0A2A5E;margin:0 0 10px">Link não encontrado</h1>'
    +'<p style="font-size:16px;line-height:1.5;color:#33465f">Esse link de '
    +'agendamento não existe ou o código está errado. Confira o link ou '
    +'faça um novo agendamento.</p>'
    +'<button type="button" class="vc-ag-btn vc-ag-amarelo" id="v135-fazer">'
    +'Fazer um agendamento</button>'
    +'<button type="button" class="vc-ag-btn vc-ag-marinho" id="v135-retry">'
    +'Tentar conferir de novo</button></div></div>';
  $('v135-fazer').onclick=function(){location.href='/agendamento'};
  $('v135-retry').onclick=function(){location.reload()};
}

/* 8) visita indisponível: sem rota/distância/valor/contato */
function visitaIndisponivel(){
  var card=$('vc-ag-rota');if(!card)return;
  if(!/Indisponível agora/.test(card.textContent||''))return;
  ['vc-ag-rota-dados','vc-ag-urgencia','vc-ag-rota-local',
   'vc-ag-rota-local-msg','vc-ag-rota-chat'].forEach(function(id){
    var el=$(id);if(el)el.remove();
  });
  var lab=card.querySelector('label[for="vc-ag-urgencia"]');
  if(lab)lab.remove();
  var tit=card.querySelector('.vc-ag-rota-titulo');
  if(tit)tit.textContent='VISITA TÉCNICA';
  card.querySelectorAll('.vc-ag-rota-priv').forEach(function(p){
    if(/estimativa|distância e valor|GPS dos dois/i.test(p.textContent||'')
      &&!/não recebe/i.test(p.textContent||''))
      p.textContent='Ponto aproximado do bairro/cidade do cadastro. '
        +'Sem GPS ligado, não há rota, distância nem valor fechado.';
  });
  var fechar=$('vc-ag-rota-fechar');
  if(fechar)fechar.textContent='✕ Fechar';
}

/* 8) capacetes: espalha pinos encavalados no mesmo ponto */
function espalhaPinos(){
  var el=$('vc-mapa-filiais-tela');
  if(!el||el.style.display==='none')return;
  var grupos={};
  el.querySelectorAll('.vc-mp-pin:not(.v124-cluster)').forEach(function(pin){
    var pai=pin.closest('.leaflet-marker-icon')||pin;
    var tr=(pai.style&&pai.style.transform)||'';
    var m=/translate3d\((-?[\d.]+)px,\s*(-?[\d.]+)px/.exec(tr);
    if(!m)return;
    var chave=Math.round(+m[1]/44)+':'+Math.round(+m[2]/44);
    grupos[chave]=(grupos[chave]||0)+1;
    var i=grupos[chave]-1;
    if(i===0){pin.style.marginLeft='';pin.style.marginTop='';return}
    var ang=i*2.39996,raio=20+Math.floor(i/6)*16;
    pin.style.marginLeft=Math.round(Math.cos(ang)*raio)+'px';
    pin.style.marginTop=Math.round(Math.sin(ang)*raio)+'px';
  });
}

/* 9) últimos cadastrados: ponto bairro/cidade mesmo sem GPS */
var CIDADE={'teresina':[-5.0892,-42.8019],'timon':[-5.094,-42.836],
 'parnaiba':[-2.905,-41.774],'picos':[-7.077,-41.467],
 'floriano':[-6.768,-43.022],'sao luis':[-2.529,-44.302],
 'imperatriz':[-5.526,-47.491],'caxias':[-4.858,-43.356],
 'codo':[-4.455,-43.888],'fortaleza':[-3.727,-38.501]};
var ultimosBuscou=0;
function ultimosNoMapa(){
  var el=$('vc-mapa-filiais-tela');
  if(!el||el.style.display==='none'||!window.db)return;
  if(Date.now()-ultimosBuscou<30000)return;
  ultimosBuscou=Date.now();
  if(window.__vcV122&&window.__vcV122.completar)
    try{window.__vcV122.completar(el)}catch(e){}
  var caminho=window.me?'profissionais':'profissionaisPublicos';
  window.db.ref(caminho).once('value').then(function(snap){
    var extras=(el._extras||[]).slice(),ids={};
    extras.forEach(function(f){ids[f.uid||f.nome]=1});
    var mudou=false;
    snap.forEach(function(c){
      var pr=c.val()||{};
      if(!pr.aprovado||pr.excluido||ids[c.key])return;
      if(typeof window.vcEhTestePro==='function'&&window.vcEhTestePro(pr))return;
      var ult=(pr.ultimaLocalizacao&&pr.ultimaLocalizacao.lat!=null)
        ?pr.ultimaLocalizacao:null;
      var pos=null;
      if(ult)pos=[Number(ult.lat),Number(ult.lng)];
      else if(pr.lat!=null&&pr.lng!=null)pos=[Number(pr.lat),Number(pr.lng)];
      else{
        var base=(window.BAIRROS&&pr.bairro&&window.BAIRROS[pr.bairro])
          ||CIDADE[norm(pr.cidade)]||CIDADE['teresina'];
        var h=0,s=String(c.key);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
        pos=[base[0]+(((h%17)-8)/8)*0.004,base[1]+((((h>>>5)%17)-8)/8)*0.004];
      }
      extras.push({uid:c.key,nome:pr.nome||'Profissional',
        categoria:pr.categoria||'Profissional',
        categorias:pr.categorias||[pr.categoria||'Profissional'],
        bairro:pr.bairro||'',cidade:pr.cidade||'Teresina',
        lat:pos[0],lng:pos[1],aproximado:!ult,pontoCadastro:!ult,
        ultimaLat:pos[0],ultimaLng:pos[1],ultimaFonte:ult?'ultima':'cidade',
        gpsLigado:!!(ult&&ult.gpsLigado!==false),
        gpsConsentimento:!!(ult&&ult.consentimento===true),
        presenca:!!pr.presenca,ultimoVisto:pr.ultimoVisto,
        transporteVisita:pr.transporteVisita||'bicicleta',
        foto:pr.foto||''});
      mudou=true;
    });
    if(mudou){
      el._extras=extras;
      if(el._pintaPins)el._pintaPins();
      if(typeof window.vcMapaAvisoAtualiza==='function')
        window.vcMapaAvisoAtualiza(el);
    }
  }).catch(function(){});
}

/* 10) notificação e GPS: clique de verdade, estado na tela */
function estado(btn,msg,classe){
  var pai=btn.parentElement;if(!pai)return;
  var e=pai.querySelector('.v135-estado');
  if(!e){e=document.createElement('p');e.className='v135-estado';
    pai.appendChild(e)}
  e.className='v135-estado '+(classe||'');e.textContent=msg;
}
document.addEventListener('click',function(e){
  var btn=e.target.closest&&e.target.closest(
    '#vc-notif-btn,#vc-pro-gps-base,#vc-pro-geo');
  if(!btn)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  if(btn.id==='vc-notif-btn'){
    if(!('Notification' in window)){
      estado(btn,'Notificações não têm suporte neste aparelho/navegador. '
        +'Abra o site no navegador do celular e tente de novo.','erro');return;
    }
    estado(btn,'Pedindo permissão de notificações…');
    Notification.requestPermission().then(function(p){
      if(p==='granted'){
        btn.textContent='🔔 Notificações ativadas neste aparelho';
        estado(btn,'Notificações permitidas e ligadas neste aparelho.','ok');
        if(typeof window.vcAtivarNotificacoes==='function')
          try{window.vcAtivarNotificacoes(btn)}catch(x){}
      }else{
        btn.textContent='🔔 Ativar notificações';
        estado(btn,'Permissão negada. Libere as notificações nas '
          +'configurações do navegador/aplicativo e toque de novo.','erro');
      }
    }).catch(function(){
      estado(btn,'Não consegui pedir a permissão agora. Toque de novo.','erro');
    });
    return;
  }
  /* GPS */
  if(!navigator.geolocation){
    estado(btn,'GPS não disponível neste aparelho/navegador. Seu ponto '
      +'continua no bairro/cidade do cadastro.','erro');return;
  }
  estado(btn,'Pedindo permissão do GPS…');
  navigator.geolocation.getCurrentPosition(function(pos){
    btn.textContent='📍 GPS ligado neste aparelho';
    estado(btn,'GPS permitido e ligado (precisão de ±'
      +Math.round(pos.coords.accuracy)+' m). Seu ponto no mapa usa '
      +'a localização real enquanto estiver ligado.','ok');
    try{
      if(window.me&&window.db){
        window.db.ref('profissionais/'+window.me.uid+'/ultimaLocalizacao')
          .set({lat:pos.coords.latitude,lng:pos.coords.longitude,
            precisao:pos.coords.accuracy,consentimento:true,
            gpsLigado:true,atualizadoEm:Date.now()});
      }
    }catch(x){}
  },function(err){
    btn.textContent='📍 Ligar GPS';
    estado(btn,(err&&err.code===1
      ?'Permissão de localização negada. Libere o GPS nas configurações '
        +'do navegador/aplicativo e toque de novo.'
      :'Não consegui pegar o GPS agora. Confira se a localização do '
        +'aparelho está ligada e toque de novo.')
      +' Seu ponto continua no bairro/cidade do cadastro.','erro');
  },{enableHighAccuracy:true,timeout:20000,maximumAge:0});
},true);

/* auditoria: Enter envia cadastro com validação do botão principal */
document.addEventListener('keydown',function(e){
  if(e.key!=='Enter')return;
  var inp=e.target.closest&&e.target.closest(
    '#vc-cp-nome,#vc-cp-cat,#vc-cp-cidade,#vc-cp-bairro,#vc-cp-tel,#vc-cp-email');
  if(!inp)return;
  e.preventDefault();
  var btn=document.querySelector(
    '.vc-cp-principal,#vc-cp-enviar,.vc-cpl-principal');
  if(btn)btn.click();
},true);

function varre(){
  try{guardaCodigo();visitaIndisponivel();espalhaPinos();ultimosNoMapa()}
  catch(e){}
}
varre();setInterval(varre,900);
if(window.MutationObserver){
  var ag=false;
  new MutationObserver(function(){
    if(ag)return;ag=true;
    setTimeout(function(){ag=false;varre()},160);
  }).observe(document.body,{childList:true,subtree:true});
}
window.__vcV135={guardaCodigo:guardaCodigo,
  visitaIndisponivel:visitaIndisponivel,ultimosNoMapa:ultimosNoMapa};
})();
