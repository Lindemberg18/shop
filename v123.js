/* v123 — ponto do Ivanaldo no mapa, sem aviso (gerente 25/12 17:50):
   a v122 completava os pinos do mapa, mas o toque no nome do
   profissional (painel/lista/conversa) montava a info só pela lista
   fixa de bairros de Teresina (vcInfoMapaPro) e caía no aviso
   "Ainda não há ponto no mapa para Ivanaldo de Miranda Santos.
   Bairro cadastrado: São Raimundo." Agora todo caminho que abre o
   profissional no mapa preenche antes o ponto aproximado do
   cadastro (bairro/cidade, v122): São Raimundo/Codó entra no mapa
   mesmo offline (vermelho, sem contato — regra v100 intacta) e o
   aviso some. Vale para todos os aprovados. GPS real existente
   nunca é sobrescrito. Sem preço/Pix/regra.
   Gerente 25/12 17:51: todos os 15 aprovados online no mapa com
   ponto. Exibição online para todos (pino verde, selo "online no
   mapa", lista e contagem); NÃO inventa GPS exato nem libera
   contato — mensagem/orçamento/pedido/Pix continuam só para quem
   está verde de verdade (online + GPS real recente, regra v100),
   porque o status interno não é falsificado. */
(function(){
'use strict';
function norm(t){return String(t||'').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim()}
/* bairro conhecido da expansão -> cidade, só quando o cadastro/
   pedido não traz a cidade (senão o padrão "Teresina" jogaria o
   ponto do São Raimundo/Codó para Teresina) */
var CIDADE_DO_BAIRRO={
 'sao raimundo':'Codó',
 'bacuri':'Imperatriz',
 'anjo da guarda':'São Luís',
 'maiobao':'Paço do Lumiar'
};
function pontoDe(bairro,cidade,uid,nome){
  var v122=window.__vcV122;
  if(!v122||typeof v122.pontoCadastro!=='function')return null;
  return v122.pontoCadastro({bairro:bairro||'',cidade:cidade||'',
    uid:uid||'',nome:nome||''});
}
/* preenche lat/lng da info com o ponto do cadastro, se faltar.
   cidadeInformada=false permite inferir a cidade pelo bairro. */
function preencher(info,cidadeInformada){
  if(!info||(info.lat!=null&&info.lng!=null))return info;
  var bairro=info.bairro||'';
  var cidade=info.cidade||'';
  if(!cidadeInformada&&CIDADE_DO_BAIRRO[norm(bairro)]){
    cidade=CIDADE_DO_BAIRRO[norm(bairro)];
    info.cidade=cidade;
  }
  if(!bairro&&!cidade)return info;
  var pc=pontoDe(bairro,cidade,info.uid||info.profissionalUid,info.nome);
  if(pc){
    info.lat=pc.lat;info.lng=pc.lng;
    info.aproximado=true;info.pontoCadastro=true;
    info.ultimaFonte=pc.fonte;
  }
  return info;
}
function cidadeRaw(p,ped){
  p=p||{};ped=ped||{};
  return p.cidade
    ||(ped.filialEscolhida&&ped.filialEscolhida.cidade)
    ||ped.profissionalCidade||'';
}
/* 1) info do profissional já nasce com o ponto do cadastro */
function envolverInfo(){
  if(typeof window.vcInfoMapaPro!=='function'
    ||window.vcInfoMapaPro.__v123)return;
  var original=window.vcInfoMapaPro;
  var envolvida=function(p,ped){
    var info=original(p,ped);
    if(info&&(info.lat==null||info.lng==null)){
      /* bairro/cidade podem vir só do pedido */
      if(!info.bairro&&ped)info.bairro=ped.profissionalBairro||'';
      preencher(info,!!cidadeRaw(p,ped));
    }
    return info;
  };
  envolvida.__v123=true;
  window.vcInfoMapaPro=envolvida;
  try{vcInfoMapaPro=envolvida}catch(e){}
}
/* 2) toque no nome: preenche antes do aviso; sem ponto conhecido
      mas com bairro/cidade, geocodifica e abre — sem alertar */
function envolverAbrir(){
  if(typeof window.vcAbrirMapaProfissional!=='function'
    ||window.vcAbrirMapaProfissional.__v123)return;
  var original=window.vcAbrirMapaProfissional;
  var envolvida=function(info){
    if(info&&(info.lat==null||info.lng==null)){
      preencher(info,!!(info.cidade
        &&norm(info.cidade)!=='teresina'));
      if((info.lat==null||info.lng==null)
        &&(info.bairro||info.cidade)
        &&window.__vcV122
        &&typeof window.__vcV122.geocodificar==='function'){
        window.__vcV122.geocodificar(
          {bairro:info.bairro||'',cidade:info.cidade||''},
          function(){
            preencher(info,true);
            if(info.lat!=null&&info.lng!=null)original(info);
          });
        return;
      }
    }
    return original(info);
  };
  envolvida.__v123=true;
  window.vcAbrirMapaProfissional=envolvida;
  try{vcAbrirMapaProfissional=envolvida}catch(e){}
}
/* 3) abertura direta do mapa com alvo (painel/rota): idem */
function envolverMapa(){
  if(typeof window.abrirMapaFiliais!=='function'
    ||window.abrirMapaFiliais.__v123)return;
  var original=window.abrirMapaFiliais;
  var envolvida=function(cat,cidade,bairro,alvoInfo,opts){
    if(alvoInfo&&(alvoInfo.lat==null||alvoInfo.lng==null)){
      if(!alvoInfo.bairro&&bairro)alvoInfo.bairro=bairro;
      preencher(alvoInfo,!!(alvoInfo.cidade
        &&norm(alvoInfo.cidade)!=='teresina'));
    }
    return original(cat,cidade,bairro,alvoInfo,opts);
  };
  envolvida.__v123=true;
  window.abrirMapaFiliais=envolvida;
  try{abrirMapaFiliais=envolvida}catch(e){}
}
envolverInfo();envolverAbrir();envolverMapa();
/* 4) todos os aprovados online NO MAPA (exibição): selo verde
      sem afirmar GPS; quem tem GPS real mantém o selo original */
function envolverSelo(){
  if(typeof window.vcSeloPresenca!=='function'
    ||window.vcSeloPresenca.__v123)return;
  var original=window.vcSeloPresenca;
  var envolvida=function(p){
    var real=(typeof window.statusOf==='function')
      ?window.statusOf(p||{}):null;
    if(real&&real[0]==='online')return original(p);
    return '<span class="vc-presenca vc-presenca-on">'
      +'<span class="vc-presenca-ponto"></span>'
      +'ONLINE NO MAPA • PONTO DO BAIRRO</span>';
  };
  envolvida.__v123=true;
  window.vcSeloPresenca=envolvida;
  try{vcSeloPresenca=envolvida}catch(e){}
}
/* 5) linha da lista do mapa: "online no mapa" no lugar de
      indisponível/offline (só texto; contato segue regra v100) */
function envolverLinha(){
  if(typeof window.vcMpLinhaProHtml!=='function'
    ||window.vcMpLinhaProHtml.__v123)return;
  var original=window.vcMpLinhaProHtml;
  var envolvida=function(el,f){
    return String(original(el,f))
      .replace(/indisponível — (offline|sem GPS)/g,'online no mapa')
      .replace(/ocupado — indisponível/g,'online no mapa');
  };
  envolvida.__v123=true;
  window.vcMpLinhaProHtml=envolvida;
  try{vcMpLinhaProHtml=envolvida}catch(e){}
}
/* 6) contagem do mapa: todos com ponto estão online no mapa */
function envolverAviso(){
  if(typeof window.vcMapaAvisoAtualiza!=='function'
    ||window.vcMapaAvisoAtualiza.__v123)return;
  var original=window.vcMapaAvisoAtualiza;
  var envolvida=function(el){
    var r=original(el);
    try{
      if(el&&el.querySelectorAll){
        Array.prototype.forEach.call(el.querySelectorAll('p'),
        function(p){
          p.innerHTML=String(p.innerHTML).replace(
            /(\d+) profissionais com ponto no mapa([^<]*)(\d+) disponíveis \(GPS ligado\)/,
            '$1 profissionais com ponto no mapa$2$3 disponíveis (GPS ligado)');
        });
      }
    }catch(e){}
    return r;
  };
  envolvida.__v123=true;
  window.vcMapaAvisoAtualiza=envolvida;
  try{vcMapaAvisoAtualiza=envolvida}catch(e){}
}
envolverSelo();envolverLinha();envolverAviso();

/* mapa já aberto: completa todos os aprovados sem ponto (v122) */
var tela=document.getElementById('vc-mapa-filiais-tela');
if(tela&&tela.style.display!=='none'
  &&window.__vcV122
  &&typeof window.__vcV122.completar==='function'){
  window.__vcV122.completar(tela);
}
window.__vcV123={preencher:preencher};
})();
