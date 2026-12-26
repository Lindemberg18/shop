/* v155 raiz selo: v145/v146 defer executavam depois v150 não-defer.
   Agora todos defer em ordem, v155 por último; SW cache novo.
   Sem preço/Pix/contrato/WhatsApp novo, nenhum envio. */
(function(){'use strict';var V='v155';
function $(id){return document.getElementById(id)}
function n(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function money(t){var m=/R\$\s*([\d.]+,\d{2})/.exec(t||'');return m?parseFloat(m[1].replace(/\./g,'').replace(',','.')):0}
function fmt(v){return 'R$ '+v.toFixed(2).replace('.',',')}
function selo(){document.documentElement.setAttribute('data-vc-versao',V);
 var todos=[].slice.call(document.querySelectorAll('#vc-selo-versao')),atual=null;
 todos.forEach(function(s){if(!atual&&s.parentNode===document.documentElement)atual=s;else s.remove()});
 if(!atual){atual=document.createElement('div');atual.id='vc-selo-versao';document.documentElement.appendChild(atual)}
 if(atual.textContent!==V)atual.textContent=V;atual.setAttribute('aria-label','Versão '+V);
 document.querySelectorAll('footer,small,span,div').forEach(function(el){if(el.children.length||el.id==='vc-selo-versao')return;var t=el.textContent.trim();
  if(/^v1[0-9][0-9]$/.test(t)&&t!==V)el.textContent=V;else if(/^Versão v1[0-9][0-9]$/.test(t))el.textContent='Versão '+V;});}
function folha(titulo,corpo,acoes){document.querySelectorAll('.v155-folha,.v150-folha,.v149-folha,.v147-folha').forEach(function(x){x.remove()});
 var m=document.createElement('div');m.className='v155-folha';m.setAttribute('role','dialog');m.setAttribute('aria-label',titulo);
 var c=document.createElement('div');c.className='v155-caixa';c.innerHTML='<button type="button" class="v155-fechar">✕ Fechar</button><h2>'+titulo+'</h2>'+corpo;
 var g=document.createElement('div');g.className='v155-acoes';(acoes||[]).forEach(function(a){var b=document.createElement(a[2]?'a':'button');b.textContent=a[0];if(a[2]){b.href=a[2];b.target='_blank';b.rel='noopener'}else b.type='button';if(a[3])b.className='dourado';if(a[1])b.onclick=function(){a[1](c,m)};g.appendChild(b)});
 c.appendChild(g);m.appendChild(c);document.body.appendChild(m);c.querySelector('.v155-fechar').onclick=function(){m.remove()};m.onclick=function(e){if(e.target===m)m.remove()};return c}
function obras(){var c=folha('🏗️ Obras e vídeos','<p>Vídeo real do canal da Viana Construção, embutido aqui. Modelo é <b>ilustrativo</b>; obra de cliente só com permissão e sem endereço exato.</p><div class="v155-video"><button type="button" class="v155-play">▶<br>Assistir vídeo de obra</button></div><p>Casas • Muros • Lajes • Reformas • Antes e depois da mesma obra</p>',[['🗓️ Pedir visita',function(){location.href='/agendamento'},null,1],['Ver canal no YouTube',null,'https://www.youtube.com/@viana_construcao']]);
 c.querySelector('.v155-play').onclick=function(){this.parentNode.innerHTML='<iframe title="Vídeo de obra da Viana Construção" src="https://www.youtube-nocookie.com/embed/VhG4aw3Vfts?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'}}
function termos(){folha('Termos e privacidade — português claro','<p><b>Versão de 26/12/2026.</b> Viana Construção, CNPJ 40.232.119/0001-04, Teresina/PI.</p><ul><li><b>Visita:</b> base R$ 3,00/km conforme transporte (a pé R$ 2,70, bicicleta R$ 3,00, moto R$ 3,30, carro R$ 3,60); urgente +30%, emergência +50%.</li><li><b>Pix:</b> conferido pelo escritório antes de liberar.</li><li><b>Dados/localização:</b> contato para orçamento/contrato; GPS só com consentimento e, do profissional, só na visita; endereço exato após aceite e pagamento.</li><li><b>Conversa:</b> cópia para Administração do site.</li><li><b>Cancelamento/reembolso:</b> regra confirmada pelo escritório no caso.</li><li><b>Preços:</b> mão de obra aprovada; material do cliente salvo escrito contrário.</li></ul>',[['🗓️ Pedir visita',function(){location.href='/agendamento'},null,1]])}
function ajuda(){folha('Ajuda — falar com o escritório','<p>Conversa registrada no site como <b>Administração do site</b>.</p><ul><li>Pix do pedido e conferência do escritório.</li><li>Reagendar/cancelar pelo código do pedido.</li><li>Profissional atrasado: rota ao vivo e conversa.</li><li>Orçamento/contrato em PDF no Seu Pedido, mesmos dados da tela.</li></ul>',[['💬 Falar com o escritório',function(c,m){m.remove();location.hash='#chat'},null,1],['🗓️ Pedir visita',function(){location.href='/agendamento'}]])}
function casa(){folha('Casa completa e financiamento','<div class="v155-modelos"><div class="v155-modelo"><b>Casa Modelo 70 m²</b><p>Mão de obra do pacote <b>R$ 46.000,00</b>; material por conta do cliente.</p></div><div class="v155-modelo"><b>Casa Completa 80 m²</b><p>Material + mão de obra, estimativa <b>R$ 150.370,40</b> em Teresina/PI.</p></div><div class="v155-modelo"><b>Casa expansível</b><p>Cliente compra direto; Viana acompanha e instala. Sem promessa de preço entregue, banco ou alvará.</p></div></div><p>Financiamento só com análise e aprovação da instituição; simulação é estimativa.</p>',[['🗓️ Pedir visita',function(){location.href='/agendamento'},null,1],['💬 Falar com o escritório',function(c,m){m.remove();location.hash='#chat'}]])}
function orcamento(){folha('Orçamento e contrato','<p>Confira itens, quantidades, valores, prazo e pagamento no <b>Seu Pedido</b>. O PDF usa os mesmos dados da tela; alteração gera nova versão para aprovação. Assinatura digital ou impressa no local.</p>',[['Ver Seu Pedido',function(c,m){m.remove();location.hash='#caderno'},null,1]])}
var PROF={pedreiro:'Pedreiro',eletricista:'Eletricista',encanador:'Encanador',pintor:'Pintor',telhadista:'Telhadista',gesseiro:'Gesseiro',marceneiro:'Marceneiro',climatizador:'Climatizador',servente:'Servente',ajudante:'Ajudante'};
function abrirProfissao(p){if(window.vcAbrirMapaSemLogin)window.vcAbrirMapaSemLogin(p,'');else location.href='/profissionais_disponiveis';
 setTimeout(function(){var i=document.querySelector('#vc-pd-busca-input,.vc-mp-busca input');if(i){i.value=p;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}))}mapa()},400)}
function mapa(){var el=$('vc-mapa-filiais-tela');if(!el)return;
 if(el._map&&!el.__v155teresina){el.__v155teresina=1;try{el._map.invalidateSize();el._map.setView([-5.0892,-42.8016],12)}catch(e){}}
 var card=el.querySelector('#vc-mu-card');if(card&&getComputedStyle(el).display!=='none'&&!el.classList.contains('profissional-selecionado')){card.classList.add('v138-lista-visivel','expandido');card.classList.remove('recolhida');var l=card.querySelector('.vc-mp-linhas');if(l)l.style.display='block'}
 var linhas=[].slice.call(el.querySelectorAll('.vc-mp-linha-pro'));
 linhas.forEach(function(r){r.style.display='grid';r.style.visibility='visible'});
 var vis=linhas.filter(function(r){return r.offsetParent!==null||r.getClientRects().length});
 var disp=vis.filter(function(r){var t=n(r.textContent);return /disponivel agora|online/.test(t)&&!/indisponivel/.test(t)}).length;
 el.querySelectorAll('.vc-mp-contador,[data-contador-mapa]').forEach(function(c){c.textContent=vis.length+(vis.length===1?' profissional':' profissionais')+' • '+disp+(disp===1?' disponível':' disponíveis')});
 el.querySelectorAll('.v124-ver-lista').forEach(function(b){b.textContent='Ver lista ('+vis.length+')';b.style.pointerEvents='auto'});
 el.querySelectorAll('[data-cat],[data-categoria],[data-profissao]').forEach(function(ch){var cat=n(ch.getAttribute('data-cat')||ch.getAttribute('data-categoria')||ch.getAttribute('data-profissao'));if(!cat||/todas|todos/.test(cat))return;var q=vis.filter(function(r){return n(r.textContent).indexOf(cat)>-1}).length;ch.setAttribute('data-count',q);var s=ch.querySelector('.count,.contador');if(s)s.textContent=q});
 el.querySelectorAll('.vc-mp-pin').forEach(function(pin){var b=pin.querySelector('.vc-mp-pin-label b');var m=/(\d+)\s+profissiona/.exec((b&&b.textContent)||'');if(!m)return;var cap=pin.querySelector('.vc-mp-pin-cap');if(!cap)return;cap.style.transform='none';var num=cap.querySelector('.v155-cluster-num');if(!num){num=document.createElement('span');num.className='v155-cluster-num';cap.appendChild(num)}num.textContent=m[1];if(b)b.textContent=m[1]+(m[1]==='1'?' profissional':' profissionais')});
 var gate=el.querySelector('#vc-gate-gps-cliente');if(gate){var wrap=el.querySelector('.vc-mp-mapa-wrap');if(wrap&&gate.parentNode!==wrap)wrap.appendChild(gate);var cg=gate.querySelector('.vc-gate-gps-card');
  if(cg&&!cg.querySelector('.v155-gps-fechar')){var x=document.createElement('button');x.type='button';x.className='v155-gps-fechar';x.textContent='✕';x.setAttribute('aria-label','Fechar aviso de GPS');x.onclick=function(e){e.preventDefault();e.stopPropagation();gate.style.display='none'};cg.appendChild(x)}}
 el.querySelectorAll('.v138-conversar,.v139-ver-perfil,.v139-pedir-visita').forEach(function(b){b.disabled=false;b.style.pointerEvents='auto'})}
function pedidos(){var c=$('caderno');if(!c)return;c.style.overflow='visible';c.style.maxHeight='none';
 var rem=[].slice.call(c.querySelectorAll('button')).filter(function(b){return /remover/i.test(b.textContent)&&b.offsetParent!==null});var total=0;
 rem.forEach(function(b){b.style.pointerEvents='auto';b.style.position='relative';b.style.zIndex='50';var item=b.closest('article,li,.vc-orc-item,[class*=item]')||b.parentElement;total+=(function(t){var m=/subtotal[^R]*R\$\s*([\d.]+,\d{2})/i.exec(t||'');if(m)return parseFloat(m[1].replace(/\./g,'').replace(',','.'));var ms=(t||'').match(/R\$\s*[\d.]+,\d{2}/g);return ms?money(ms[ms.length-1]):0})(item&&item.textContent)});
 if(rem.length||/vazio/i.test(c.textContent)){document.querySelectorAll('#nbCartBadge,.cart-badge,[data-pedido-count]').forEach(function(b){b.textContent=rem.length});
  document.querySelectorAll('#stickyTotal,.sticky-total,[data-pedido-total]').forEach(function(b){b.textContent=fmt(total)});
  c.querySelectorAll('*').forEach(function(el){if(!el.children.length&&/^\d+\s+itens?\s*[•·-]?\s*R\$/.test(el.textContent.trim()))el.textContent=rem.length+(rem.length===1?' item':' itens')+' • '+fmt(total)})}
 var falar=[].slice.call(c.querySelectorAll('button,a')).filter(function(b){return /falar com profissional/i.test(b.textContent)});falar.slice(1).forEach(function(b){b.remove()});
 var fechar=[].slice.call(c.querySelectorAll('button,a')).filter(function(b){return /fechar contrato|fechar orcamento/i.test(n(b.textContent))})[0];
 if(fechar&&c.firstElementChild!==fechar){fechar.classList.add('v155-fechar-topo');c.insertBefore(fechar,c.firstChild)}}
function visita(){var f=$('vc-agendamento');if(!f)return;f.style.backgroundImage='none';
 f.querySelectorAll('img').forEach(function(i){if(i.complete&&!i.naturalWidth)i.classList.add('v155-quebrada')});
 if(!/codigo=/.test(location.search))f.querySelectorAll('input,select').forEach(function(i){var id=n(i.id+' '+i.name+' '+i.placeholder);
  if(/teste|99999-9999|00000/.test(i.value)&&/whats|tel|celular/.test(id))i.value='';
  if((i.type==='date'||i.type==='time')&&i.value&&!i.dataset.v155tocado)i.value='';
  i.addEventListener('change',function(){i.dataset.v155tocado='1'},{once:true})});
 document.querySelectorAll('button,a').forEach(function(b){if(/confirmar visita/i.test(b.textContent)&&/R\$\s*50/.test(b.textContent))b.textContent='Confirmar visita — valor pela rota, base R$ 3,00/km'})}
function login(){document.querySelectorAll('input[type=email],input[name*=email i],input[id*=email i]').forEach(function(i){i.autocomplete='email';if(/teste|example/.test(i.value))i.value='';if(!i.getAttribute('aria-label'))i.setAttribute('aria-label','E-mail')});
 document.querySelectorAll('input').forEach(function(i){if(/teste|99999-9999/.test(i.value)&&/whats|tel|nome/.test(n(i.id+i.name+i.placeholder)))i.value=''})}
function abertura(){document.querySelectorAll('img').forEach(function(i){if(i.complete&&!i.naturalWidth)i.classList.add('v155-quebrada')});
 if(!document.querySelector('a[href="#ajuda"]')){var alvo=document.querySelector('.v147-links,#v138-abertura,footer');if(alvo){var a=document.createElement('a');a.href='#ajuda';a.textContent='Ajuda';a.className='v155-ajuda-link';alvo.appendChild(a)}}}
function origem(){try{if(!/agendamento|cadastro/.test(location.pathname))sessionStorage.setItem('vc-origem-v155',location.pathname+location.hash)}catch(e){}}
function voltar(e){var o='/';try{o=sessionStorage.getItem('vc-origem-v155')||'/'}catch(x){}e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();location.href=o}
window.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;origem();
 var el=t.closest('a,button');if(!el)return;var txt=n(el.textContent),href=el.getAttribute&&el.getAttribute('href')||'';
 if(href==='#obras'||/obras e videos|obras\/videos/.test(txt)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();obras();return}
 if(href==='#ajuda'||txt==='ajuda'){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();ajuda();return}
 if(href==='#termos'||/^termos/.test(txt)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();termos();return}
 if(/casa completa|financiamento|modelo 70|completa 80/.test(txt)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();casa();return}
 if(/orcamento e contrato|ver contrato/.test(txt)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();orcamento();return}
 var chip=t.closest('[data-busca],[data-profissao],.v138-categorias button,#v138-abertura button');
 var termo=chip&&(chip.getAttribute('data-busca')||chip.getAttribute('data-profissao')||chip.textContent);
 if(chip&&PROF[n(termo)]){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();abrirProfissao(PROF[n(termo)]);return}
 if(/^(mapa|ver profissionais no mapa)$/.test(txt)&&$('caderno')){e.preventDefault();e.stopPropagation();abrirProfissao('Pedreiro');return}
 if(txt==='perfil'&&$('caderno')){e.preventDefault();e.stopPropagation();location.hash='#perfil';return}
 var ver=t.closest('#vc-mapa-filiais-tela .v124-ver-lista');if(ver){e.preventDefault();e.stopPropagation();mapa();var card=document.querySelector('#vc-mu-card');if(card)card.scrollTop=0;return}
 if(/^(voltar|fechar|×|✕)$/.test(txt)&&/agendamento|cadastro_de_profissionais/.test(location.pathname))voltar(e);
},true);
window.addEventListener('submit',function(e){var i=e.target.querySelector&&e.target.querySelector('input[type=search],input[name*=busca i],input[id*=busca i]');if(i&&PROF[n(i.value)]){e.preventDefault();abrirProfissao(PROF[n(i.value)])}},true);
function rotas(){if(location.hash==='#obras')obras();else if(location.hash==='#ajuda')ajuda();else if(location.hash==='#termos')termos();else if(location.hash==='#financiamento'||location.pathname.indexOf('financiamento')>-1)casa()}
window.addEventListener('hashchange',function(){setTimeout(rotas,60)});
if('serviceWorker' in navigator){navigator.serviceWorker.addEventListener('controllerchange',function(){try{if(!sessionStorage.getItem('vc-v155-reload')){sessionStorage.setItem('vc-v155-reload','1');location.reload()}}catch(e){}})}
function varre(){try{selo();mapa();pedidos();visita();login();abertura()}catch(e){}}
varre();setTimeout(rotas,120);setInterval(varre,500);
window.__vcV153={varre:varre,selo:selo,mapa:mapa,pedidos:pedidos,obras:obras,ajuda:ajuda,termos:termos,casa:casa};
})();
/* v155 defeitos rodada v150; obras vídeo preservado acima */
(function(){'use strict';
function n(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function vis(el){return el&&getComputedStyle(el).display!=='none'&&el.getClientRects().length}
function abertura(){if(location.pathname!=='/'||location.hash)return;
 document.querySelectorAll('*').forEach(function(el){if(el.children.length)return;var t=n(el.textContent);
  if(/sessao restaurada|rascunho restaurado|pedido restaurado|orcamento restaurado/.test(t)){var box=el.closest('div,section,aside')||el;box.style.display='none'}});
 var ab=document.getElementById('v138-abertura');if(ab&&!window.__v155abriu){window.__v155abriu=1;ab.scrollIntoView({block:'start'});window.scrollTo(0,0)}
 document.querySelectorAll('#v138-abertura img,.v138-card img').forEach(function(i){if(i.complete&&!i.naturalWidth){i.style.display='none';var c=i.closest('.v138-card,article,div');if(c)c.style.background='linear-gradient(160deg,#123f73,#0a2540)'}});
 document.querySelectorAll('#v138-abertura input').forEach(function(i){if(/teste|eletricista|pedreiro/.test(n(i.value))&&!i.dataset.v155tocado)i.value='';i.addEventListener('input',function(){i.dataset.v155tocado='1'},{once:true})});}
function visita(){var f=document.getElementById('vc-agendamento');if(!f||!vis(f))return;
 var titulos=[].slice.call(f.querySelectorAll('h1,h2,h3')).filter(function(h){return /pedir visita|agendar|visita tecnica/.test(n(h.textContent))});
 titulos.slice(1).forEach(function(h){h.style.display='none'});
 if(!f.querySelector('.v155-aviso-visita')){var p=document.createElement('p');p.className='v155-aviso-visita';p.textContent='Visita técnica: base R$ 3,00/km conforme transporte e rota. Sem distância real, nenhum valor fechado é inventado.';(titulos[0]||f).insertAdjacentElement(titulos[0]?'afterend':'afterbegin',p)}}
function lembrar(){document.querySelectorAll('label').forEach(function(l){if(/lembrar|manter conectado/.test(n(l.textContent))){l.classList.add('v155-lembrar');var i=l.querySelector('input[type=checkbox]');if(i&&!i.dataset.v155){i.dataset.v155='1';try{i.checked=localStorage.getItem('vc-lembrar')!=='0'}catch(e){}i.addEventListener('change',function(){try{localStorage.setItem('vc-lembrar',i.checked?'1':'0')}catch(e){}})}}})}
function ajudaUnica(){var folhas=document.querySelectorAll('.v155-folha,.v150-folha,.v149-folha');folhas.forEach(function(f,i){if(i<folhas.length-1)f.remove()});
 document.querySelectorAll('.v147-links button,.v155-ajuda-link,a[href="#ajuda"]').forEach(function(b,i,arr){if(/ajuda/.test(n(b.textContent))&&i>0&&arr[0].offsetParent!==null)b.style.display='none'})}
function detalhe(){document.querySelectorAll('.vc-detail-dialog,.vc-detail,[class*="detalhe-servico"]').forEach(function(m){if(!vis(m))return;m.style.overflowY='auto';m.style.maxHeight='92dvh';m.querySelectorAll('button,a').forEach(function(b){if(/ver texto|orcamento/.test(n(b.textContent))){b.style.position='relative';b.style.zIndex='80';b.style.pointerEvents='auto'}})})}
function varre(){try{abertura();visita();lembrar();ajudaUnica();detalhe()}catch(e){}}
window.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;var el=t.closest('a,button');if(!el)return;var txt=n(el.textContent);
 /* chip eletricista/profissão -> profissionais, nunca calculadora */
 if(/^(eletricista|pedreiro|encanador|pintor)$/.test(txt)&&el.closest('#v138-abertura,.v138-categorias,#calculadora')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(window.vcAbrirMapaSemLogin)window.vcAbrirMapaSemLogin(el.textContent.trim(),'');else location.href='/profissionais_disponiveis';return}
 /* X filtro/mapa fecha overlay */
 if(/^(×|✕|x|fechar)$/.test(txt)&&el.closest('#vc-mapa-filiais-tela')){var gate=document.querySelector('#vc-gate-gps-cliente');var card=document.querySelector('#vc-mu-card');
  if(gate&&vis(gate)){e.preventDefault();e.stopPropagation();gate.style.display='none';return}
  var mapa=document.getElementById('vc-mapa-filiais-tela');if(mapa&&/fechar|×|✕/.test(txt)&&el.closest('.vc-mp-topo')){e.preventDefault();e.stopPropagation();mapa.style.display='none';location.hash='';window.scrollTo(0,0);return}}
 /* barra Fechar fecha folha/modal */
 if(/^(fechar|✕ fechar|× fechar)$/.test(txt)){var folha=el.closest('.v155-folha,.v150-folha,.v149-folha,.vc-detail-dialog,.vc-detail');if(folha){e.preventDefault();e.stopPropagation();folha.remove();return}}
 /* Pedidos menu não fica sobre mapa/login */
 if(txt==='pedidos'){document.querySelectorAll('#vc-mapa-filiais-tela').forEach(function(m){m.style.display='none'});location.hash='#caderno'}
},true);
varre();setInterval(varre,600);
})();
/* v155 totais únicos + abertura limpa */
(function(){'use strict';function n(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function money(t){var m=/R\$\s*([\d.]+,\d{2})/.exec(t||'');return m?parseFloat(m[1].replace(/\./g,'').replace(',','.')):0}
function fmt(v){return 'R$ '+v.toFixed(2).replace('.',',')}
function totais(){var c=document.getElementById('caderno');if(!c)return;var rem=[].slice.call(c.querySelectorAll('button')).filter(function(b){return /remover/i.test(b.textContent)&&b.offsetParent!==null});var total=0;rem.forEach(function(b){var item=b.closest('article,li,.vc-orc-item,[class*=item]')||b.parentElement;total+=(function(t){var m=/subtotal[^R]*R\$\s*([\d.]+,\d{2})/i.exec(t||'');if(m)return parseFloat(m[1].replace(/\./g,'').replace(',','.'));var ms=(t||'').match(/R\$\s*[\d.]+,\d{2}/g);return ms?money(ms[ms.length-1]):0})(item&&item.textContent)});
 document.querySelectorAll('*').forEach(function(el){if(el.children.length)return;var t=el.textContent.trim();
  if(/^\d+\s+itens?\s*[•·-]?\s*R\$/.test(t))el.textContent=rem.length+(rem.length===1?' item':' itens')+' • '+fmt(total);
  else if(/^(total estimado|total|subtotal)\b/i.test(t)&&/R\$/.test(t)&&el.closest('#caderno'))el.textContent=t.replace(/R\$\s*[\d.]+,\d{2}/,fmt(total));});
 document.querySelectorAll('#stickyTotal,.sticky-total,[data-pedido-total]').forEach(function(el){el.textContent=fmt(total)});}
setInterval(function(){try{totais()}catch(e){}},500);totais();})();
/* v155 ajustes agrupados rodada 38/37: menu, detalhe, visita limpa */
(function(){'use strict';
function n(t){return String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
window.addEventListener('click',function(e){var t=e.target;if(!t||!t.closest)return;var el=t.closest('a,button');if(!el)return;var txt=n(el.textContent);
 if(txt==='inicio'||txt==='início'){e.preventDefault();e.stopPropagation();document.querySelectorAll('#vc-mapa-filiais-tela,.v155-folha,.v150-folha').forEach(function(m){m.style.display='none'});history.replaceState(null,'','/');window.scrollTo({top:0,behavior:'smooth'});return}
 if(txt==='pedidos'){e.preventDefault();e.stopPropagation();document.querySelectorAll('#vc-mapa-filiais-tela').forEach(function(m){m.style.display='none'});location.hash='#caderno';setTimeout(function(){var c=document.getElementById('caderno');if(c)c.scrollIntoView({block:'start'})},80);return}
},true);
function detalhe(){document.querySelectorAll('.vc-detail-dialog,.vc-detail,[class*="detalhe"]').forEach(function(m){
 if(getComputedStyle(m).display==='none')return;m.style.overflowY='auto';m.style.maxHeight='92dvh';
 m.querySelectorAll('input[type=number],input[inputmode]').forEach(function(i){i.style.pointerEvents='auto';i.disabled=false});
 m.querySelectorAll('button,a').forEach(function(b){if(/ouvir|descricao|video|adicionar|quantidade/.test(n(b.textContent))){b.style.pointerEvents='auto';b.disabled=false}});});}
function visitaLimpa(){var f=document.getElementById('vc-agendamento');if(!f)return;
 f.querySelectorAll('img').forEach(function(i){i.onerror=function(){i.style.display='none'};if(i.complete&&!i.naturalWidth)i.style.display='none'});}
setInterval(function(){try{detalhe();visitaLimpa()}catch(e){}},700);})();
