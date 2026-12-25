/* v89 — Detalhes no design novo do print do gerente (24/12/2026).
   Visita técnica exata ao print; demais serviços no mesmo padrão visual
   adaptando nome, preço/unidade, descrição, equipe, material/traço/tempo,
   áudio, passo a passo, selo e serviços que combinam já existentes.
   Só apresentação: nenhum preço, texto de serviço ou ação é inventado;
   os nós originais (áudio data-speak, combinam data-goto, fechar
   data-close-detail) são movidos, não recriados. */
(function(){
'use strict';
function txt(el){return el?(el.textContent||'').replace(/\s+/g,' ').trim():''}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}

function transforma(raiz){
  if(!raiz||raiz.classList.contains('vc-v89'))return;
  var desc=raiz.querySelector('.vc-desc-completa');
  var id=desc?desc.getAttribute('data-desc-completa'):'';
  var visita=id==='visita-tecnica';
  var rota=visita||id==='manutencao-climatizador';
  var titulo=txt(raiz.querySelector('.vc-detail-head h3'));
  var icone=txt(raiz.querySelector('.vc-detail-head-icone'))||'🔨';
  if(visita)icone='🔨';
  var precoEl=raiz.querySelector('.vc-detail-preco');
  var precoTxt=precoEl?txt(precoEl.querySelector('strong')):'';
  var unTxt=precoEl?txt(precoEl.querySelector('.vc-preco-un')):'';
  var seloEl=precoEl?precoEl.querySelector('.vc-selo-mao'):null;
  var notaEl=precoEl?precoEl.querySelector('.vc-preco-nota'):null;
  var aCombinar=/^R\$\s*0,00$/.test(precoTxt);
  if(aCombinar){precoTxt='A combinar';unTxt='com o gerente';}
  var descTexto=raiz.querySelector('.vc-desc-texto');
  var equipeEl=raiz.querySelector('.vc-desc-equipe');
  var equipe=txt(equipeEl).replace(/^Equipe:\s*/,'');
  var material=raiz.querySelector('.vc-desc-material');
  var audio=raiz.querySelector('[data-speak]');
  var audioErro=raiz.querySelector('[data-audio-erro]');
  var passoTitulo=raiz.querySelector('.vc-passo-titulo');
  var etapas=raiz.querySelector('.vc-etapas');
  var comp=raiz.querySelector('.vc-comp');
  var fechar=raiz.querySelector('.vc-detail-fechar');
  var qtd=raiz.querySelector('.vc-detail-qtd');

  raiz.classList.add('vc-v89');
  raiz.innerHTML='';

  /* topo marinho: ícone + título + subtítulo (X é o fechar existente) */
  var head=el('div','vc89-head');
  head.appendChild(el('span','vc89-head-icone',esc(icone)));
  var headTxt=el('div','vc89-head-txt');
  headTxt.appendChild(el('h3','',esc(titulo)));
  headTxt.appendChild(el('p','vc89-sub',esc(visita?'Levantamento no local · Sem compromisso':(equipe||'Mão de obra · material separado'))));
  head.appendChild(headTxt);
  raiz.appendChild(head);

  var folha=el('div','vc-detail-folha vc89-folha');
  raiz.appendChild(folha);

  /* valor + selo */
  var preco=el('div','vc-detail-preco vc89-preco');
  var precoEsq=el('div','vc89-preco-esq');
  precoEsq.appendChild(el('span','vc89-preco-rotulo',esc(visita?'VALOR DA VISITA':'VALOR DO SERVIÇO')));
  var precoLinha=el('p','vc89-preco-linha');
  precoLinha.appendChild(el('strong','',esc(precoTxt)));
  if(unTxt)precoLinha.appendChild(el('span','vc-preco-un',esc(unTxt.charAt(0)==='/'?unTxt:unTxt)));
  precoEsq.appendChild(precoLinha);
  preco.appendChild(precoEsq);
  var precoDir=el('div','vc89-preco-dir');
  if(seloEl)precoDir.appendChild(seloEl);else precoDir.appendChild(el('span','vc-selo-mao','🔧 Mão de obra'));
  if(notaEl)precoDir.appendChild(notaEl);
  else if(!aCombinar)precoDir.appendChild(el('span','vc-preco-nota','material/peça separados'));
  preco.appendChild(precoDir);
  folha.appendChild(preco);
  if(qtd)folha.appendChild(qtd);

  /* descrição */
  var secDesc=el('section','vc89-sec vc89-desc');
  secDesc.appendChild(el('h4','vc89-sec-titulo','<span class="vc89-sec-icone">📄</span>Descrição'));
  if(visita){
    secDesc.appendChild(el('p','vc-desc-texto','Visita ao local para medir, fotografar, entender o serviço e montar o orçamento de mão de obra com base real.'));
  }else if(descTexto){secDesc.appendChild(descTexto);}
  if(equipeEl&&!visita)secDesc.appendChild(equipeEl);
  if(audio)secDesc.appendChild(audio);
  if(audioErro)secDesc.appendChild(audioErro);
  folha.appendChild(secDesc);

  /* como é cobrado */
  var cobrado=el('section','vc89-cobrado');
  cobrado.appendChild(el('div','vc89-cobrado-topo','<h4><span class="vc89-cobrado-icone">📍</span>Como é cobrado</h4><span class="vc89-cobrado-selo">Simples e transparente</span>'));
  var linhas=visita?[
    ['🗺️','Visita <b>R$ 3,00/km</b> pela rota'],
    ['🎯','O total fecha pela localização do cliente e pela rota calculada no chat/mapa'],
    ['👥','Escolha o profissional no mapa do chat para calcular.']
  ]:rota?[
    ['🗺️','Visita <b>base R$ 3,00/km</b> pela rota, conforme o transporte'],
    ['🎯','O orçamento do serviço fecha no chat/mapa, após a conferência'],
    ['👥','Serviço, não é venda do aparelho. Escolha o profissional no mapa do chat.']
  ]:[
    ['🗺️','<b>'+esc(aCombinar?'Valor a combinar com o gerente':precoTxt+(unTxt?' '+unTxt:''))+'</b> de mão de obra'],
    ['🎯','O total fecha pela quantidade ou medida informada na calculadora'],
    ['👥','Material/peça separados, por conta do cliente']
  ];
  linhas.forEach(function(l){
    cobrado.appendChild(el('div','vc89-cobrado-linha','<span class="vc89-cobrado-linha-icone">'+l[0]+'</span><p>'+l[1]+'</p>'));
  });
  folha.appendChild(cobrado);

  /* urgência (visita/rota) ou condições do serviço */
  var cards=el('div','vc89-cards');
  var dadosCards=(visita||rota)?[
    ['normal','◷','Normal','outro dia','Sem acréscimo ✓'],
    ['urgente','⚡','Urgente','hoje','+30%<small>sobre a taxa</small>'],
    ['emergencia','🚨','Emergência','agora','+50%<small>sobre a taxa</small>']
  ]:[
    ['normal','🔧','Mão de obra','material separado','Sem surpresa ✓'],
    ['urgente','📐','Quantidade','medida na calculadora','Total na hora'],
    ['emergencia','💳','Até 18x','obra e serviço','Consulte condições']
  ];
  dadosCards.forEach(function(c){
    cards.appendChild(el('div','vc89-card vc89-card-'+c[0],
      '<span class="vc89-card-icone">'+c[1]+'</span><strong>'+esc(c[2])+'</strong><span class="vc89-card-sub">'+esc(c[3])+'</span><span class="vc89-card-valor">'+c[4]+'</span>'));
  });
  folha.appendChild(cards);

  /* o que levar / preparar */
  var levar=el('section','vc89-sec vc89-levar');
  levar.appendChild(el('div','vc89-levar-topo','<h4 class="vc89-sec-titulo"><span class="vc89-sec-icone">📋</span>O que levar / preparar</h4><span class="vc89-levar-nota">Facilita o orçamento</span>'));
  var chips=el('div','vc89-chips');
  [['📷','Foto do local'],['📏','Medidas'],['📍','Bairro'],['🚫',visita?'Material nenhum':'Material separado']].forEach(function(c){
    chips.appendChild(el('span','vc89-chip','<span>'+c[0]+'</span>'+esc(c[1])));
  });
  levar.appendChild(chips);
  folha.appendChild(levar);

  /* Pix e agendamento */
  var pix=el('section','vc89-pix');
  pix.appendChild(el('h4','vc89-pix-titulo','<span class="vc89-pix-icone">ⓘ</span>'+(visita?'Pix e agendamento':'Pagamento e agendamento')));
  var checks=visita?[
    'Antes de gerar o Pix, agende data e horário em que estará disponível.',
    'Pix pago para aquele horário, no CNPJ da empresa.',
    'Saída só libera depois do pagamento.'
  ]:[
    'Antes de gerar o Pix, combine data e horário em que estará disponível.',
    'Pix no CNPJ da empresa, com conferência do escritório.',
    'Material/peça separados, por conta do cliente.'
  ];
  var ul=el('ul','vc89-pix-lista');
  checks.forEach(function(c){ul.appendChild(el('li','',esc(c)))});
  pix.appendChild(ul);
  pix.appendChild(el('p','vc89-pix-equipe','<span>🏢</span><span>Equipe '+(visita?'Responsável técnico/comercial':esc(equipe||'responsável'))+' da <b>Viana Construção</b>.</span>'));
  folha.appendChild(pix);

  /* material, traço e tempo */
  if(material){
    material.classList.add('vc89-material');
    folha.appendChild(material);
  }else{
    var banner=el('section','vc89-material-banner');
    banner.appendChild(el('span','vc89-material-icone','🧰'));
    var bTxt=el('div','');
    bTxt.appendChild(el('h4','','Material, traço e tempo'));
    bTxt.appendChild(el('p','',esc(visita?'Para 1 km material por conta do cliente.':'Material por conta do cliente; traço e tempo conforme o passo a passo.')));
    banner.appendChild(bTxt);
    banner.appendChild(el('span','vc89-material-arte','⛑️🧱'));
    folha.appendChild(banner);
  }

  /* passo a passo + serviços que combinam (nós originais) */
  if(passoTitulo||etapas){
    var passo=el('section','vc89-sec vc89-passo');
    if(passoTitulo)passo.appendChild(passoTitulo);
    if(etapas)passo.appendChild(etapas);
    folha.appendChild(passo);
  }
  if(comp)folha.appendChild(comp);

  /* ação principal + rodapé + voltar */
  var cta=el('button','vc89-cta','<span>'+esc(visita?'Solicitar visita técnica':(rota?'Solicitar visita pelo mapa':'Solicitar este serviço'))+'</span><span class="vc89-cta-seta">→</span>');
  cta.type='button';
  cta.addEventListener('click',function(){
    var fecharBtn=document.querySelector('#serviceDetailModal [data-close-detail]');
    if(fecharBtn)fecharBtn.click();
    setTimeout(function(){
      if(rota){
        var mapaBtn=document.querySelector('#svc-'+id+' [data-visita-chat]')||document.querySelector('[data-visita-chat]');
        if(mapaBtn){mapaBtn.click();return;}
        location.href='/profissionais_disponiveis';return;
      }
      var card=document.getElementById('svc-'+id);
      if(card){card.scrollIntoView({behavior:'smooth',block:'start'});}
      var qty=document.getElementById('qty-'+id);
      if(qty)try{qty.focus({preventScroll:true})}catch(e){}
    },80);
  });
  folha.appendChild(cta);
  folha.appendChild(el('p','vc89-rodape','🛡️ '+(visita||rota?'Valor calculado pela rota no chat/mapa':'Valor de mão de obra · material separado')));
  if(fechar)folha.appendChild(fechar);
}

function varre(){
  var raizes=document.querySelectorAll('.vc-detail-texto:not(.vc-v89)');
  for(var i=0;i<raizes.length;i++)transforma(raizes[i]);
}
var obs=new MutationObserver(function(){varre()});
function liga(){
  varre();
  obs.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
})();
