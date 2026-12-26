/* v140 — telas 8 Meus pedidos, 9 detalhe, 10 Seu Pedido,
   11 mapa. Dado real da tela ou vazio honesto, nada inventado.
   Sem preço novo, nenhum envio/pagamento falso. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v140');
function $(id){return document.getElementById(id)}
function norm(t){return String(t||'').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').trim()}
function visivel(el){if(!el)return false;var st=getComputedStyle(el);
  return st.display!=='none'&&st.visibility!=='hidden'&&el.getClientRects().length>0}
function moeda(v){return 'R$ '+(Number(v)||0).toLocaleString('pt-BR',
  {minimumFractionDigits:2,maximumFractionDigits:2})}
function botoes(box,lista){
  var div=document.createElement('div');div.className='v140-acoes';
  lista.forEach(function(item){
    var b=document.createElement('button');b.type='button';
    b.textContent=item[0];if(item[2])b.className=item[2];
    b.onclick=item[1];div.appendChild(b);
  });
  box.appendChild(div);return div;
}

/* 8 Meus pedidos: busca + abas filtram os cards reais */
function meusPedidos(){
  var chat=$('vc-chat');
  var raiz=(chat&&visivel(chat))?chat:document;
  var cards=Array.prototype.filter.call(
    raiz.querySelectorAll('[class*="conversa"],[class*="pedido-card"],[data-pedido]'),
    function(c){return visivel(c)&&(c.textContent||'').trim().length>20});
  var titulo=Array.prototype.filter.call(raiz.querySelectorAll('h1,h2,h3'),
    function(h){return /minhas conversas|meus pedidos/i.test(h.textContent||'')&&visivel(h)})[0];
  if(!titulo||document.querySelector('.v140-meus-pedidos'))return;
  var box=document.createElement('section');
  box.className='v140-box v140-meus-pedidos';
  box.innerHTML='<h3>Meus pedidos</h3>'
    +'<input class="v140-busca" type="search" placeholder="Buscar por código, serviço ou endereço" aria-label="Buscar pedido">'
    +'<div class="v140-abas">'
    +['Todos','Em andamento','Concluídos','Cancelados'].map(function(a){
      return '<button type="button" data-aba="'+a+'">'+a+'</button>'}).join('')
    +'</div><p class="v140-vazio" hidden>Nenhum pedido aqui ainda.</p>';
  titulo.parentNode.insertBefore(box,titulo.nextSibling);
  var aba='Todos';
  function filtrar(){
    var q=norm(box.querySelector('.v140-busca').value);
    var visiveis=0;
    cards.forEach(function(c){
      var txt=norm(c.textContent);
      var okAba=aba==='Todos'
        ||(aba==='Concluídos'&&/concluido|finalizado|entregue/.test(txt))
        ||(aba==='Cancelados'&&/cancelado/.test(txt))
        ||(aba==='Em andamento'&&!/concluido|finalizado|cancelado/.test(txt));
      var ok=okAba&&(!q||txt.indexOf(q)>=0);
      c.style.display=ok?'':'none';if(ok)visiveis++;
      acaoCard(c);
    });
    box.querySelector('.v140-vazio').hidden=visiveis>0;
  }
  function acaoCard(c){
    if(c.__v140)return;c.__v140=true;
    var txt=c.textContent||'';
    var lista=[];
    if(/a caminho|rota ao vivo/i.test(txt)){
      lista.push(['⌖ Ver mapa',function(){location.href='/profissionais_disponiveis'},'v140-dourado']);
      lista.push(['💬 Conversar',function(){c.click()},'v140-verde']);
    }else if(/aguardando pagamento|pagar.*pix|pix.*pendente/i.test(txt)){
      lista.push(['Pagar Pix',function(){c.click()},'v140-dourado']);
    }else if(/conclu[ií]do|finalizado/i.test(txt)){
      lista.push(['★ Avaliar',function(){c.click()},'v140-dourado']);
    }else if(/cancelado/i.test(txt)){
      lista.push(['Pedir novamente',function(){location.href='/agendamento'},'v140-dourado']);
    }
    if(lista.length)botoes(c,lista);
  }
  box.querySelector('.v140-busca').addEventListener('input',filtrar);
  box.querySelectorAll('[data-aba]').forEach(function(b){
    b.onclick=function(){aba=b.getAttribute('data-aba');
      box.querySelectorAll('[data-aba]').forEach(function(x){
        x.classList.toggle('ativo',x===b)});filtrar()};
  });
  box.querySelector('[data-aba="Todos"]').classList.add('ativo');
  botoes(box,[['🗓️ Pedir visita',function(){location.href='/agendamento'},'v140-dourado'],
    ['Ver serviços',function(){location.hash='#calculadora'},'']]);
  filtrar();
}

/* 9 detalhe do serviço */
function detalhe(){
  document.querySelectorAll('.vc-detail-dialog,.vc-detail,[class*="detalhe-servico"]')
    .forEach(function(modal){
      if(!visivel(modal)||modal.querySelector('.v140-detalhe'))return;
      var txt=modal.textContent||'';
      if(txt.length<40)return;
      var preco=(/R\$\s*([\d.]+,\d{2})/.exec(txt)||[])[1];
      var box=document.createElement('section');
      box.className='v140-box v140-detalhe';
      box.innerHTML='<h3>Antes de adicionar</h3>'
        +'<p><b>Mão de obra</b> pelo preço aprovado da calculadora'
        +(preco?' • unitário R$ '+preco:'')
        +'. <b>Material por conta do cliente</b>, separado.</p>'
        +'<p class="v140-total-detalhe">Confira medida/quantidade acima: o total é preço unitário × quantidade, antes de adicionar ao Seu Pedido.</p>'
        +'<p>Profissionais reais deste serviço perto de Teresina, com distância e avaliação reais, ficam no mapa/lista.</p>';
      modal.appendChild(box);
      botoes(box,[
        ['Ver profissionais',function(){location.href='/profissionais_disponiveis'},'v140-dourado'],
        ['🗓️ Pedir visita',function(){
          try{sessionStorage.setItem('vc-v140-servico',
            (modal.querySelector('h1,h2,h3')||{}).textContent||'')}catch(e){}
          location.href='/agendamento'},''],
        ['💬 Conversar no site',function(){location.href='/profissionais_disponiveis'},'v140-verde']
      ]);
    });
}

/* 10 Seu Pedido */
function seuPedido(){
  var enviar=$('sendBudgetProBtn');
  if(!enviar||!visivel(enviar))return;
  if(!document.querySelector('.v140-seu-pedido')){
    var box=document.createElement('section');
    box.className='v140-box v140-seu-pedido';
    box.innerHTML='<h3>Resumo do Seu Pedido</h3>'
      +'<p><b>Mão de obra</b> pelos preços aprovados. <b>Material por conta do cliente.</b></p>'
      +'<p class="v140-resumo-pedido"></p>'
      +'<p>Visita técnica separada: base <b>R$ 3,00/km</b> conforme o transporte, só com distância real da rota. Sem distância real, nenhum valor de visita é inventado.</p>';
    enviar.parentNode.insertBefore(box,enviar);
    botoes(box,[
      ['✓ Fechar orçamento',function(){enviar.scrollIntoView({block:'center'});enviar.click()},'v140-dourado'],
      ['🗓️ Pedir visita',function(){location.href='/agendamento'},''],
      ['Salvar e continuar depois',function(){
        try{
          var dados={};
          document.querySelectorAll('input,textarea,select').forEach(function(el){
            if(el.id&&el.value)dados[el.id]=el.value});
          localStorage.setItem('vc-v140-pedido-salvo',JSON.stringify(dados));
          box.querySelector('.v140-resumo-pedido').textContent=
            '✓ Pedido salvo neste aparelho. Você continua de onde parou, sem perder os itens.';
        }catch(e){}
      },''],
      ['Adicionar serviço',function(){location.hash='#calculadora'},'']
    ]);
  }
  var resumo=document.querySelector('.v140-resumo-pedido');
  if(resumo&&!/salvo neste aparelho/i.test(resumo.textContent||'')){
    var total=Array.prototype.map.call(document.querySelectorAll('*'),
      function(el){return el.children.length?'':(el.textContent||'')})
      .filter(function(t){return /total estimado/i.test(t)})[0];
    resumo.textContent=total?total.trim()
      :'Subtotal da mão de obra nos itens acima; total estimado ao final do pedido.';
  }
  /* remover pede confirmação, sem travar */
  document.querySelectorAll('button').forEach(function(b){
    if(b.__v140remover||!/remover|excluir/i.test(b.textContent||''))return;
    if(!visivel(b))return;b.__v140remover=true;
    b.addEventListener('click',function(e){
      if(!window.confirm('Remover este item do Seu Pedido?')){
        e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
      }
    },true);
  });
}

/* 11 mapa profissionais */
function mapa11(){
  var el=$('vc-mapa-filiais-tela');
  if(!el||!visivel(el))return;
  var busca=el.querySelector('#vc-pd-busca-input,input[type="search"]');
  if(busca)busca.placeholder='O que você precisa? Profissão, bairro ou cidade';
  var card=el.querySelector('#vc-mu-card');
  if(card&&!card.querySelector('.v140-legenda')){
    var leg=document.createElement('p');leg.className='v140-legenda';
    leg.innerHTML='<span><i class="v140-verde-ponto"></i>Verde: disponível, GPS ligado</span>'
      +'<span><i class="v140-azul-ponto"></i>Azul: cadastrado, ponto do bairro/cidade</span>';
    card.insertBefore(leg,card.firstChild);
  }
}
function varre(){
  try{meusPedidos();detalhe();seuPedido();mapa11()}catch(e){}
}
varre();setInterval(varre,900);
if(window.MutationObserver){
  var ag=false;
  new MutationObserver(function(){
    if(ag)return;ag=true;setTimeout(function(){ag=false;varre()},200);
  }).observe(document.body,{childList:true,subtree:true});
}
window.__vcV140={meusPedidos:meusPedidos,seuPedido:seuPedido};
})();
/* tela 12 perfil cliente (reforço, sem misturar profissional) */
(function(){
  function perfilCliente(){
    document.querySelectorAll('button,a').forEach(function(b){
      if(/sou profissional|cadastro de profissional/i.test(b.textContent||'')
        &&b.closest('#vc-chat,.vc-perfil,[class*="perfil"]'))
        b.style.display='none';
    });
    var sair=Array.prototype.filter.call(document.querySelectorAll('button,a'),
      function(b){return /^sair/i.test((b.textContent||'').trim())&&b.offsetParent})[0];
    if(sair&&!sair.__v140sair){sair.__v140sair=true;
      sair.addEventListener('click',function(e){
        if(!window.confirm('Sair da conta? Seus pedidos continuam guardados.')){
          e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
        }},true);
    }
  }
  setInterval(function(){try{perfilCliente()}catch(e){}},1200);
})();
