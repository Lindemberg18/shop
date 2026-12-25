/* v88 — chat igual ao print + inicial sem duplicação/corte (24/12/2026).
   - Chat exatamente igual ao print por ordem do gerente: categoria
     exibida "Pedreiro" e botão "Ver rota no mapa" também para o
     cliente, abrindo o mapa (onclick existente desenhaMapa).
   - Hero v85 inteiro (sem "Bem-vindo" embutido duplicado) e flutuante
     Flutuante fora da inicial, sem cobrir botões/formulário/rodapé/menu. */
(function(){
'use strict';
function txt(el){return el?(el.textContent||'').replace(/\s+/g,' ').trim():''}
function pedAtual(){var c=window.__vcConversaAtual;return c&&c.ped?c.ped:null}
function ehCliente(){return !!window.__vcConversaAtual}
function categoriaUnica(ped){
  if(!ped)return '';
  return (ped.filialEscolhida&&ped.filialEscolhida.categoria)
    || ped.profissionalCategoria
    || (ped.profissional&&ped.profissional.categoria)
    || ped.categoria || '';
}
function bairroPro(ped){
  if(!ped)return '';
  return (ped.filialEscolhida&&ped.filialEscolhida.bairro)||ped.profissionalBairro||'';
}
function fmtKm(v){var n=Number(v);if(!isFinite(n)||n<=0)return '';return n.toFixed(1).replace('.',',')+' km'}
function fmtValor(v){var n=Number(v);if(!isFinite(n)||n<=0)return '';return 'R$ '+n.toFixed(2).replace('.',',')}

function arrumaInicial(){
  var img=document.querySelector('#inicio .vc-hero-foto');
  if(img&&img.getAttribute('src')!=='/hero-inicial-v85.webp')img.setAttribute('src','/hero-inicial-v85.webp');
  /* um Bem-vindo só: remove duplicado injetado fora do cartão */
  var h1s=document.querySelectorAll('#inicio .hero-copy h1');
  for(var i=1;i<h1s.length;i++)h1s[i].remove();
}

function arrumaChat(){
  var body=document.getElementById('vc-body');
  var wa=document.getElementById('vc-wa'),bar=document.getElementById('vc-wa-bar');
  if(!body||!wa||!bar||!body.contains(wa))return;
  var ped=pedAtual(),cliente=ehCliente();

  /* topo + título + Ouvir + Fechar */
  var marca=document.querySelector('#vc-chat .vc-chat-marca');
  if(marca){
    var b=marca.querySelector('.vc-chat-marca-nome b');
    if(b&&txt(b)!=='VIANA')b.textContent='VIANA';
    var small=marca.querySelector('.vc-chat-marca-nome small');
    if(small&&txt(small)!=='Construção')small.textContent='Construção';
    var at=marca.querySelector('.vc-chat-atendendo');if(at)at.remove();
  }
  var row=document.querySelector('#vc-chat .vc-box>.vc-row');
  if(row){
    var h2=row.querySelector('h2');
    if(h2&&txt(h2).indexOf('Viana Construção')!==0)h2.innerHTML='Viana Construção <span style="color:#f5a623" aria-hidden="true">✔</span>';
    var sub=row.querySelector('.vc-chat-titulo small');
    if(sub&&txt(sub).indexOf('atendimento rápido')<0)sub.innerHTML='<span class="v95-ponto">●</span> <span class="v95-atendendo">atendimento rápido</span><br>Seg a Sáb 8h às 18h';
    var audio=row.querySelector('.vc-chat-audio-topo');
    if(audio){var rot=/⏸/.test(audio.textContent)?'⏸ Ouvir':'🔊 Ouvir';if(txt(audio)!==rot)audio.textContent=rot}
    var close=document.getElementById('vc-close');
    if(close&&txt(close)!=='× Fechar')close.textContent='× Fechar';
  }

  /* cartão profissional: categoria única + Detalhes + pill aguardando */
  var head=document.getElementById('vc-wa-head');
  if(head){
    var meta=head.querySelector('.vc-chat-pro-meta');
    if(meta&&txt(meta)!=='Pedreiro')meta.textContent='Pedreiro';
  }
  if(head){
    var det=wa.querySelector('.vc-detalhes summary');
    if(det&&det.getAttribute('data-v88')!=='1'){
      det.setAttribute('data-v88','1');
      det.innerHTML='Detalhes <span aria-hidden="true">›</span><small>termos e suporte</small>';
    }
    var chip=document.getElementById('vc-status-chip');
    if(chip&&wa&&head&&chip.parentNode!==wa)wa.insertBefore(chip,head.nextSibling);
    if(chip&&/Aguardando confirmação$/.test(txt(chip)))chip.textContent='⏳ Aguardando confirmação do profissional';
  }

  /* distância/valor/Pix do cliente — sem rota; profissional mantém rota */
  var mapa=document.getElementById('vc-mapa-box');
  if(mapa){
    var titulo=mapa.querySelector('.vc-chat-rota-tit b')||mapa.querySelector(':scope > b');
    var abrir=document.getElementById('vc-mapa-abrir');
    var msg=document.getElementById('vc-mapa-msg');
    if(cliente){
      if(titulo&&txt(titulo)!=='Rota até a casa do cliente')titulo.textContent='Rota até a casa do cliente';
      if(abrir&&txt(abrir)!=='📍 Ver rota no mapa')abrir.textContent='📍 Ver rota no mapa';
      if(msg&&msg.getAttribute('data-v88')!=='cliente'&&!(ped&&(ped.status==='cancelado'||ped.visitaStatus==='cancelada'))){
        msg.setAttribute('data-v88','cliente');
        msg.innerHTML='Aqui você vê só a distância e o valor da visita.<br>'
          +'A rota de chegada fica só no perfil do profissional.<br>'
          +'<b>Pix libera depois da confirmação.</b>';
      }
    }else{
      if(titulo&&txt(titulo)!=='Rota até a casa do cliente')titulo.textContent='Rota até a casa do cliente';
      if(abrir&&txt(abrir)!=='📍 Ver rota no mapa')abrir.textContent='📍 Ver rota no mapa';
    }
    var contrato=document.getElementById('vc-chat-contrato-btn');
    if(contrato&&txt(contrato)!=='📄 Contrato e medição')contrato.textContent='📄 Contrato e medição';
  }

  /* campo: foto, telefone, áudio, enviar (sem vídeo, igual ao print) */
  var texto=document.getElementById('vc-text');
  if(texto&&texto.placeholder!=='Digite sua mensagem...')texto.placeholder='Digite sua mensagem...';
  var video=document.getElementById('vc-ligar-video');
  if(video)video.style.display='none';
}

var agendado=false;
function arruma(){
  if(agendado)return;agendado=true;
  setTimeout(function(){agendado=false;try{arrumaInicial();arrumaChat()}catch(e){}},40);
}
function liga(){
  arruma();
  if(window.MutationObserver){
    var alvo=document.getElementById('vc-body')||document.body;
    new MutationObserver(arruma).observe(alvo,{childList:true,subtree:true});
    new MutationObserver(arruma).observe(document.body,{attributes:true,attributeFilter:['class']});
  }
  setInterval(arruma,1500);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
/* fallback mapa/cadastro se CDN/Firebase nao carregar: nunca tela branca */
  setTimeout(function(){
    try{
      var rota=/profissionais_disponiveis|cadastro_de_profissionais/.test(location.pathname+location.hash);
      if(!rota||document.querySelector('.vc-v88-fallback'))return;
      var texto=(document.body&&document.body.innerText||'').trim();
      var mapa=document.getElementById('vc-mapa-filiais-tela');
      var mapaVazio=mapa&&!mapa.querySelector('.leaflet-container')&&txt(mapa).length<40;
      if(texto.length<40||mapaVazio||!document.querySelector('.leaflet-container')){
        var d=document.createElement('div');d.className='vc-v88-fallback';
        d.innerHTML='<h2>Não consegui carregar agora</h2><p>Confira sua internet e toque em tentar de novo. A calculadora e o WhatsApp (86) 99496-9565 continuam funcionando.</p><button type="button" onclick="location.reload()">Tentar de novo</button><a href="https://wa.me/5586994969565" target="_blank" rel="noopener">Chamar no WhatsApp</a>';
        d.style.cssText='position:fixed;left:14px;right:14px;top:90px;z-index:99999;margin:0';document.body.appendChild(d);
      }
    }catch(e){}
  },6000);
window.__vcV88={categoriaUnica:categoriaUnica,arruma:arruma};
})();
