/* v122 — ponto automático do profissional novo (gerente 25/12 17:15):
   primeira vez que o cadastro traz cidade/bairro, o site identifica
   o lugar no mapa e deixa o ponto dele lá, mesmo offline (vermelho,
   indisponível, sem mensagem/orçamento/pedido — regra v100 intacta).
   Conectado/online com GPS consentido, o GPS real substitui o ponto
   aproximado do bairro/cidade e o cliente pode mandar mensagem.
   Vale para todos os aprovados sem ponto (ex.: Ivanaldo, São
   Raimundo/Codó; Raimundo, Bacuri/Imperatriz; Rodolfo, Anjo da
   Guarda/São Luís). Sem preço/Pix/regra. */
(function(){
'use strict';
function norm(t){return String(t||'').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
/* centros aproximados de bairro (chave bairro|cidade) */
var BAIRRO_CIDADE={
 'sao raimundo|codo':[-4.462,-43.875],
 'bacuri|imperatriz':[-5.535,-47.485],
 'anjo da guarda|sao luis':[-2.560,-44.290],
 'maiobao|paco do lumiar':[-2.540,-44.120],
 'sao cristovao|sao luis':[-2.545,-44.230],
 'cohab|sao luis':[-2.545,-44.210],
 'centro|codo':[-4.455,-43.888],
 'centro|imperatriz':[-5.526,-47.491],
 'centro|sao luis':[-2.529,-44.302],
 'centro|timon':[-5.094,-42.836]
};
/* centros aproximados de cidade PI/MA (expansão) */
var CIDADE={
 'teresina':[-5.0892,-42.8019],'timon':[-5.094,-42.836],
 'parnaiba':[-2.905,-41.774],'picos':[-7.077,-41.467],
 'floriano':[-6.768,-43.022],'piripiri':[-4.273,-41.777],
 'campo maior':[-4.827,-42.169],'barras':[-4.245,-42.294],
 'altos':[-5.037,-42.459],'uniao':[-4.585,-42.863],
 'jose de freitas':[-4.762,-42.578],'oeiras':[-7.025,-42.130],
 'sao raimundo nonato':[-9.015,-42.699],'corrente':[-10.443,-45.164],
 'bom jesus':[-9.071,-44.358],'esperantina':[-3.899,-42.232],
 'pedro ii':[-4.425,-41.459],'valenca do piaui':[-6.405,-41.747],
 'urucui':[-7.237,-44.556],'sao luis':[-2.529,-44.302],
 'imperatriz':[-5.526,-47.491],'caxias':[-4.858,-43.356],
 'codo':[-4.455,-43.888],'acailandia':[-4.947,-47.500],
 'bacabal':[-4.224,-44.791],'balsas':[-7.532,-46.035],
 'santa ines':[-3.670,-45.379],'barra do corda':[-5.506,-45.244],
 'chapadinha':[-3.741,-43.360],'paco do lumiar':[-2.525,-44.105],
 'sao jose de ribamar':[-2.562,-44.062],'pinheiro':[-2.522,-45.083],
 'pedreiras':[-4.569,-44.601],'lago da pedra':[-4.562,-45.130],
 'viana':[-3.217,-45.002],'presidente dutra':[-5.292,-44.497],
 'itapecuru mirim':[-3.392,-44.360],'rosario':[-2.940,-44.244],
 'coelho neto':[-4.256,-43.011],'coroata':[-4.129,-44.122],
 'grajau':[-5.819,-46.144],'santa luzia':[-3.954,-45.660],
 'ze doca':[-3.270,-45.654],'tutoia':[-2.763,-42.277],
 'araioses':[-2.891,-41.921]
};
var CACHE_KEY='vc122-geo-bairro-cidade-v1';
function cacheLer(){try{return JSON.parse(localStorage.getItem(CACHE_KEY)||'{}')}catch(e){return{}}}
function cacheGravar(c){try{localStorage.setItem(CACHE_KEY,JSON.stringify(c))}catch(e){}}
function jitter(chave){
  var h=0,s=String(chave||'');for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;
  return [(((h%17)-8)/8)*0.004,(((((h>>>5)%17)-8)/8)*0.004)];
}
/* ponto aproximado do cadastro: bairro|cidade > bairro Teresina >
   geocodificação guardada > centro da cidade. null se nada. */
function pontoCadastro(p){
  if(!p)return null;
  var bairro=norm(p.bairro),cidade=norm(p.cidade)||'teresina';
  var pos=null,fonte=null;
  if(bairro&&BAIRRO_CIDADE[bairro+'|'+cidade]){
    pos=BAIRRO_CIDADE[bairro+'|'+cidade];fonte='bairro-cidade';
  }else if(p.bairro&&window.BAIRROS&&window.BAIRROS[p.bairro]){
    pos=window.BAIRROS[p.bairro];fonte='bairro';
  }else{
    var c=cacheLer(),g=c[bairro+'|'+cidade]||c['|'+cidade];
    if(g&&isFinite(g[0])&&isFinite(g[1])){pos=g;fonte='bairro-cidade'}
    else if(CIDADE[cidade]){pos=CIDADE[cidade];fonte='cidade'}
  }
  if(!pos)return null;
  var j=jitter(p.uid||p.nome||(bairro+'|'+cidade));
  return{lat:Math.round((pos[0]+j[0])*10000)/10000,
         lng:Math.round((pos[1]+j[1])*10000)/10000,fonte:fonte};
}
/* geocodificação de bairro/cidade desconhecidos (OpenStreetMap),
   uma por vez, guardada no aparelho para as próximas aberturas */
var fila=[],rodando=false,pedidos={};
function geocodificar(p,aoChegar){
  var bairro=norm(p&&p.bairro),cidade=norm(p&&p.cidade);
  if(!cidade)return;
  var chave=bairro+'|'+cidade;
  if(pedidos[chave])return;pedidos[chave]=1;
  var c=cacheLer();if(c[chave])return;
  fila.push({bairro:p.bairro||'',cidade:p.cidade||'',chave:chave,cb:aoChegar});
  if(!rodando)proximo();
}
function proximo(){
  var item=fila.shift();
  if(!item){rodando=false;return}
  rodando=true;
  var consultas=[];
  if(item.bairro)consultas.push(item.bairro+', '+item.cidade+', Brasil');
  consultas.push(item.cidade+', Brasil');
  (function tenta(i){
    if(i>=consultas.length){setTimeout(proximo,1100);return}
    var url='https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=br&q='
      +encodeURIComponent(consultas[i]);
    fetch(url,{headers:{'Accept':'application/json'}}).then(function(r){return r.json()})
    .then(function(d){
      var lat=d&&d[0]&&parseFloat(d[0].lat),lng=d&&d[0]&&parseFloat(d[0].lon);
      if(isFinite(lat)&&isFinite(lng)){
        var c=cacheLer();
        c[item.chave]=[Math.round(lat*10000)/10000,Math.round(lng*10000)/10000];
        cacheGravar(c);
        if(item.cb)try{item.cb()}catch(e){}
        setTimeout(proximo,1100);
      }else tenta(i+1);
    }).catch(function(){setTimeout(proximo,1100)});
  })(0);
}
/* monta o profissional sem ponto como ponto aproximado offline;
   GPS real (ultimaLocalizacao) continua mandando quando existir */
function comoExtra(uid,pr){
  var ult=(pr.ultimaLocalizacao&&pr.ultimaLocalizacao.lat!=null)
    ?pr.ultimaLocalizacao:null;
  var pos=null,fonte=null;
  if(ult){pos=[Number(ult.lat),Number(ult.lng)];fonte='ultima'}
  else if(pr.lat!=null&&pr.lng!=null){pos=[Number(pr.lat),Number(pr.lng)];fonte='base'}
  else{
    var pc=pontoCadastro(Object.assign({},pr,{uid:uid}));
    if(pc){pos=[pc.lat,pc.lng];fonte=pc.fonte}
  }
  if(!pos||!isFinite(pos[0])||!isFinite(pos[1]))return null;
  return{uid:uid,
    nome:(typeof window.vcNomeLimpo==='function'
      ?window.vcNomeLimpo(pr.nome,pr.categoria||'Profissional')
      :(pr.nome||'Profissional')),
    categoria:pr.categoria||'Profissional',
    categorias:pr.categorias||(pr.categoria?[pr.categoria]:[]),
    servicos:pr.descricaoServicos||pr.servicos||'',
    descricaoServicos:pr.descricaoServicos||'',
    qualificacoes:pr.qualificacoes||'',especialidade:pr.especialidade||'',
    areaAtendimento:pr.areaAtendimento||'',
    bairro:pr.bairro||'',cidade:pr.cidade||'Teresina',
    lat:pos[0],lng:pos[1],aproximado:fonte!=='ultima',
    pontoCadastro:fonte!=='ultima'&&fonte!=='base',
    ultimaLat:pos[0],ultimaLng:pos[1],
    ultimaEm:ult?(ult.atualizadoEm||pr.gpsAtualizadoEm||null)
      :(pr.gpsAtualizadoEm||null),
    ultimaFonte:fonte,gpsBase:!!pr.gpsBase,
    gpsAtualizadoEm:pr.gpsAtualizadoEm||(ult?ult.atualizadoEm:null)||null,
    gpsLigado:!((ult&&ult.gpsLigado===false)||pr.gpsLigado===false),
    gpsConsentimento:!!((ult&&ult.consentimento===true)
      ||pr.gpsConsentimento===true),
    foto:(typeof window.vcFotoDe==='function'?window.vcFotoDe(pr):(pr.foto||'')),
    presenca:!!pr.presenca,statusManual:pr.statusManual||'disponivel',
    ultimoVisto:pr.ultimoVisto,galeria:pr.galeria,videos:pr.videos,
    disponibilidade:pr.disponibilidade||'',
    transporteVisita:(typeof window.vcTransporteInfo==='function'
      ?window.vcTransporteInfo(pr.transporteVisita).id
      :(pr.transporteVisita||'bicicleta')),
    avaliacao:(typeof pr.avaliacao==='number'?pr.avaliacao:null),
    avaliacoes:pr.avaliacoes||null};
}
/* completa el._extras com quem a carga original descartou por
   não ter ponto (bairro fora da lista e sem GPS) */
function completar(el){
  if(!el||!window.db)return;
  var caminho=window.me?'profissionais':'profissionaisPublicos';
  window.db.ref(caminho).once('value').then(function(snap){
    var atuais={};
    (el._extras||[]).forEach(function(f){atuais[f.uid||f.nome]=f});
    var mudou=false,extras=(el._extras||[]).slice();
    snap.forEach(function(c){
      var pr=c.val()||{};
      if(!pr.aprovado||pr.excluido||c.key===window.ADMIN_UID)return;
      if(window.me&&pr.filial)return;
      if(typeof window.vcEhTestePro==='function'&&window.vcEhTestePro(pr))return;
      try{if(typeof window.vcOculto==='function'
        &&window.vcOculto('profissionais',c.key))return}catch(e){}
      var ja=atuais[c.key];
      if(ja){
        /* GPS real novo substitui o ponto aproximado do cadastro */
        var ult=(pr.ultimaLocalizacao&&pr.ultimaLocalizacao.lat!=null)
          ?pr.ultimaLocalizacao:null;
        if(ult&&(ja.pontoCadastro||ja.ultimaFonte!=='ultima'
          ||Number(ja.ultimaLat)!==Number(ult.lat)
          ||Number(ja.ultimaLng)!==Number(ult.lng))){
          ja.lat=Number(ult.lat);ja.lng=Number(ult.lng);
          ja.ultimaLat=Number(ult.lat);ja.ultimaLng=Number(ult.lng);
          ja.ultimaFonte='ultima';ja.pontoCadastro=false;ja.aproximado=true;
          ja.ultimaEm=ult.atualizadoEm||pr.gpsAtualizadoEm||ja.ultimaEm;
          ja.gpsAtualizadoEm=pr.gpsAtualizadoEm||ult.atualizadoEm||null;
          ja.gpsLigado=!(ult.gpsLigado===false||pr.gpsLigado===false);
          ja.gpsConsentimento=!!(ult.consentimento===true
            ||pr.gpsConsentimento===true);
          ja.presenca=!!pr.presenca;ja.ultimoVisto=pr.ultimoVisto;
          mudou=true;
        }
        return;
      }
      var extra=comoExtra(c.key,pr);
      if(extra){extras.push(extra);mudou=true}
      else geocodificar(pr,function(){completar(el)});
      if(extra&&extra.pontoCadastro&&extra.ultimaFonte==='cidade')
        geocodificar(pr,function(){completar(el)});
    });
    if(mudou){
      el._extras=extras;
      if(typeof window.vcMapaAvisoAtualiza==='function')
        window.vcMapaAvisoAtualiza(el);
      if(el._pintaPins)el._pintaPins();
    }
  }).catch(function(){});
}
/* envolve a carga de extras: original primeiro, completar depois
   (e de novo quando o GPS/presença mudar, via recarga forçada) */
function envolver(){
  if(typeof window.vcMapaCarregaExtras!=='function'
    ||window.vcMapaCarregaExtras.__v122)return;
  var original=window.vcMapaCarregaExtras;
  var envolvida=function(el,forcar){
    original(el,forcar);
    var tent=0;
    var iv=setInterval(function(){
      tent++;
      if(el&&!el._carregandoExtras){clearInterval(iv);completar(el)}
      else if(tent>=40)clearInterval(iv);
    },300);
  };
  envolvida.__v122=true;
  window.vcMapaCarregaExtras=envolvida;
  try{vcMapaCarregaExtras=envolvida}catch(e){}
}
/* espelho público já nasce com o ponto do bairro/cidade:
   profissional novo aprovado entra na vitrine com ponto */
function envolverDados(){
  if(typeof window.vcDadosPublicosPro!=='function'
    ||window.vcDadosPublicosPro.__v122)return;
  var original=window.vcDadosPublicosPro;
  var envolvida=function(p){
    var d=original(p);
    if(d&&(d.lat==null||d.lng==null)){
      var pc=pontoCadastro(p||{});
      if(pc){d.lat=pc.lat;d.lng=pc.lng;d.aproximado=true;
        d.pontoCadastro=true;d.ultimaFonte=pc.fonte}
      else geocodificar(p||{},null);
    }
    return d;
  };
  envolvida.__v122=true;
  window.vcDadosPublicosPro=envolvida;
  try{vcDadosPublicosPro=envolvida}catch(e){}
}
envolver();envolverDados();
/* mapa já aberto antes desta camada: completa na hora */
var tela=document.getElementById('vc-mapa-filiais-tela');
if(tela&&tela.style.display!=='none')completar(tela);
window.__vcV122={pontoCadastro:pontoCadastro,comoExtra:comoExtra,
  completar:completar,geocodificar:geocodificar};
})();
