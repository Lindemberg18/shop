/* v95 — formato da imagem do gerente em todas as telas da rota do chat.
   Só apresentação: reorganiza os mesmos elementos/dados reais para o
   desenho (topo claro, cartão Viana, botões grandes, cartão profissional,
   banner de estado, cartão rota, campo de mensagem). Nada de conteúdo,
   preço ou regra muda; banners da conversa continuam visíveis. */
(function(){
'use strict';
var mexendo=false;
function txt(el){return el?(el.textContent||'').replace(/\s+/g,' ').trim():''}
function esc(v){return String(v==null?'':v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function arruma(){
if(mexendo)return;
var body=document.getElementById('vc-body');if(!body)return;
var box=body.closest?body.closest('.vc-box'):null;if(!box)return;
var wa=document.getElementById('vc-wa'),bar=document.getElementById('vc-wa-bar');
var marca=box.querySelector('.vc-chat-marca'),row=box.querySelector('.vc-row'),close=document.getElementById('vc-close');
if(!wa||!bar||!body.contains(wa)){
  if(close&&marca&&close.parentNode===marca&&row)row.appendChild(close);
  return;
}
mexendo=true;
try{
/* topo: centro Pedreiro em Teresina/PI + Fechar na marca */
if(marca){
  if(!marca.querySelector('.v95-topo-centro')){
    var centro=document.createElement('span');centro.className='v95-topo-centro';
    centro.textContent='Pedreiro em Teresina/PI';marca.appendChild(centro);
  }
  if(close&&close.parentNode!==marca)marca.appendChild(close);
  if(close&&txt(close)!=='× Fechar')close.textContent='× Fechar';
  var nomeMarca=marca.querySelector('.vc-chat-marca-nome');
  if(nomeMarca){
    var b=nomeMarca.querySelector('b'),small=nomeMarca.querySelector('small');
    if(b&&txt(b)!=='VIANA')b.textContent='VIANA';
    if(small&&txt(small)!=='Construção')small.textContent='Construção';
  }
}
/* cartão Viana atendimento rápido + Ouvir */
if(row){
  var ico=row.querySelector('.vc-chat-titulo-ico');
  if(ico&&!ico.querySelector('img')){
    if(window.VC_FLUXO_LOGO)ico.innerHTML='<img alt="Viana Construção" src="'+window.VC_FLUXO_LOGO+'">';
    else if(txt(ico)!=='V')ico.textContent='V';
  }
  var h2=row.querySelector('h2');
  if(h2&&txt(h2).indexOf('Viana Construção')!==0)h2.innerHTML='Viana Construção <span style="color:#f5a623" aria-hidden="true">✔</span>';
  var sub=row.querySelector('.vc-chat-titulo small');
  if(sub&&sub.getAttribute('data-v95')!=='1'){
    sub.setAttribute('data-v95','1');
    sub.innerHTML='<span class="v95-ponto">●</span> <span class="v95-atendendo">atendimento rápido</span><br>Seg a Sáb 8h às 18h';
  }
  var audio=row.querySelector('.vc-chat-audio-topo');
  if(audio&&txt(audio).indexOf('Ouvir')>=0&&audio.getAttribute('data-v95')!=='1'){
    audio.setAttribute('data-v95','1');
  }
}
/* cartão profissional: status sob a categoria, Detalhes em pílula */
var head=document.getElementById('vc-wa-head');
if(head){
  var info=head.querySelector('.vc-chat-pro-info')||head.querySelector(':scope > div:not(.vc-chat-pro-dir)');
  var status=document.getElementById('vc-wa-status');
  if(info&&status&&status.parentNode!==info)info.appendChild(status);
  if(status){
    var st=txt(status);
    if(st==='● Offline'||st==='Offline')status.textContent='● Offline';
    else if(st.indexOf('Online')>=0&&st!=='● Online')status.textContent='● Online';
  }
  var detalhes=wa.querySelector(':scope > .vc-detalhes')||head.querySelector('.vc-detalhes');
  var dir=head.querySelector('.vc-chat-pro-dir');
  if(detalhes&&dir&&detalhes.parentNode!==dir)dir.appendChild(detalhes);
  if(detalhes){
    var sum=detalhes.querySelector('summary');
    if(sum&&txt(sum)!=='Detalhes ›')sum.textContent='Detalhes ›';
  }
}
/* banner de estado depois do cartão, duas linhas igual imagem */
var chip=document.getElementById('vc-status-chip');
if(chip&&head&&chip.parentNode!==wa)wa.insertBefore(chip,head.nextSibling);
if(chip){
  var t=txt(chip);
  var chave=t.replace(/^[^A-Za-zÀ-ÿ]+/,'');
  var jaFormatado=chip.querySelector('.v95-chip-txt');
  if(!jaFormatado){
    chip.setAttribute('data-v95-chip',chave);
    var limpo=chave;
    var partes=limpo.split(' — ');
    var icone=/cancelado/i.test(limpo)?'✕':(/aguardando/i.test(limpo)?'◷':'✓');
    chip.classList.toggle('v95-cancelado',/cancelado/i.test(limpo));
    chip.innerHTML='<span class="v95-check" aria-hidden="true">'+icone+'</span><span class="v95-chip-txt"><b>'+esc(partes[0]||limpo)+'</b>'+(partes[1]?'<span>'+esc(partes.slice(1).join(' — '))+'</span>':'')+'</span>';
  }
}
/* cartão rota: selo à direita e caixa do bairro */
var mapa=document.getElementById('vc-mapa-box');
if(mapa){
  var topo=mapa.querySelector('.vc-chat-rota-topo');
  var selo=mapa.querySelector('.vc-chat-rota-status');
  if(topo&&selo&&selo.parentNode!==topo)topo.appendChild(selo);
  if(selo){
    var st2=txt(selo).replace(/^●\s*/,'');
    if(txt(selo)!==st2)selo.textContent=st2;
  }
  var msg=document.getElementById('vc-mapa-msg');
  if(msg){
    var bruto=txt(msg);
    if(msg.getAttribute('data-v95-msg')!==bruto&&bruto.indexOf('Bairro do cliente:')===0){
      msg.setAttribute('data-v95-msg',bruto);
      var resto=bruto.slice('Bairro do cliente:'.length).trim();
      var ponto=resto.indexOf('. ');
      var bairro=ponto>0?resto.slice(0,ponto):resto;
      var extra=ponto>0?resto.slice(ponto+2):'';
      msg.innerHTML='<span aria-hidden="true">📍</span> <span class="v95-bairro-rot">Bairro do cliente</span><span class="v95-bairro-nome">'+esc(bairro)+'</span>'+(extra?esc(extra.charAt(0).toLowerCase()+extra.slice(1)):'');
      msg.setAttribute('data-v95-msg',txt(msg));
    }
  }
}
}catch(e){}
mexendo=false;
}
var agendado=false;
function agenda(){
if(agendado)return;agendado=true;
setTimeout(function(){agendado=false;try{arruma()}catch(e){}},40);
}
function liga(){
var body=document.getElementById('vc-body');if(!body)return;
new MutationObserver(agenda).observe(body,{childList:true,subtree:true,characterData:true});
agenda();setInterval(agenda,900);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
})();
