/* v125 — rota /cadastro_de_profissionais: todos os botões funcionando
   e design corrigido (gerente, 26/12/2026). Sem preço/Pix/regra. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v125');
var CATS=['Pedreiro','Pintor','Eletricista','Encanador / Bombeiro hidráulico',
 'Azulejista','Gesseiro','Carpinteiro','Telhador','Calheiro',
 'Armador de ferragens','Vidraceiro','Servente / Ajudante',
 'Engenheiro civil','Manutenção de climatizadores','Técnico de climatizadores','Mecânico de climatizadores','Soldador','Serralheiro','Marceneiro','Impermeabilizador','Desentupidor','Jardineiro','Piscineiro'];
var CIDADES=['Teresina','Timon','Parnaíba','Picos','Floriano','Campo Maior',
 'Piripiri','Altos','Barras','União','José de Freitas','São Luís',
 'São José de Ribamar','Paço do Lumiar','Caxias','Codó','Imperatriz',
 'Açailândia','Bacabal','Balsas','Santa Inês','Chapadinha','Fortaleza',
 'Recife','Salvador','Brasília','Goiânia','Belo Horizonte','São Paulo',
 'Rio de Janeiro','Outra cidade'];
function $(id){return document.getElementById(id)}
function rotaCp(){
  try{var p=String(location.pathname||'').replace(/\/+$/,'');
    return p==='/cadastro_de_profissionais'||location.hash==='#cadastro_de_profissionais'
      ||/[?&]cadastro_de_profissionais=1(?:&|$)/.test(location.search||'');
  }catch(e){return false}
}
function semAcento(s){return String(s||'').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function caixa(){return document.querySelector('#vc-chat .vc-box')}

/* ---------- uma tela por vez, sem fantasma ---------- */
function limpaFantasma(){
  if(!rotaCp())return;
  document.documentElement.classList.add('v125-cp');
  var body=$('vc-body');if(!body)return;
  /* v127: painel do profissional/admin/cliente aberto nao e
     fantasma — a v125 escondia tudo menos o titulo e o Sair */
  if(body.querySelector('.vc-pp-cab,.vc-pp-nav,.vc-pro-secao,.vc-mestre-cabeca,.vc-admin-tela,#vc-list,.vc-cli2-hero,#vc-cli-tela,#vc-ped-tela')){
    Array.prototype.forEach.call(body.children,function(el){
      el.classList.remove('v125-oculto');el.removeAttribute('aria-hidden');
    });
    return;
  }
  var tela=body.querySelector('.vc-cpl-tela,.vc-cp-tela,#vc-login-tela,.v113-cadastro')
    ||body.firstElementChild;
  Array.prototype.forEach.call(body.children,function(el){
    if(el!==tela&&!el.contains(tela)){
      el.classList.add('v125-oculto');el.setAttribute('aria-hidden','true');
    }else{el.classList.remove('v125-oculto');el.removeAttribute('aria-hidden')}
  });
  var bx=caixa();
  if(bx)Array.prototype.forEach.call(bx.children,function(el){
    if(el.id!=='vc-body'&&!el.classList.contains('vc-row')&&el.id!=='vc-sub'
       &&el.querySelector&&!el.querySelector('.vc-cpl-tela,.vc-cp-tela')){
      /* painel/conversas injetados fora do corpo da rota não aparecem */
      if(el.textContent&&/Conversas aguardando|Ativar notificações|Cancelamentos/.test(el.textContent))
        el.classList.add('v125-oculto');
    }
  });
}

/* ---------- logo sem V duplicado ---------- */
function logo(){
  document.querySelectorAll('.vc-cpl-logo b,.vc-cp-logo b').forEach(function(b){
    if(b.dataset.v125)return;b.dataset.v125='1';
    b.innerHTML='<span class="v125-v">V</span>IANA';
  });
}

/* ---------- rascunho sem senha ---------- */
var CHAVE='vc-cp-rascunho-v125';
var CAMPOS=['vc-cp-nome','vc-cp-cat','vc-cp-cidade','vc-cp-bairro',
 'vc-cp-disp','vc-cp-transporte','vc-cp-tel','vc-cp-email'];
function salvaRascunho(){
  try{
    if(!$('vc-cp-nome'))return;
    var d={quando:Date.now()};
    CAMPOS.forEach(function(id){var el=$(id);if(el)d[id]=el.value});
    var ac=$('vc-cp-aceite');d.aceite=!!(ac&&ac.checked);
    localStorage.setItem(CHAVE,JSON.stringify(d));
  }catch(e){}
}
function restauraRascunho(){
  try{
    var d=JSON.parse(localStorage.getItem(CHAVE)||'null');
    if(!d||Date.now()-(d.quando||0)>7*86400000)return;
    CAMPOS.forEach(function(id){
      var el=$(id);if(!el||d[id]===undefined||d[id]==='')return;
      if(el.readOnly||el.dataset.v126restaurado)return;
      el.dataset.v126restaurado='1';
      if(el.tagName==='SELECT'){
        var valida=Array.prototype.some.call(el.options,function(o){
          return o.value===d[id]||o.textContent===d[id]});
        if(valida)el.value=d[id];
      }else el.value=d[id];
    });
    var ac=$('vc-cp-aceite');
    if(ac&&!ac.dataset.v126restaurado){
      ac.dataset.v126restaurado='1';
      if(ac.checked!==!!d.aceite){ac.checked=!!d.aceite;
        ac.dispatchEvent(new Event('change',{bubbles:true}))}
    }
  }catch(e){}
}
function limpaRascunho(){try{localStorage.removeItem(CHAVE)}catch(e){}}

/* ---------- lista tocável (profissão, cidade, bairro) ---------- */
function listaTocavel(inp,itens,opcoes){
  if(!inp||inp.dataset.v125lista)return;
  inp.dataset.v125lista='1';
  inp.removeAttribute('list');
  var campo=inp.closest('.vc-cp-campo')||inp.parentElement;
  if(!campo)return;
  campo.style.position='relative';
  var lista=document.createElement('div');
  lista.className='v125-lista';lista.setAttribute('role','listbox');
  campo.appendChild(lista);
  var seta=document.createElement('button');
  seta.type='button';seta.className='v125-seta';seta.textContent='▾';
  seta.setAttribute('aria-label','Abrir lista de '+((opcoes&&opcoes.rotulo)||'opções'));
  campo.appendChild(seta);
  var ativa=-1,escolhidaEm=0;
  function filtrados(todos){
    var q=semAcento(inp.value.trim());
    if(todos||!q)return itens.slice();
    return itens.filter(function(x){return semAcento(x).indexOf(q)>=0});
  }
  function pinta(todos){
    var fs=filtrados(todos);ativa=-1;
    if(!fs.length){
      lista.innerHTML='<div class="v125-lista-vazia">Nenhuma opção com esse nome. '
        +((opcoes&&opcoes.livre)?'Pode digitar como é na sua cidade e continuar.'
          :'Apague um pouco e toque numa opção da lista.')+'</div>';
      return;
    }
    lista.innerHTML='';
    fs.forEach(function(x){
      var b=document.createElement('button');
      b.type='button';b.setAttribute('role','option');b.textContent=x;
      b.addEventListener('mousedown',function(ev){ev.preventDefault();escolhe(x)});
      b.addEventListener('click',function(){escolhe(x)});
      lista.appendChild(b);
    });
  }
  function abre(todos){pinta(todos);lista.classList.add('aberta')}
  function fecha(){lista.classList.remove('aberta')}
  function escolhe(x){
    escolhidaEm=Date.now();
    inp.value=x;fecha();
    inp.dispatchEvent(new Event('input',{bubbles:true}));
    inp.dispatchEvent(new Event('change',{bubbles:true}));
    fecha();salvaRascunho();
    try{inp.focus({preventScroll:true})}catch(e){try{inp.focus()}catch(e2){}}
    fecha();
  }
  function recemEscolhida(){return Date.now()-escolhidaEm<400}
  inp.addEventListener('focus',function(){if(!recemEscolhida())abre(true)});
  inp.addEventListener('click',function(ev){if(!recemEscolhida())abre(true)});
  inp.addEventListener('input',function(){
    if(recemEscolhida())fecha();else abre();
    salvaRascunho();
  });
  inp.addEventListener('keydown',function(ev){
    var botoes=lista.querySelectorAll('button');
    if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
      ev.preventDefault();if(!lista.classList.contains('aberta'))abre();
      ativa+=ev.key==='ArrowDown'?1:-1;
      if(ativa<0)ativa=botoes.length-1;
      if(ativa>=botoes.length)ativa=0;
      botoes.forEach(function(b,i){b.classList.toggle('ativa',i===ativa)});
      try{if(botoes[ativa])botoes[ativa].scrollIntoView({block:'nearest'})}catch(e){}
    }else if(ev.key==='Enter'&&lista.classList.contains('aberta')&&ativa>=0&&botoes[ativa]){
      ev.preventDefault();escolhe(botoes[ativa].textContent);
    }else if(ev.key==='Escape'){fecha()}
  });
  seta.addEventListener('click',function(ev){
    ev.preventDefault();ev.stopPropagation();
    if(lista.classList.contains('aberta'))fecha();else{inp.focus();abre(true)}
  });
  document.addEventListener('click',function(ev){
    if(!campo.contains(ev.target))fecha();
  });
  document.addEventListener('mousedown',function(ev){
    if(!campo.contains(ev.target))fecha();
  },true);
  document.addEventListener('touchstart',function(ev){
    if(!campo.contains(ev.target))fecha();
  },{capture:true,passive:true});
}

/* ---------- WhatsApp com máscara ---------- */
function mascaraTel(inp){
  if(!inp||inp.dataset.v125tel)return;inp.dataset.v125tel='1';
  function formata(){
    var d=inp.value.replace(/\D/g,'');
    if(d.length>11&&d.indexOf('55')===0)d=d.slice(2);
    d=d.slice(0,11);
    var out=d;
    if(d.length>6)out='('+d.slice(0,2)+') '+d.slice(2,7)+'-'+d.slice(7);
    else if(d.length>2)out='('+d.slice(0,2)+') '+d.slice(2);
    else if(d.length>0)out='('+d;
    if(inp.value!==out)inp.value=out;
  }
  inp.addEventListener('input',function(){formata();salvaRascunho()});
  if(inp.value)formata();
}

/* ---------- um olho só, sincronizado ---------- */
function olhos(){
  document.querySelectorAll('.vc-cp-campo .v112-senha-wrap').forEach(function(w){
    var inp=w.querySelector('input');
    if(inp&&w.parentNode){w.parentNode.insertBefore(inp,w);w.remove()}
  });
  document.querySelectorAll('.vc-cp-olho').forEach(function(b){
    if(b.dataset.v125)return;b.dataset.v125='1';
    var inp=$(b.getAttribute('data-olho'));
    function sincroniza(){
      var v=inp&&inp.type==='text';
      b.textContent=v?'🙈':'👁';
      b.setAttribute('aria-pressed',v?'true':'false');
      b.setAttribute('aria-label',v?'Ocultar senha':'Mostrar senha');
    }
    sincroniza();
    b.addEventListener('click',function(){setTimeout(sincroniza,0)});
  });
}

/* ---------- ícones que renderizam, transporte sem duplicar ---------- */
function icones(){
  var troca={'⚿':'🔒','○':'👤','⛑':'⛑️','⌖':'📍','⌂':'🏠','▦':'🕐','◉':'💬','✉':'✉️'};
  document.querySelectorAll('.vc-cp-ico').forEach(function(el){
    var t=(el.textContent||'').trim();
    if(troca[t])el.textContent=troca[t];
  });
  var tr=$('vc-cp-transporte');
  if(tr)Array.prototype.forEach.call(tr.options,function(o){
    if(o.dataset.v126transporte)return;
    o.dataset.v126transporte='1';
    o.textContent=o.textContent
      .replace(/^[^A-Za-zÀ-ÿ0-9]+\s+/,'')
      .replace(' — visita R$ ',' — R$ ');
  });
}

/* ---------- erro junto do campo ---------- */
var MAPA_ERRO=[
 [/nome completo/i,'vc-cp-nome'],[/profissão|categoria/i,'vc-cp-cat'],
 [/bairro/i,'vc-cp-bairro'],[/cidade/i,'vc-cp-cidade'],
 [/WhatsApp|telefone/i,'vc-cp-tel'],[/e-mail/i,'vc-cp-email'],
 [/senhas não conferem/i,'vc-cp-pass2'],[/senha/i,'vc-cp-pass'],
 [/Termos|aceite|marque/i,'vc-cp-aceite']];
function erroJunto(){
  var err=$('vc-err');if(!err||err.dataset.v125)return;err.dataset.v125='1';
  new MutationObserver(function(){
    var msg=(err.textContent||'').trim();
    document.querySelectorAll('.v125-erro-campo').forEach(function(e){e.remove()});
    document.querySelectorAll('.v125-campo-erro').forEach(function(e){
      e.classList.remove('v125-campo-erro')});
    if(!msg||/Enviando|aguarde|Escolha sua conta/i.test(msg))return;
    for(var i=0;i<MAPA_ERRO.length;i++){
      if(!MAPA_ERRO[i][0].test(msg))continue;
      var alvo=$(MAPA_ERRO[i][1]);if(!alvo)break;
      var campo=alvo.closest('.vc-cp-campo,.vc-cp-aceite')||alvo.parentElement;
      if(!campo)break;
      campo.classList.add('v125-campo-erro');
      var p=document.createElement('p');
      p.className='v125-erro-campo';p.setAttribute('role','alert');
      p.textContent=msg;
      (campo.querySelector('.vc-cp-campo-txt')||campo).appendChild(p);
      try{campo.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}
      break;
    }
  }).observe(err,{childList:true,characterData:true,subtree:true});
}

/* ---------- Google: reação clara, sem travar ---------- */
function google(){
  ['vc-cp-google','vc-google'].forEach(function(id){
    var b=$(id);if(!b||b.dataset.v125)return;b.dataset.v125='1';
    b.addEventListener('click',function(){
      salvaRascunho();
      setTimeout(function(){
        var ac=$('vc-cp-aceite');
        if(ac&&!ac.checked){
          var w=document.querySelector('.vc-cp-aceite');
          try{if(w)w.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}
        }
      },80);
      setTimeout(function(){
        if(!document.body.contains(b))return;
        var gis=document.querySelector('iframe[src*="accounts.google.com"]');
        var gisVisivel=gis&&gis.offsetParent!==null
          &&gis.getBoundingClientRect().height>40;
        if(gisVisivel)return;
        var err=$('vc-err');
        if($('vc-google-redirect')){
          if(/Abrindo o Google/.test(b.textContent||''))
            b.innerHTML='<span class="vc-cp-g">G</span>&nbsp; Continuar com Google';
          b.disabled=false;b.style.opacity='1';
          if(err)err.style.color='#0b2343';
          return;
        }
        if(!/Abrindo o Google/.test(b.textContent||''))return;
        if(err&&!$('vc-google-redirect')){
          b.innerHTML='<span class="vc-cp-g">G</span>&nbsp; Continuar com Google';
          b.disabled=false;b.style.opacity='1';
          err.style.color='#0b2343';
          err.innerHTML='O cartão do Google não abriu neste navegador. '
            +'Toque abaixo para continuar nesta página, ou entre com e-mail e senha. '
            +'<button type="button" id="vc-google-redirect" '
            +'style="width:100%;min-height:56px;margin-top:10px">'
            +'Continuar com Google nesta página</button>';
          var rb=$('vc-google-redirect');
          if(rb)rb.onclick=function(){
            salvaRascunho();rb.disabled=true;rb.textContent='Abrindo o Google…';
            try{
              var intencao={chat:true,cat:'',bairro:'',quando:Date.now(),
                retorno:location.origin+location.pathname+'#chat'};
              localStorage.setItem('vc-intencao',JSON.stringify(intencao));
              sessionStorage.setItem('vc-intencao',JSON.stringify(intencao));
              localStorage.setItem('vc-google-redirect',String(Date.now()));
              sessionStorage.setItem('vc-google-redirect',String(Date.now()));
            }catch(e){}
            try{
              var prov=new firebase.auth.GoogleAuthProvider();
              prov.setCustomParameters({prompt:'select_account'});
              firebase.auth().signInWithRedirect(prov).catch(function(){
                rb.disabled=false;rb.textContent='Continuar com Google nesta página';
                err.firstChild.textContent='Não consegui abrir o Google agora. '
                  +'Confira a internet e toque de novo, ou entre com e-mail e senha. ';
              });
            }catch(e){
              rb.disabled=false;rb.textContent='Continuar com Google nesta página';
            }
          };
          try{err.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}
        }
      },5000);
    });
  });
}

/* ---------- sair: cancelar volta à posição; painel abre no topo ---------- */
var rolagemSalva=null;
function sairEPainel(){
  var sair=document.querySelector('a[href="#vc-sair-confirmar-v68"]');
  if(sair&&!sair.dataset.v125){sair.dataset.v125='1';
    sair.addEventListener('click',function(ev){
      ev.preventDefault();
      var bx=caixa();rolagemSalva=bx?bx.scrollTop:window.scrollY;
      var conf=$('vc-sair-confirmar-v68');
      if(conf){conf.style.display='block';
        try{conf.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}}
    });
  }
  var nao=document.querySelector('#vc-sair-confirmar-v68 a[href="#vc-sair-outro-profissional-v68"]');
  if(nao&&!nao.dataset.v125){nao.dataset.v125='1';
    nao.addEventListener('click',function(ev){
      ev.preventDefault();
      var conf=$('vc-sair-confirmar-v68');if(conf)conf.style.display='none';
      var bx=caixa();
      if(bx&&rolagemSalva!==null){try{bx.scrollTo({top:rolagemSalva,behavior:'smooth'})}catch(e){bx.scrollTop=rolagemSalva}}
      else if(sair){try{sair.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}}
    });
  }
  var painel=$('vc-cp-painel');
  if(painel&&!painel.dataset.v125){painel.dataset.v125='1';
    painel.addEventListener('click',function(){
      limpaRascunho();
      [60,350,900].forEach(function(t){setTimeout(function(){
        var bx=caixa();if(bx)bx.scrollTop=0;window.scrollTo(0,0);
      },t)});
    });
  }
  ['vc-cp-entrar','vc-cp-voltar','vc-cp-voltar-topo','vc-gocadastropro']
    .forEach(function(id){
      var b=$(id);
      if(b&&!b.dataset.v125rascunho){b.dataset.v125rascunho='1';
        b.addEventListener('click',salvaRascunho)}
    });
}

/* ---------- aviso de login não cobre o CALCULAR ---------- */
function toast(){
  document.querySelectorAll('body > div, body > section').forEach(function(el){
    var t=(el.textContent||'').trim();
    if(t.length<300&&/login confirmado|conta restaurada|voltou de onde parou|sua conta entrou/i.test(t)
       &&getComputedStyle(el).position==='fixed')
      el.classList.add('v125-toast');
  });
}

/* ---------- cidade: sugestão + regra clara, sem barrar cidade nova ---------- */
function cidadeDica(){
  var inp=$('vc-cp-cidade');if(!inp||inp.dataset.v125dica)return;
  inp.dataset.v125dica='1';
  var campo=inp.closest('.vc-cp-campo');
  if(!campo||!campo.parentNode)return;
  var p=document.createElement('p');p.className='v125-dica';p.hidden=true;
  (campo.querySelector('.vc-cp-campo-txt')||campo).appendChild(p);
  function confere(){
    var v=inp.value.trim();
    var conhecida=CIDADES.some(function(c){return semAcento(c)===semAcento(v)});
    p.hidden=false;
    if(v&&!conhecida){
      p.textContent='Cidade fora da lista de sugestões: confira a escrita. '
        +'É a cidade e o bairro que colocam você no mapa; a equipe confere na triagem.';
    }else{
      p.textContent='Digite e toque numa sugestão. Cidade fora da lista pode '
        +'digitar como é aí: é a cidade e o bairro que colocam você no mapa.';
    }
    salvaRascunho();
  }
  inp.addEventListener('input',confere);
  inp.addEventListener('change',confere);
  confere();
}

function varre(){
  try{
    limpaFantasma();logo();olhos();icones();erroJunto();google();
    sairEPainel();toast();
    if($('vc-cp-nome')){
      restauraRascunho();
      listaTocavel($('vc-cp-cat'),CATS,{rotulo:'profissões'});
      listaTocavel($('vc-cp-cidade'),CIDADES,{rotulo:'cidades',livre:true});
      var bairros=[];
      var dl=$('vc-cp-bairros');
      if(dl)bairros=Array.prototype.map.call(dl.options,function(o){return o.value});
      listaTocavel($('vc-cp-bairro'),bairros,{rotulo:'bairros',livre:true});
      mascaraTel($('vc-cp-tel'));
      cidadeDica();
      CAMPOS.concat(['vc-cp-aceite']).forEach(function(id){
        var el=$(id);
        if(el&&!el.dataset.v125salva){el.dataset.v125salva='1';
          el.addEventListener('input',salvaRascunho);
          el.addEventListener('change',salvaRascunho)}
      });
    }
  }catch(e){}
}
var ag=false;
function agenda(){if(ag)return;ag=true;
  setTimeout(function(){ag=false;varre()},200)}
function liga(){
  varre();
  if(window.MutationObserver)
    new MutationObserver(agenda).observe(document.body,
      {childList:true,subtree:true});
}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',liga);
else liga();
window.__vcV125={varre:varre,salvaRascunho:salvaRascunho};
})();
