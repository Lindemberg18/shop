/* v91 — Acompanhamento da rota igual ao print do gerente (24/12/2026).
   Camada de apresentação sobre o mapa/rota existentes (#vc-mapa-uber):
   topo Viana, Voltar + título, profissional a caminho, selo GPS,
   Sua obra, Centralizar/seguir, cartão com categoria real,
   acompanhamento do Mestre de obras, tempo/distância/chegada,
   progresso e Ligar/Mensagem.
   Dados reais do pedido/tela: nome/categoria do cartão existente,
   tempo/distância/progresso calculados pela rota atual. Sem GPS ao
   vivo (consentimento), mostra distância/valor e tempo "—", sem
   inventar localização, tempo nem chegada. Endereço exato só aparece
   se o texto de destino da rota já o liberou (aceite+pagamento). */
(function(){
'use strict';
function txt(el){return el?(el.textContent||'').replace(/\s+/g,' ').trim():''}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function iniciais(nome){var p=String(nome||'').trim().split(/\s+/).filter(Boolean);if(!p.length)return'VC';return(p[0][0]+(p.length>1?p[p.length-1][0]:'')).toUpperCase()}
function pedAtual(){var c=window.__vcConversaAtual;return c&&c.ped?c.ped:null}
function gpsVivo(ov,ped){
  var loc=ped&&(ped.profissionalUltimaLocalizacao||null);
  if(loc&&loc.lat!=null&&loc.consentimento&&loc.gpsLigado!==false){
    var ts=Number(loc.atualizadoEm||loc.ultimaAtualizacaoEm||0)||0;
    if(ts&&Date.now()-ts<=120000)return true;
  }
  var t=(txt(ov.querySelector('#vc-mu-status'))+' '+txt(ov.querySelector('#vc-mu-msg'))).toLowerCase();
  return t.indexOf('gps ao vivo')>=0||t.indexOf('gps exato ativado')>=0;
}
function minutosDoEta(eta){
  var m=/(\d+)\s*min/.exec(eta);if(m)return parseInt(m[1],10);
  m=/(\d+)h(\d{2})/.exec(eta);if(m)return parseInt(m[1],10)*60+parseInt(m[2],10);
  return null;
}
function chegada(min){
  if(min==null)return'—';
  try{return new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date(Date.now()+min*60000))}
  catch(e){var d=new Date(Date.now()+min*60000);return('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
}
function monta(ov){
  if(ov.querySelector('.v91-topo'))return;
  ov.classList.add('v91-rota');
  var topo=document.createElement('div');topo.className='v91-topo';
  topo.innerHTML='<div class="v91-marca">VIANA<small>CONSTRUÇÃO</small></div><span class="v91-sino" aria-hidden="true">🔔</span>';
  ov.appendChild(topo);
  var cab=document.createElement('div');cab.className='v91-cabeca';
  cab.innerHTML='<button type="button" class="v91-voltar">‹ Voltar</button>'
    +'<div class="v91-cabeca-txt"><b>Acompanhamento da rota</b><span class="v91-sub"><i>●</i> Profissional</span></div>';
  ov.appendChild(cab);
  cab.querySelector('.v91-voltar').onclick=function(){
    var f=ov.querySelector('#vc-mu-fechar');if(f)f.click();else ov.classList.remove('aberto','rota-interna');
  };
  var gps=document.createElement('div');gps.className='v91-gps sem-gps';
  gps.innerHTML='◎ Sem GPS ao vivo<small>distância e valor da visita</small>';
  ov.appendChild(gps);
  var obra=document.createElement('div');obra.className='v91-obra';
  obra.innerHTML='<b>🏠 Sua obra</b><span class="v91-obra-end">bairro a confirmar</span>';
  ov.appendChild(obra);
  var card=ov.querySelector('#vc-mu-card');
  if(card){
    var resumo=document.createElement('div');resumo.className='v91-resumo';
    resumo.innerHTML='<div class="v91-pro"><div class="v91-ava"><span class="v91-ava-txt">VC</span><span class="v91-online"></span><span class="v91-cap" aria-hidden="true">⛑️</span></div>'
      +'<div class="v91-pro-txt"><b class="v91-nome">Profissional</b><span class="v91-cat"></span></div>'
      +'<div class="v91-mestre">● Acompanhamento do Mestre de obras</div></div>'
      +'<div class="v91-metricas"><div><b class="v91-tempo">—</b><span>para chegar</span></div>'
      +'<div><b class="v91-dist">—</b><span>de distância</span></div>'
      +'<div><b class="v91-chegada">—</b><span>Chegada prevista</span></div></div>'
      +'<div class="v91-progresso"><div class="v91-progresso-topo"><span>Progresso da rota</span><b class="v91-pct">0%</b></div>'
      +'<div class="v91-trilho"><div class="v91-barra"></div></div>'
      +'<div class="v91-estado"></div></div>'
      +'<div class="v91-acoes"><button type="button" class="v91-ligar">📞 Ligar</button>'
      +'<button type="button" class="v91-mensagem">💬 Mensagem</button></div>';
    card.insertBefore(resumo,card.firstChild);
    resumo.querySelector('.v91-ligar').onclick=function(){
      var b=document.getElementById('vc-ligar-voz');
      if(b){ov.classList.remove('aberto','rota-interna');b.click()}
    };
    resumo.querySelector('.v91-mensagem').onclick=function(){
      ov.classList.remove('aberto','rota-interna');
      var t=document.getElementById('vc-text');if(t)setTimeout(function(){t.focus()},80);
    };
  }
  var centrar=ov.querySelector('.vc-centrar');
  if(centrar){
    var sp=centrar.querySelector('span');
    if(sp)sp.textContent='Centralizar / seguir';
    centrar.setAttribute('aria-label','Centralizar e seguir o profissional');
  }
}
function atualiza(){
  var ov=document.getElementById('vc-mapa-uber');
  if(!ov||!ov.classList.contains('aberto'))return;
  monta(ov);
  var ped=pedAtual();
  var nomeEl=ov.querySelector('#vc-mu-nome')||ov.querySelector('.vc-mu-pro b');
  var nome=txt(nomeEl).replace(/\s+—\s+.*$/,'')
    ||(ped&&((ped.filialEscolhida&&ped.filialEscolhida.nome)||ped.profissionalNome))||'Profissional';
  var catEl=ov.querySelector('.vc-mu-pro span');
  var categoria=txt(catEl).replace(/^●\s*/,'');
  if(!categoria||/online|a caminho/i.test(categoria))categoria=(ped&&ped.categoria)||'Profissional Viana';
  var aceito=!ped||ped.status==='aceito';
  var pago=!!(ped&&(ped.visitaPaga===true||ped.visitaStatus==='paga'||ped.visitaStatus==='liberada'));
  var sub=ov.querySelector('.v91-sub');
  if(sub)sub.innerHTML='<i>●</i> '+esc(nome)+(aceito?' a caminho':' aguardando confirmação');
  var nomeOut=ov.querySelector('.v91-nome');if(nomeOut)nomeOut.textContent=nome;
  var catOut=ov.querySelector('.v91-cat');if(catOut)catOut.textContent='⛑️ '+categoria;
  var avaTxt=ov.querySelector('.v91-ava-txt');
  var foto=ped&&ped.profissionalFoto;
  var ava=ov.querySelector('.v91-ava');
  if(ava&&foto&&!ava.querySelector('img')){
    var img=document.createElement('img');img.src=foto;img.alt='Foto de '+nome;
    ava.insertBefore(img,ava.firstChild);if(avaTxt)avaTxt.style.display='none';
  }else if(avaTxt&&!foto){avaTxt.textContent=iniciais(nome)}
  var online=ov.querySelector('.v91-online');
  if(online)online.style.display=/online|a caminho/i.test(txt(ov.querySelector('#vc-mu-online')))||gpsVivo(ov,ped)?'':'none';
  /* GPS: só "ativo" com consentimento e ponto recente */
  var vivo=gpsVivo(ov,ped);
  var gps=ov.querySelector('.v91-gps');
  if(gps){
    gps.classList.toggle('sem-gps',!vivo);
    gps.innerHTML=vivo?'◎ Profissional a caminho<small>GPS ativo</small>'
      :'◎ Sem GPS ao vivo<small>'+(aceito?'aguardando consentimento do profissional':'libera após a confirmação')+' — distância e valor da visita</small>';
  }
  /* Sua obra: destino já filtrado pela rota (bairro; rua só aceite+pagamento) */
  var distTxt=txt(ov.querySelector('#vc-mu-dist'));
  var destino='';
  var md=/destino:\s*([^•]+)/i.exec(distTxt);if(md)destino=md[1].trim();
  if(!destino&&ped)destino=[ped.bairro,ped.cidade].filter(Boolean).join(', ');
  var obraEnd=ov.querySelector('.v91-obra-end');
  if(obraEnd)obraEnd.textContent=destino||'bairro a confirmar';
  /* métricas reais da rota atual; sem cálculo, traço */
  var eta=txt(ov.querySelector('#vc-mu-eta'));
  var min=(vivo||/para chegar/i.test(eta))&&!/último ponto|aguardando/i.test(eta)?minutosDoEta(eta):null;
  var tempo=ov.querySelector('.v91-tempo');
  if(tempo)tempo.textContent=min!=null?(min<60?min+' min':Math.floor(min/60)+'h'+('0'+(min%60)).slice(-2)):'—';
  var distOut=ov.querySelector('.v91-dist');
  var mkm=/([\d]+[.,][\d]+|[\d]+)\s*km/i.exec(distTxt)||/([\d]+[.,][\d]+|[\d]+)\s*km/i.exec(txt(ov.querySelector('#vc-mu-rota-restante')));
  if(distOut)distOut.textContent=mkm?mkm[1].replace('.',',')+' km':'—';
  var cheg=ov.querySelector('.v91-chegada');
  if(cheg)cheg.textContent=chegada(min);
  /* progresso espelha o cálculo existente */
  var pct=txt(ov.querySelector('.vc-progresso-pct'))||'0%';
  var pctOut=ov.querySelector('.v91-pct');if(pctOut)pctOut.textContent=pct;
  var barra=ov.querySelector('.v91-barra');
  if(barra)barra.style.width=(parseInt(pct,10)||0)+'%';
  var estado=ov.querySelector('.v91-estado');
  if(estado){
    var est=txt(ov.querySelector('.vc-progresso-estado'));
    var visita=txt(ov.querySelector('#vc-mu-visita'));
    var valor=/R\$\s*[\d.]+,\d{2}/.exec(visita);
    estado.textContent=(est||'')+(valor&&!vivo?' • Visita '+valor[0]:'');
  }
  var ligar=ov.querySelector('.v91-ligar');
  if(ligar){
    var temChamada=!!document.getElementById('vc-ligar-voz');
    ligar.disabled=!temChamada;
    ligar.title=temChamada?'Ligar para o profissional na conversa':'Ligação disponível dentro da conversa do pedido';
  }
}
var agendado=false;
function agenda(){
  if(agendado)return;agendado=true;
  setTimeout(function(){agendado=false;try{atualiza()}catch(e){}},60);
}
function liga(){
  agenda();
  if(window.MutationObserver)new MutationObserver(agenda).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  setInterval(agenda,2000);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vcV91={atualiza:atualiza};
})();
