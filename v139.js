/* v139 — novas telas 1-6 + defeitos prints v138 (26/12).
   Busca/perfil/visita/Pix/acompanhamento sobre fluxos reais
   existentes; dado real ou "ainda sem", nada inventado.
   Sem preço/Pix/contrato novo, nenhum envio falso. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v139');
function $(id){return document.getElementById(id)}
function norm(t){return String(t||'').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'').trim()}
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){
  return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function rota(){return String(location.pathname||'').replace(/\/+$/,'')||'/'}
function visivel(el){if(!el)return false;var st=getComputedStyle(el);
  return st.display!=='none'&&st.visibility!=='hidden'&&el.getClientRects().length>0}
function moeda(v){return 'R$ '+(Number(v)||0).toLocaleString('pt-BR',
  {minimumFractionDigits:2,maximumFractionDigits:2})}
function hojeSP(desloc){
  var d=new Date(Date.now()+(desloc||0)*86400000);
  try{return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',
    year:'numeric',month:'2-digit',day:'2-digit'}).format(d)}
  catch(e){return d.toISOString().slice(0,10)}
}

/* ===== menu 4 todas as rotas + flutuante sem duplicar ===== */
function menu4(){
  document.querySelectorAll('.bottom,.vc-ag-menu').forEach(function(menu){
    var itens=Array.prototype.slice.call(menu.querySelectorAll(':scope > a,:scope > button'));
    var por={};
    itens.forEach(function(it){
      var t=norm(it.textContent);
      if(/inicio/.test(t))por.inicio=it;
      else if(/servicos/.test(t)){por.servicos=it;it.classList.add('v139-menu-oculto');it.style.display='none'}
      else if(/seu pedido|pedidos/.test(t))por.pedidos=it;
      else if(/mapa/.test(t))por.mapa=it;
      else if(/perfil/.test(t))por.perfil=it;
    });
    if(por.pedidos){
      Array.prototype.forEach.call(por.pedidos.childNodes,function(n){
        if(n.nodeType===3&&/Seu Pedido/i.test(n.textContent))
          n.textContent=n.textContent.replace(/Seu Pedido/i,'Pedidos');
      });
    }
    [por.inicio,por.mapa,por.pedidos,por.perfil].forEach(function(it){
      if(it)menu.appendChild(it);
    });
    menu.classList.add('v139-menu4');
  });
}
function flutuante(){
  var home=!!($('v138-abertura')&&visivel($('v138-abertura')));
  var pedido=!!($('sendBudgetProBtn')&&visivel($('sendBudgetProBtn')));
  var calc=!!($('calculadora')&&visivel($('calculadora'))
    &&/calculadora/.test(location.hash||''));
  var mapa=!!($('vc-mapa-filiais-tela')&&visivel($('vc-mapa-filiais-tela')));
  var ag=rota()==='/agendamento'||!!($('vc-agendamento')&&visivel($('vc-agendamento')));
  var falarNaTela=Array.prototype.some.call(
    document.querySelectorAll('.v138-falar-home,.v138-falar-pedido'),
    function(b){return visivel(b)});
  document.body.classList.toggle('v139-sem-flutuante',
    home||pedido||calc||mapa||ag||falarNaTela);
}

/* ===== 2 busca/profissionais perto ===== */
function listaMapa(el){
  try{if(typeof window.vcMapaListaAtual==='function')
    return window.vcMapaListaAtual(el)||[]}catch(e){}
  return el._extras||[];
}
function disponivel(f){
  try{return typeof window.statusOf==='function'
    &&window.statusOf(f)[0]==='online'}catch(e){return false}
}
function distancia(f){
  try{if(typeof window.vcMpDistancia==='function'){
    var d=window.vcMpDistancia(f);return (d==null||!isFinite(d))?null:Number(d);
  }}catch(e){}
  return null;
}
function fmtDist(d){return d<1?Math.round(d*1000)+' m'
  :d.toFixed(1).replace('.',',')+' km'}
function nomePro(f){
  try{if(typeof window.vcNomePublicoPro==='function')
    return window.vcNomePublicoPro(f)}catch(e){}
  return f.nome||'Profissional';
}
function pedirVisita(f){
  try{sessionStorage.setItem('vc-v139-profissional',nomePro(f))}catch(e){}
  location.href='/agendamento?profissional='+encodeURIComponent(nomePro(f));
}
var ordemMapa='perto';
function ordenar(el){
  var linhas=el.querySelector('.vc-mp-linhas');if(!linhas)return;
  var wraps=Array.prototype.slice.call(linhas.querySelectorAll('.v138-linha-wrap'));
  if(wraps.length<2)return;
  var lista=listaMapa(el),por={};
  lista.forEach(function(f){por[String(f.uid||f.nome)]=f});
  wraps.sort(function(a,b){
    var la=a.querySelector('.vc-mp-linha-pro'),lb=b.querySelector('.vc-mp-linha-pro');
    var fa=la&&por[la.getAttribute('data-mp-linha')],
        fb=lb&&por[lb.getAttribute('data-mp-linha')];
    if(!fa||!fb)return 0;
    if(ordemMapa==='disponivel'){
      var dd=(disponivel(fb)?1:0)-(disponivel(fa)?1:0);
      if(dd)return dd;
    }
    var da=distancia(fa),db=distancia(fb);
    if(da==null&&db==null)return 0;
    if(da==null)return 1;if(db==null)return -1;
    return da-db;
  });
  wraps.forEach(function(w){linhas.appendChild(w)});
}
function buscaProfissionais(el){
  var card=el.querySelector('#vc-mu-card');if(!card)return;
  var linhas=card.querySelector('.vc-mp-linhas');
  if(linhas&&!card.querySelector('.v139-ordenar')){
    var ord=document.createElement('div');ord.className='v139-ordenar';
    ord.innerHTML='<b>Ordenar por</b>'
      +'<button type="button" data-ordem="perto">Perto de mim</button>'
      +'<button type="button" data-ordem="disponivel">Disponível agora</button>';
    linhas.parentNode.insertBefore(ord,linhas);
    ord.querySelectorAll('button').forEach(function(b){
      b.onclick=function(){ordemMapa=b.getAttribute('data-ordem');
        ord.querySelectorAll('button').forEach(function(x){
          x.classList.toggle('ativo',x===b)});ordenar(el)};
    });
    ord.querySelector('[data-ordem="perto"]').classList.add('ativo');
  }
  var lista=listaMapa(el),por={};
  lista.forEach(function(f){por[String(f.uid||f.nome)]=f});
  el.querySelectorAll('.vc-mp-linha-pro').forEach(function(linha){
    var wrap=linha.closest('.v138-linha-wrap')||linha.parentNode;
    if(!wrap||wrap.__v139)return;wrap.__v139=true;
    var f=por[linha.getAttribute('data-mp-linha')];
    if(!f)return;
    var disp=disponivel(f),d=distancia(f);
    var info=document.createElement('p');info.className='v139-linha-info';
    info.textContent=(disp?'● Disponível agora':'● Indisponível agora')
      +' • '+(d!=null?fmtDist(d)+' de você (rota)'
        :((f.bairro||'')+(f.cidade?', '+f.cidade:'')
          +' • ponto do bairro/cidade do cadastro'))
      +' • Visita pela rota, base R$ 3,00/km conforme o transporte';
    wrap.appendChild(info);
    var acoes=document.createElement('div');acoes.className='v139-linha-acoes';
    if(disp){
      var pedir=document.createElement('button');pedir.type='button';
      pedir.className='v139-pedir-visita';pedir.textContent='🗓️ Pedir visita';
      pedir.onclick=function(e){e.preventDefault();e.stopPropagation();pedirVisita(f)};
      acoes.appendChild(pedir);
    }
    var perfil=document.createElement('button');perfil.type='button';
    perfil.className='v139-ver-perfil';perfil.textContent='Ver perfil';
    perfil.onclick=function(e){e.preventDefault();e.stopPropagation();linha.click()};
    acoes.appendChild(perfil);
    wrap.appendChild(acoes);
    /* "Adicionar" não é ação de profissional */
    wrap.querySelectorAll('button').forEach(function(b){
      if(/^\s*\+?\s*Adicionar/i.test(b.textContent||'')
        &&b!==pedir&&b!==perfil)b.remove();
    });
  });
}

/* ===== 3 perfil do profissional ===== */
function perfilProfissional(el){
  if(!el.classList.contains('profissional-selecionado'))return;
  var card=el.querySelector('#vc-mu-card');if(!card)return;
  var f=el._alvo;if(!f)return;
  var chave=String(f.uid||f.nome);
  var antigo=card.querySelector('.v139-perfil');
  if(antigo&&antigo.getAttribute('data-pro')===chave)return;
  if(antigo)antigo.remove();
  var disp=disponivel(f),d=distancia(f);
  var aval=(typeof f.avaliacao==='number'&&f.avaliacao>0&&f.avaliacao<=5)
    ?'★ '+f.avaliacao.toFixed(1).replace('.',',')
      +(f.avaliacoes?' ('+f.avaliacoes+' avaliações)':''):'';
  var obras=(typeof f.obras==='number'&&f.obras>0)?f.obras+' obras registradas':'';
  var resp=f.tempoResposta||f.respostaMedia||'';
  var historico=[aval,obras,resp?('Responde em '+resp):''].filter(Boolean).join(' • ');
  var servicos=[];
  if(f.servicos)servicos=String(f.servicos).split(/[,;]/).map(function(s){return s.trim()}).filter(Boolean);
  if(!servicos.length&&f.categorias)servicos=f.categorias.slice();
  if(!servicos.length&&f.categoria)servicos=[f.categoria];
  var box=document.createElement('section');box.className='v139-perfil';
  box.setAttribute('data-pro',chave);
  box.innerHTML='<h3>'+esc(nomePro(f))+'</h3>'
    +'<p>'+esc(f.categoria||'Profissional')+' • '
    +esc([f.bairro,f.cidade].filter(Boolean).join(', ')||'Bairro no cadastro')+'</p>'
    +'<p>'+(disp?'● Disponível agora — GPS ligado':'● Indisponível agora')
    +(d!=null?' • '+fmtDist(d)+' de você (rota)'
      :' • ponto do bairro/cidade do cadastro, sem GPS')+'</p>'
    +(historico?'<p>'+esc(historico)+'</p>'
      :'<p>Profissional na Viana ainda sem avaliações ou obras registradas aqui.</p>')
    +'<p>Visita técnica pela rota, base <b>R$ 3,00/km</b> conforme o transporte do profissional. Sem preço fixo inventado: o total sai da distância real.</p>'
    +'<div class="v139-chips">'+servicos.slice(0,8).map(function(s){
        return '<button type="button" data-servico="'+esc(s)+'">'+esc(s)+'</button>';
      }).join('')+'</div>'
    +'<div class="v139-perfil-acoes">'
    +(disp?'<button type="button" class="v139-pedir-visita">🗓️ Pedir visita</button>'
      +'<button type="button" class="v139-conversar-site">💬 Conversar no site</button>'
      :'<p role="alert">Indisponível agora: não recebe mensagem, pedido nem Pix. Escolha um profissional verde, disponível.</p>')
    +'</div>';
  card.appendChild(box);
  box.querySelectorAll('[data-servico]').forEach(function(b){
    b.onclick=function(){
      location.href='/#calculadora';
      setTimeout(function(){
        var inp=$('vc-buscar');
        if(inp){inp.value=b.getAttribute('data-servico');
          inp.dispatchEvent(new Event('input',{bubbles:true}));
          inp.dispatchEvent(new Event('change',{bubbles:true}))}
      },350);
    };
  });
  var pedir=box.querySelector('.v139-pedir-visita');
  if(pedir)pedir.onclick=function(){pedirVisita(f)};
  var conv=box.querySelector('.v139-conversar-site');
  if(conv)conv.onclick=function(){
    var btn=Array.prototype.filter.call(card.querySelectorAll('button'),
      function(x){return /conversar|chat/i.test(x.textContent||'')
        &&!x.classList.contains('v139-conversar-site')&&!x.disabled&&visivel(x)})[0];
    if(btn)btn.click();
    else location.hash='#chat';
  };
  /* X/Fechar inteiro volta para a lista */
  var fechar=card.querySelector('.v138-fechar-card,#vc-pd-fechar-lista,.vc-pd-fechar-cartao');
  if(fechar&&!/Fechar/.test(fechar.textContent||''))fechar.textContent='✕ Fechar';
}

/* ===== 4 pedir visita / agendamento ===== */
function visitaAgendamento(){
  var form=$('vc-agendamento');if(!form||!visivel(form))return;
  var prof=$('vc-ag-prof');
  if(prof&&!prof.value){
    var nome='';
    try{nome=new URLSearchParams(location.search).get('profissional')
      ||sessionStorage.getItem('vc-v139-profissional')||''}catch(e){}
    if(nome){prof.value=nome;
      prof.dispatchEvent(new Event('input',{bubbles:true}));
      prof.dispatchEvent(new Event('change',{bubbles:true}))}
  }
  if(form.querySelector('.v139-visita-box')){resumoVisita();return}
  var confirmar=$('vc-ag-confirmar');if(!confirmar)return;
  var box=document.createElement('section');box.className='v139-visita-box';
  box.innerHTML='<h3>Pedir visita</h3>'
    +'<p>Endereço da obra com bairro e referência. O endereço completo não aparece no link público.</p>'
    +'<div class="v139-dias"><button type="button" data-dia="0">Hoje</button>'
    +'<button type="button" data-dia="1">Amanhã</button>'
    +'<button type="button" data-dia="calendario">Calendário</button></div>'
    +'<p><b>Urgência</b> — o acréscimo aparece antes de confirmar:</p>'
    +'<div class="v139-urgencias">'
    +'<button type="button" data-urg="Normal">Normal</button>'
    +'<button type="button" data-urg="Urgente">Urgente +30%</button>'
    +'<button type="button" data-urg="Emergência">Emergência +50%</button></div>'
    +'<button type="button" class="v139-trocar-end">Trocar endereço — buscar ou usar GPS</button>'
    +'<p class="v139-resumo" id="v139-resumo-visita"></p>'
    +'<p>Descrição curta e foto/vídeo são opcionais na conversa, depois da confirmação. Login/contato só na confirmação, dado informado uma vez.</p>'
    +'<p><b>O profissional sai após o escritório confirmar o pagamento.</b></p>';
  confirmar.parentNode.insertBefore(box,confirmar);
  box.querySelectorAll('[data-dia]').forEach(function(b){
    b.onclick=function(){
      box.querySelectorAll('[data-dia]').forEach(function(x){
        x.classList.toggle('ativo',x===b)});
      var data=$('vc-ag-data');if(!data)return;
      if(b.getAttribute('data-dia')==='calendario'){
        data.focus();data.scrollIntoView({block:'center',behavior:'smooth'});
        try{if(data.showPicker)data.showPicker()}catch(e){}
      }else{
        data.value=hojeSP(Number(b.getAttribute('data-dia')));
        data.dispatchEvent(new Event('input',{bubbles:true}));
        data.dispatchEvent(new Event('change',{bubbles:true}));
      }
      resumoVisita();
    };
  });
  box.querySelectorAll('[data-urg]').forEach(function(b){
    b.onclick=function(){
      box.querySelectorAll('[data-urg]').forEach(function(x){
        x.classList.toggle('ativo',x===b)});
      try{sessionStorage.setItem('vc-v139-urgencia',b.getAttribute('data-urg'))}catch(e){}
      var sel=$('vc-ag-urgencia');
      if(sel){sel.value=b.getAttribute('data-urg');
        sel.dispatchEvent(new Event('change',{bubbles:true}))}
      resumoVisita();
    };
  });
  var urgSalva='Normal';
  try{urgSalva=sessionStorage.getItem('vc-v139-urgencia')||'Normal'}catch(e){}
  var btnUrg=box.querySelector('[data-urg="'+urgSalva+'"]')
    ||box.querySelector('[data-urg="Normal"]');
  if(btnUrg)btnUrg.classList.add('ativo');
  box.querySelector('.v139-trocar-end').onclick=function(){
    var end=$('vc-ag-endereco'),bairro=$('vc-ag-bairro');
    if(end){end.focus();end.scrollIntoView({block:'center',behavior:'smooth'})}
    if(!navigator.geolocation)return;
    navigator.geolocation.getCurrentPosition(function(){
      var r=$('v139-resumo-visita');
      if(r)r.textContent='GPS consentido ativado para a rota. Confira rua, número, bairro e referência nos campos acima.';
      if(bairro&&!bairro.value)bairro.focus();
    },function(){
      var r=$('v139-resumo-visita');
      if(r)r.textContent='GPS não permitido. Digite rua, número, bairro e referência — a visita continua pelo endereço informado.';
    },{enableHighAccuracy:true,timeout:10000});
  };
  ['vc-ag-data','vc-ag-hora','vc-ag-bairro','vc-ag-endereco','vc-ag-prof']
    .forEach(function(id){var el=$(id);
      if(el&&!el.__v139){el.__v139=true;
        el.addEventListener('input',resumoVisita);
        el.addEventListener('change',resumoVisita)}});
  resumoVisita();
}
function resumoVisita(){
  var r=$('v139-resumo-visita');if(!r)return;
  var data=$('vc-ag-data'),hora=$('vc-ag-hora'),bairro=$('vc-ag-bairro'),
      prof=$('vc-ag-prof');
  var urg='Normal';
  try{urg=sessionStorage.getItem('vc-v139-urgencia')||'Normal'}catch(e){}
  var pct=urg==='Urgente'?30:(urg==='Emergência'?50:0);
  var dados=$('vc-ag-rota-dados');
  var km=dados?Number(dados.getAttribute('data-km')):NaN;
  var valor=dados?Number(dados.getAttribute('data-valor')):NaN;
  var partes=[];
  if(prof&&prof.value)partes.push('Profissional: '+prof.value);
  if(data&&data.value)partes.push('Dia: '+data.value.split('-').reverse().join('/'));
  if(hora&&hora.value)partes.push('Hora: '+hora.value);
  if(bairro&&bairro.value)partes.push('Bairro: '+bairro.value);
  partes.push('Urgência: '+urg+(pct?' (+'+pct+'%)':' (sem acréscimo)'));
  if(isFinite(km)&&km>0&&isFinite(valor)&&valor>0){
    var total=Math.round(valor*(1+pct/100)*100)/100;
    partes.push('Distância pela rota: '+fmtDist(km)
      +' • visita base R$ 3,00/km conforme transporte • total '
      +moeda(total)+' (sem desconto escondido)');
  }else{
    partes.push('Distância e total saem pela rota real, base R$ 3,00/km conforme o transporte — sem GPS dos dois lados, nenhum valor fechado é inventado.');
  }
  r.textContent=partes.join(' • ');
}

/* ===== 5 Pix + 6 acompanhamento ===== */
function pixTelas(){
  document.querySelectorAll('#vc-pix-direto,#vc-mu-pix-detalhe,.vc-cli-pix')
    .forEach(function(box){
      if(!visivel(box)||box.__v139)return;box.__v139=true;
      var txt=box.textContent||'';
      var codigo=(/Código da visita:\s*([A-Za-z0-9-]+)/.exec(txt)||[])[1]||'';
      var valor=(/R\$\s*[\d.]+,\d{2}/.exec(txt)||[])[0]||'';
      var extra=document.createElement('div');extra.className='v139-pix-box';
      extra.innerHTML='<p><b>Recebedor:</b> Viana Construção • CNPJ 40.232.119/0001-04'
        +(valor?' • <b>Valor exato:</b> '+esc(valor):'')+'</p>'
        +(codigo?'<p><b>Código da visita:</b> '+esc(codigo)+'</p>':'')
        +'<p class="v139-pix-estado">Aguardando pagamento. Ao tocar em “Já paguei”, fica aguardando conferência do escritório — não confirma sozinho.</p>'
        +'<div class="v139-pix-acoes">'
        +'<label class="v139-comprovante">📎 Anexar comprovante (opcional)'
        +'<input type="file" accept="image/*,.pdf" hidden></label>'
        +'<button type="button" class="v139-voltar-pedidos">✕ Voltar para Pedidos</button>'
        +'<button type="button" class="v139-cancelar-pix">Cancelar esta visita</button>'
        +'</div><p class="v139-pix-msg" role="status"></p>';
      box.appendChild(extra);
      var arquivo=extra.querySelector('input[type="file"]');
      arquivo.onchange=function(){
        var msg=extra.querySelector('.v139-pix-msg');
        if(arquivo.files&&arquivo.files[0])
          msg.textContent='Comprovante selecionado: '+arquivo.files[0].name
            +'. Ele acompanha a conferência do escritório.';
      };
      extra.querySelector('.v139-voltar-pedidos').onclick=function(){
        var direto=$('vc-pix-direto');if(direto)direto.remove();
        location.hash='#caderno';
      };
      extra.querySelector('.v139-cancelar-pix').onclick=function(){
        if(!window.confirm('Cancelar esta visita? O agendamento não é apagado sem você confirmar o cancelamento na conversa.'))return;
        var cancelar=document.querySelector('#vc-mu-cancelar-visita');
        if(cancelar&&visivel(cancelar)){cancelar.click();return}
        var msg=extra.querySelector('.v139-pix-msg');
        msg.textContent='Cancelamento separado: confirme na conversa/Pedidos para o escritório registrar. Nada foi cancelado sozinho aqui.';
        location.hash='#caderno';
      };
      /* Já paguei existente: estado aguardando conferência */
      box.querySelectorAll('button').forEach(function(b){
        if(/já paguei/i.test(b.textContent||'')&&!b.__v139){
          b.__v139=true;
          b.addEventListener('click',function(){
            var estado=extra.querySelector('.v139-pix-estado');
            if(estado)estado.textContent='⏳ Aguardando conferência do escritório'
              +(codigo?' • código '+codigo:'')
              +'. O escritório e o profissional são avisados pelo fluxo da visita; a saída libera após a conferência.';
          });
        }
        if(/copiar código/i.test(b.textContent||'')&&!b.__v139copia){
          b.__v139copia=true;
          b.addEventListener('click',function(){
            setTimeout(function(){
              if(!/copiado/i.test(b.textContent||''))
                b.textContent='✓ Código copiado — cole no banco';
            },350);
          });
        }
      });
    });
}
function acompanhamento(){
  var tela=$('vc-mapa-uber');
  if(!tela||!visivel(tela))return;
  var card=tela.querySelector('#vc-mu-card');if(!card)return;
  if(card.querySelector('.v139-acompanhamento'))return;
  var txt=(tela.textContent||'');
  var status='Status da visita';
  if(/aguardando confer[êe]ncia|confer[êe]ncia do escrit/i.test(txt))
    status='⏳ Aguardando conferência do escritório';
  else if(/pagamento confirmado|visita paga|pix confirmado/i.test(txt))
    status='✅ Pagamento confirmado';
  else if(/chegou|profissional no local/i.test(txt))
    status='📍 Profissional chegou';
  else if(/a caminho|rota ao vivo|sa[íi]u/i.test(txt))
    status='🚗 Profissional a caminho';
  var codigo=(/Código da visita:\s*([A-Za-z0-9-]+)/.exec(txt)||[])[1]||'';
  var box=document.createElement('section');
  box.className='v139-visita-box v139-acompanhamento';
  box.innerHTML='<h3>'+esc(status)+'</h3>'
    +(codigo?'<p><b>Código da visita:</b> '+esc(codigo)+'</p>':'')
    +'<p>Progresso: <b>Saída → Obra</b>. Tempo, distância e chegada só aparecem da rota real, com GPS consentido durante a visita.</p>'
    +'<div class="v139-perfil-acoes">'
    +'<button type="button" class="v139-conversar-site">💬 Conversar no site</button>'
    +'<button type="button" class="v139-ver-detalhes">Ver detalhes</button>'
    +'<button type="button" class="v139-ver-perfil v139-x-pedidos">✕ Pedidos</button>'
    +'</div><div class="v139-detalhes" hidden>'
    +'<p><b>Cancelar ou remarcar:</b> use Cancelar visita nesta tela ou peça remarcação na conversa. Cancelar pede confirmação e para a rota; remarcar mantém o código e o escritório confirma o novo horário. Nada muda sozinho.</p>'
    +'</div>';
  card.insertBefore(box,card.firstChild);
  box.querySelector('.v139-conversar-site').onclick=function(){
    var b=tela.querySelector('#vc-mu-voltar-conversa');
    if(b)b.click();else location.hash='#chat';
  };
  box.querySelector('.v139-ver-detalhes').onclick=function(){
    var d=box.querySelector('.v139-detalhes');d.hidden=!d.hidden;
    this.textContent=d.hidden?'Ver detalhes':'Ocultar detalhes';
  };
  box.querySelector('.v139-x-pedidos').onclick=function(){
    location.hash='#caderno';
  };
}

/* cadastro: sugestão dentro da tela; login Esqueci inteiro */
function cadastroLogin(){
  document.querySelectorAll('.v125-lista,[class*="sugest"]').forEach(function(el){
    el.style.position='static';el.style.maxWidth='100%';
    el.style.left='auto';el.style.right='auto';
  });
  var login=$('vc-login-tela');
  if(login&&visivel(login)){
    login.querySelectorAll('a,button').forEach(function(b){
      if(/esqueci/i.test(b.textContent||''))b.classList.add('v139-esqueci');
    });
  }
}

function varre(){
  try{
    menu4();flutuante();cadastroLogin();
    var mapa=$('vc-mapa-filiais-tela');
    if(mapa&&visivel(mapa)){buscaProfissionais(mapa);perfilProfissional(mapa)}
    visitaAgendamento();pixTelas();acompanhamento();
  }catch(e){}
}
varre();setInterval(function(){varre()},800);
if(window.MutationObserver){
  var ag=false;
  new MutationObserver(function(){
    if(ag)return;ag=true;setTimeout(function(){ag=false;varre()},180);
  }).observe(document.body,{childList:true,subtree:true});
}

/* ===== supervisão ao vivo v138 + conversa tela 7 ===== */
var V139_IMAGENS={"Casa": "data:image/webp;base64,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", "Muro": "data:image/webp;base64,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", "Laje": "data:image/webp;base64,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", "Banheiro": "data:image/webp;base64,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"};
function fotosAbertura(){
  var busca=document.querySelector('.v138-busca input');
  if(busca&&window.innerWidth<520)busca.placeholder='Pedreiro, Eletricista...';
  document.querySelectorAll('.v138-card').forEach(function(card){
    var nome=(card.textContent||'').trim();
    var img=card.querySelector('img');
    if(img&&V139_IMAGENS[nome]&&img.src!==V139_IMAGENS[nome])
      img.src=V139_IMAGENS[nome];
    if(img)img.onerror=function(){img.style.display='none'};
  });
}
function splashUmaVez(){
  var sp=$('vc-abertura');if(!sp)return;
  try{
    if(sessionStorage.getItem('vc-v139-splash')){
      sp.classList.add('v139-splash-uma-vez');sp.style.display='none';return;
    }
    sessionStorage.setItem('vc-v139-splash','1');
  }catch(e){}
  setTimeout(function(){sp.style.display='none'},1100);
}
function mapaAoVivo(el){
  el.querySelectorAll('.vc-mp-painel,.vc-mp-lateral').forEach(function(p){p.remove()});
  el.querySelectorAll('.vc-mp-pin').forEach(function(pin){
    var b=pin.querySelector('.vc-mp-pin-label b');if(!b)return;
    var m=/^(\d+)\s+profissionais/i.exec(String(b.textContent||'').trim());
    if(m){pin.classList.add('v139-cluster','v124-cluster');b.textContent=m[1];
      var label=pin.querySelector('.vc-mp-pin-label');
      if(label){label.style.display='grid';label.style.visibility='visible';label.style.opacity='1'}}
  });
  var card=el.querySelector('#vc-mu-card');
  if(card&&!el.classList.contains('profissional-selecionado')){
    card.classList.add('v138-lista-visivel','expandido');
    card.classList.remove('recolhida');
    var linhas=card.querySelector('.vc-mp-linhas');
    if(linhas)linhas.style.display='block';
  }
  var barra=el.querySelector('.v124-barra');
  if(barra){barra.style.display='flex';barra.style.visibility='visible';barra.style.opacity='1'}
  var status=el.querySelector('#vc-mf-status');
  if(status)status.classList.toggle('v139-status-visivel',
    !!(status.textContent||'').trim());
  /* Conversar disponível: lê também o texto real da linha */
  el.querySelectorAll('.v138-linha-wrap').forEach(function(wrap){
    if(wrap.querySelector('.v138-conversar'))return;
    var linha=wrap.querySelector('.vc-mp-linha-pro');if(!linha)return;
    var txt=linha.textContent||'';
    var disp=/disponível|gps ligado/i.test(txt)&&!/indisponível/i.test(txt);
    if(!disp)return;
    var b=document.createElement('button');b.type='button';
    b.className='v138-conversar';b.textContent='💬 Conversar';
    b.onclick=function(e){e.preventDefault();e.stopPropagation();linha.click();
      var n=0,t=setInterval(function(){n++;
        var c=el.querySelector('#vc-mu-card,#vc-mf-card');
        var btn=c&&Array.prototype.filter.call(c.querySelectorAll('button'),
          function(x){return /conversar|chat/i.test(x.textContent||'')
            &&!x.disabled&&visivel(x)})[0];
        if(btn){clearInterval(t);btn.click()}else if(n>12)clearInterval(t);
      },250)};
    wrap.appendChild(b);
    var ind=wrap.querySelector('.v138-indisponivel,.v139-linha-info');
    if(ind&&/indisponível/i.test(ind.textContent||''))ind.remove();
  });
}
function codigoInvalido139(){
  if(rota()!=='/agendamento')return;
  var ov=$('vc-agendamento');
  if(!ov||!/Link não encontrado/.test(ov.textContent||''))return;
  document.body.classList.add('v139-sem-flutuante');
  ov.querySelectorAll('a,button').forEach(function(b){
    if(/whatsapp|copiar|falar/i.test(b.textContent||'')
      ||/wa\.me|whatsapp/i.test(b.getAttribute('href')||''))b.remove();
  });
}
function bairroSugestao(){
  document.querySelectorAll('.v125-lista,[class*="sugest"]').forEach(function(el){
    el.style.position='static';el.style.width='100%';el.style.maxWidth='100%';
    el.style.minWidth='0';el.style.overflowX='hidden';
    el.querySelectorAll('*').forEach(function(x){
      x.style.whiteSpace='normal';x.style.overflowWrap='break-word';
      x.style.maxWidth='100%';
    });
  });
}
function conversaTela7(){
  var chat=$('vc-chat');if(!chat||!visivel(chat))return;
  if(!chat.querySelector('.v139-ver-mapa-chat')){
    var topo=chat.querySelector('header,.vc-chat-topo,.vc-conversa-topo')||chat.firstElementChild;
    if(topo){
      var b=document.createElement('button');b.type='button';
      b.className='v139-ver-mapa-chat';b.textContent='⌖ Ver mapa';
      b.onclick=function(){location.href='/profissionais_disponiveis'};
      topo.appendChild(b);
    }
  }
  var campo=chat.querySelector('textarea,input[type="text"]');
  if(campo&&!chat.querySelector('.v139-respostas-rapidas')){
    var box=document.createElement('div');box.className='v139-respostas-rapidas';
    ['Estou na obra','Estou no portão','Preciso reagendar'].forEach(function(t){
      var b=document.createElement('button');b.type='button';b.textContent=t;
      b.onclick=function(){campo.value=t;
        campo.dispatchEvent(new Event('input',{bubbles:true}));campo.focus()};
      box.appendChild(b);
    });
    campo.parentNode.insertBefore(box,campo);
  }
}
var varre139Base=varre;
varre=function(){
  varre139Base();
  try{
    fotosAbertura();splashUmaVez();codigoInvalido139();bairroSugestao();
    conversaTela7();
    var mapa=$('vc-mapa-filiais-tela');
    if(mapa&&visivel(mapa))mapaAoVivo(mapa);
    if(location.hash==='#projetos'||location.hash==='#projetos-engenharia'){
      var p=$('projetos-engenharia');
      if(p&&!p.__v139){p.__v139=true;
        setTimeout(function(){p.scrollIntoView({block:'start'})},150)}
    }
  }catch(e){}
};

window.__vcV139={ordenar:ordenar,resumoVisita:resumoVisita,menu4:menu4};
})();
