/* v150 — causa: selo no body sumia nas rotas que escondem body>* e
   cache misturado mostrava v148; cluster herdava rotate(-45deg) do
   capacete; lista do mapa ficava truncada; obras usava embed de lista
   que não carrega. Sem preço/Pix/contrato novo, nenhum envio. */
(function(){
'use strict';
var V='v150';
document.documentElement.setAttribute('data-vc-versao',V);
function $(id){return document.getElementById(id)}
function norm(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function vis(el){if(!el)return false;var s=getComputedStyle(el);return s.display!=='none'&&s.visibility!=='hidden'&&el.getClientRects().length>0}
function selo(){return;/* v156: selo unico, nao disputar */
  document.documentElement.setAttribute('data-vc-versao',V);
  var todos=document.querySelectorAll('#vc-selo-versao');
  var atual=null;
  for(var i=0;i<todos.length;i++){
    if(!atual&&todos[i].parentNode===document.documentElement&&todos[i].textContent===V)atual=todos[i];
    else todos[i].remove();
  }
  if(!atual){
    var s=document.createElement('div');
    s.id='vc-selo-versao';s.textContent=V;s.setAttribute('aria-label','Versão '+V);
    /* No <html>, não no body: rotas cadastro/mapa escondem body>* */
    document.documentElement.appendChild(s);
  }
  document.querySelectorAll('footer,small,span,div').forEach(function(el){
    if(el.children.length||el.id==='vc-selo-versao')return;
    var t=(el.textContent||'').trim();
    if(/^v14[0-9]$/.test(t)&&t!==V)el.textContent=V;
    else if(/^Versão v14[0-9]$/.test(t))el.textContent='Versão '+V;
  });
}
function folha(titulo,corpo,acoes){
  document.querySelectorAll('.v150-folha,.v149-folha,.v147-folha').forEach(function(x){x.remove()});
  var m=document.createElement('div');m.className='v150-folha';m.setAttribute('role','dialog');m.setAttribute('aria-label',titulo);
  var caixa=document.createElement('div');caixa.className='v150-caixa';
  caixa.innerHTML='<button type="button" class="v150-fechar">✕ Fechar</button><h2>'+titulo+'</h2>'+corpo;
  var grade=document.createElement('div');grade.className='v150-acoes';
  (acoes||[]).forEach(function(a){
    var b=document.createElement(a[2]?'a':'button');b.textContent=a[0];
    if(a[2]){b.href=a[2];b.target='_blank';b.rel='noopener'}else b.type='button';
    if(a[3])b.className='dourado';
    if(a[1])b.onclick=function(){a[1](caixa,m)};
    grade.appendChild(b)});
  caixa.appendChild(grade);m.appendChild(caixa);document.body.appendChild(m);
  caixa.querySelector('.v150-fechar').onclick=function(){m.remove()};
  m.addEventListener('click',function(e){if(e.target===m)m.remove()});
  caixa.scrollTop=0;return caixa;
}
function obras(){
  var caixa=folha('🏗️ Obras e vídeos',
   '<p>Vídeo real do canal da Viana Construção, embutido aqui. Toque para assistir sem sair do site. Imagem de modelo é <b>ilustrativa</b>; obra de cliente só com permissão e sem endereço exato.</p>'
   +'<div class="v150-video-wrap"><button type="button" class="v150-play" aria-label="Assistir vídeo de obra da Viana Construção">▶<br>Assistir vídeo de obra</button></div>'
   +'<p>Casas • Muros • Lajes • Reformas • Antes e depois da mesma obra</p>',
   [['🗓️ Pedir visita',function(){location.href='/agendamento'},null,1],
    ['Ver canal no YouTube',null,'https://www.youtube.com/@viana_construcao']]);
  var play=caixa.querySelector('.v150-play');
  play.onclick=function(){
    var wrap=play.parentNode;
    wrap.innerHTML='<iframe title="Vídeo de obra da Viana Construção" src="https://www.youtube-nocookie.com/embed/VhG4aw3Vfts?autoplay=1&rel=0" allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>';
  };
}
function termos(){
  folha('Termos e privacidade — português claro',
   '<p><b>Versão de 26/12/2026.</b> Viana Construção, CNPJ 40.232.119/0001-04, Teresina/PI.</p><ul>'
   +'<li><b>Visita técnica:</b> base <b>R$ 3,00/km</b> conforme o transporte (a pé R$ 2,70, bicicleta R$ 3,00, moto R$ 3,30, carro R$ 3,60). Urgente +30%, emergência +50%. Sem distância real, nenhum valor fechado é inventado.</li>'
   +'<li><b>Pix:</b> conferido pelo escritório no banco antes de liberar; “Já paguei” não confirma sozinho.</li>'
   +'<li><b>Dados:</b> contato para orçamento, visita e contrato. Endereço exato só após aceite e pagamento.</li>'
   +'<li><b>Localização:</b> só com consentimento; GPS do profissional só na visita. Sem GPS, ponto do bairro/cidade, sem liberar contato.</li>'
   +'<li><b>Conversa:</b> cópia para a Administração do site.</li>'
   +'<li><b>Cancelamento/reembolso:</b> vale a regra confirmada pelo escritório no seu caso.</li>'
   +'<li><b>Preços:</b> mão de obra da calculadora aprovada; material por conta do cliente, salvo escrito contrário.</li></ul>',
   [['🗓️ Pedir visita',function(){location.href='/agendamento'},null,1]]);
}
function ajuda(){
  folha('Ajuda — falar com o escritório',
   '<p>A conversa com o escritório é aqui no site, registrada no pedido como <b>Administração do site</b>.</p><ul>'
   +'<li><b>Pix do pedido:</b> valor exato da tela, “Já paguei” e conferência do escritório.</li>'
   +'<li><b>Reagendar ou cancelar:</b> peça na conversa do pedido com o código.</li>'
   +'<li><b>Profissional atrasado:</b> abra a rota ao vivo e fale na conversa.</li>'
   +'<li><b>Orçamento/contrato:</b> mesmo valor e dados da tela, em PDF no Seu Pedido.</li></ul>',
   [['💬 Falar com o escritório no site',function(c,m){m.remove();location.hash='#chat'},null,1],
    ['🗓️ Pedir visita',function(){location.href='/agendamento'}]]);
}
function mapa(){
  var el=$('vc-mapa-filiais-tela');if(!el)return;
  var busca=el.querySelector('#vc-pd-busca-input,.vc-mp-busca input');
  if(busca){busca.placeholder='Pedreiro, Eletricista...';busca.setAttribute('aria-label','O que você precisa? Pedreiro, Eletricista')}
  el.querySelectorAll('.vc-mp-pin').forEach(function(pin){
    var b=pin.querySelector('.vc-mp-pin-label b');
    var m=/(\d+)\s+profissiona/.exec((b&&b.textContent)||'');
    if(!m)return;
    pin.classList.add('v150-cluster','v149-cluster');
    var cap=pin.querySelector('.vc-mp-pin-cap');if(!cap)return;
    cap.style.transform='none';
    var n=cap.querySelector('.v150-cluster-num');
    if(!n){n=document.createElement('span');n.className='v150-cluster-num';cap.appendChild(n)}
    if(n.textContent!==m[1])n.textContent=m[1];
    if(b)b.textContent=m[1]+(m[1]==='1'?' profissional':' profissionais');
  });
  var gate=el.querySelector('#vc-gate-gps-cliente');
  if(gate&&vis(gate)){
    var wrap=el.querySelector('.vc-mp-mapa-wrap');
    if(wrap&&gate.parentNode!==wrap)wrap.appendChild(gate);
    var cardG=gate.querySelector('.vc-gate-gps-card');
    if(cardG&&!cardG.querySelector('.v150-gps-fechar')){
      var x=document.createElement('button');x.type='button';x.className='v150-gps-fechar';x.textContent='✕';
      x.setAttribute('aria-label','Fechar aviso de GPS');
      x.onclick=function(e){e.preventDefault();e.stopPropagation();gate.style.display='none'};
      cardG.appendChild(x);
    }
  }
  var card=el.querySelector('#vc-mu-card');
  if(card&&vis(el)&&!el.classList.contains('profissional-selecionado')){
    card.classList.add('v138-lista-visivel','expandido');card.classList.remove('recolhida');
    var linhas=card.querySelector('.vc-mp-linhas');
    if(linhas)linhas.style.display='block';
  }
  el.querySelectorAll('.v138-conversar').forEach(function(b){b.disabled=false;b.style.pointerEvents='auto'});
}
function iframesObras(){
  document.querySelectorAll('iframe[src*="listType=user_uploads"]').forEach(function(f){
    f.src='https://www.youtube-nocookie.com/embed/VhG4aw3Vfts?rel=0';
  });
}
window.addEventListener('click',function(e){
  var t=e.target;if(!t||!t.closest)return;
  var link=t.closest('a[href="#obras"],a[href="#ajuda"],a[href="#termos"],.v147-links button,a[href*="youtube.com/@viana_construcao"]');
  if(link){
    var lt=norm(link.textContent),href=link.getAttribute&&link.getAttribute('href')||'';
    if(href==='#obras'||/obras e videos|obras\/videos/.test(lt)||/youtube\.com\/@viana_construcao/.test(href)){
      e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();obras();return}
    if(href==='#ajuda'||/^ajuda/.test(lt)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();ajuda();return}
    if(href==='#termos'||/termos/.test(lt)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();termos();return}
  }
  var ver=t.closest('#vc-mapa-filiais-tela .v124-ver-lista');
  if(ver){
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    var el=$('vc-mapa-filiais-tela'),card=el&&el.querySelector('#vc-mu-card');
    if(card){card.classList.add('v138-lista-visivel','expandido');card.classList.remove('recolhida');card.scrollTop=0;
      var linhas=card.querySelector('.vc-mp-linhas');if(linhas)linhas.style.display='block'}
    return;
  }
},true);
function rotas(){
  if(location.hash==='#obras')obras();
  else if(location.hash==='#ajuda')ajuda();
  else if(location.hash==='#termos')termos();
}
window.addEventListener('hashchange',function(){setTimeout(rotas,60)});
function varre(){try{selo();mapa();iframesObras()}catch(e){}}
varre();setInterval(varre,400);
if(window.MutationObserver){var ag=false;
  new MutationObserver(function(){if(ag)return;ag=true;setTimeout(function(){ag=false;varre()},150)})
  .observe(document.documentElement,{childList:true,subtree:true});}
window.__vcV150={varre:varre,obras:obras,ajuda:ajuda,termos:termos,selo:selo};
})();
/* v150 complemento agrupado */
(function(){'use strict';var PROF={pedreiro:'Pedreiro',eletricista:'Eletricista',encanador:'Encanador',pintor:'Pintor',telhadista:'Telhadista',gesseiro:'Gesseiro',marceneiro:'Marceneiro',climatizador:'Climatizador',servente:'Servente',ajudante:'Ajudante'};
function n(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function money(t){var m=/R\$\s*([\d.]+,\d{2})/.exec(t||'');return m?parseFloat(m[1].replace(/\./g,'').replace(',','.')):0}
function fmt(v){return 'R$ '+v.toFixed(2).replace('.',',')}
function origem(){try{if(!sessionStorage.getItem('vc-origem'))sessionStorage.setItem('vc-origem',location.pathname+location.hash)}catch(e){}}
function voltar(e){var o='/';try{o=sessionStorage.getItem('vc-origem')||document.referrer||'/'}catch(x){} if(/agendamento|cadastro/.test(o))o='/';e.preventDefault();e.stopPropagation();location.href=o}
function mapaTeresina(){var el=document.getElementById('vc-mapa-filiais-tela');if(!el||el.offsetParent===null&&getComputedStyle(el).display==='none')return;
 if(el._map&&!el.__v150teresina){el.__v150teresina=1;try{el._map.invalidateSize();el._map.setView([-5.0892,-42.8016],12)}catch(e){}}
 var linhas=[].slice.call(el.querySelectorAll('.vc-mp-linha-pro'));var vis=linhas.filter(function(l){return l.offsetParent!==null});
 var disp=vis.filter(function(l){return /disponivel agora|online/i.test(n(l.textContent))&&!/indisponivel/.test(n(l.textContent))}).length;
 el.querySelectorAll('.vc-mp-contador,[data-contador-mapa]').forEach(function(c){c.textContent=vis.length+(vis.length===1?' profissional':' profissionais')+' • '+disp+(disp===1?' disponível':' disponíveis')});
 el.querySelectorAll('[data-cat],[data-categoria]').forEach(function(ch){var cat=n(ch.getAttribute('data-cat')||ch.getAttribute('data-categoria'));if(!cat||cat==='todas')return;var q=vis.filter(function(l){return n(l.textContent).indexOf(cat)>-1}).length;ch.setAttribute('data-count',q);var s=ch.querySelector('.count,.contador');if(s)s.textContent=q});
}
function pedidos(){var c=document.getElementById('caderno');if(!c)return;c.style.overflow='visible';c.style.maxHeight='none';
 var rem=[].slice.call(c.querySelectorAll('button')).filter(function(b){return /remover/i.test(b.textContent)});var total=0;
 rem.forEach(function(b){b.style.pointerEvents='auto';b.style.position='relative';b.style.zIndex='50';var item=b.closest('article,li,.vc-orc-item,[class*=item]')||b.parentElement;total+=money(item&&item.textContent)});
 if(rem.length){document.querySelectorAll('#nbCartBadge,.cart-badge,[data-pedido-count]').forEach(function(b){b.textContent=rem.length});
  document.querySelectorAll('#stickyTotal,.sticky-total,[data-pedido-total]').forEach(function(b){b.textContent=fmt(total)});
  c.querySelectorAll('*').forEach(function(el){if(!el.children.length&&/^\d+\s+itens?\s*[•·-]\s*R\$/.test(el.textContent.trim()))el.textContent=rem.length+(rem.length===1?' item':' itens')+' • '+fmt(total)});}
 var falar=[].slice.call(c.querySelectorAll('button,a')).filter(function(b){return /falar com profissional/i.test(b.textContent)});falar.slice(1).forEach(function(b){b.remove()});
 var fechar=[].slice.call(c.querySelectorAll('button,a')).filter(function(b){return /fechar contrato|fechar orcamento/i.test(n(b.textContent))})[0];
 if(fechar&&c.firstElementChild!==fechar){fechar.classList.add('v150-fechar-topo');c.insertBefore(fechar,c.firstChild)}
}
function visita(){var f=document.getElementById('vc-agendamento');if(!f)return;
 f.querySelectorAll('img').forEach(function(i){if(i.complete&&!i.naturalWidth)i.remove()});
 f.querySelectorAll('input').forEach(function(i){if(/teste|99999-9999|00000/.test(i.value)&&/whats|tel|celular/i.test(i.id+i.name+i.placeholder))i.value='';
  if(i.type==='date'&&i.value&&!i.dataset.v150tocado&&/2027-01-05/.test(i.value)&&!/codigo=/.test(location.search))i.value='';
  i.addEventListener('change',function(){i.dataset.v150tocado='1'},{once:true})});
 document.querySelectorAll('button,a').forEach(function(b){if(/confirmar visita/i.test(b.textContent)&&/R\$\s*50/.test(b.textContent))b.textContent='Confirmar visita — valor pela rota, base R$ 3,00/km'});
}
function login(){document.querySelectorAll('input[type=email],input[name*=email i],input[id*=email i]').forEach(function(i){i.autocomplete='email';i.placeholder='Seu e-mail';if(!i.getAttribute('aria-label'))i.setAttribute('aria-label','E-mail')});
 document.querySelectorAll('#vc-login-tela,.v113-cadastro,.vc-cp-simples').forEach(function(el){el.classList.add('v150-tela-inteira')});}
function ajudaMenu(){if(document.querySelector('a[href="#ajuda"],button[data-ajuda]'))return;var alvo=document.querySelector('.v147-links,#v138-abertura');if(!alvo)return;var a=document.createElement('a');a.href='#ajuda';a.textContent='Ajuda';a.className='v150-ajuda-link';alvo.appendChild(a)}
function casaLink(e){var t=e.target.closest&&e.target.closest('a,button');if(!t)return;var txt=n(t.textContent);if(/casa completa|financiamento|modelo 70|completa 80/.test(txt)&&window.__vcV149&&window.__vcV149.casa){e.preventDefault();e.stopPropagation();window.__vcV149.casa()}}
window.addEventListener('click',function(e){var t=e.target;if(!t.closest)return;origem();casaLink(e);
 var chip=t.closest('#v138-abertura [data-busca],.v138-categorias button,[data-profissao]');var termo=chip&&(chip.getAttribute('data-busca')||chip.getAttribute('data-profissao')||chip.textContent);
 if(chip&&PROF[n(termo)]){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(window.vcAbrirMapaSemLogin)window.vcAbrirMapaSemLogin(PROF[n(termo)],'');else location.href='/profissionais_disponiveis';setTimeout(function(){var i=document.querySelector('#vc-pd-busca-input,.vc-mp-busca input');if(i){i.value=PROF[n(termo)];i.dispatchEvent(new Event('input',{bubbles:true}))}mapaTeresina()},350);return}
 var voltarBtn=t.closest('button,a');if(voltarBtn&&/^(voltar|fechar|×|✕)$/i.test(voltarBtn.textContent.trim())&&/agendamento|cadastro_de_profissionais/.test(location.pathname))voltar(e);
},true);
function varre2(){try{mapaTeresina();pedidos();visita();login();ajudaMenu()}catch(e){}}
varre2();setInterval(varre2,700);window.__vcV150extra={varre:varre2,pedidos:pedidos,mapa:mapaTeresina};
})();
