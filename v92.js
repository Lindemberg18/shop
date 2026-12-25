/* v92 — correções do levantamento de telas (25/12/2026), sobre a v91.
   Aditivo: não muda preço, categoria, chat igual ao print (v88) nem
   Detalhes (v89). Não publicado sem ordem do gerente. */
(function(){
'use strict';
document.documentElement.setAttribute('data-vc-versao','v92');
function $(id){return document.getElementById(id)}
function depois(fn,ms){setTimeout(fn,ms||0)}

/* 1) Busca da calculadora mostra TODOS os resultados de uma vez.
   Antes: página de 10 escondia itens (ex.: busca "garagem" achava 12,
   kit da garagem + portão/piso na página 2). Sem busca, volta a 10. */
var buscaTimer=null;
function ajustaBusca(){
  var s=$('calcSearch'); if(!s)return;
  var termo=(s.value||'').trim();
  var alvo=termo?300:10;
  if(window.PAGE_SIZE!==alvo){
    window.PAGE_SIZE=alvo;
    if(typeof window.applyFilter==='function')window.applyFilter(true);
  }
}
document.addEventListener('input',function(e){
  if(e.target&&e.target.id==='calcSearch'){
    clearTimeout(buscaTimer); buscaTimer=setTimeout(ajustaBusca,60);
  }
},true);

/* 2) Paginação (Anterior/Próxima) pousa no topo da lista, não no pacote. */
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-page]'):null;
  if(!b||b.disabled)return;
  depois(function(){
    var c=$('calcCards'); if(!c)return;
    var y=c.getBoundingClientRect().top+window.scrollY-150;
    window.scrollTo({top:Math.max(0,y),behavior:'smooth'});
  },120);
},true);

/* 3) Entrar na calculadora pousa na busca, não em "Como funciona"/pacote.
   Serviço direto (?servico=) continua pousando no cartão dele. */
function pousaBusca(){
  if(/[?&]servico=/.test(location.search))return;
  if(!document.body.classList.contains('screen-calculadora'))return;
  var t=document.querySelector('.calc-toolbar'); if(!t)return;
  var y=t.getBoundingClientRect().top+window.scrollY-8;
  window.scrollTo({top:Math.max(0,y),behavior:'auto'});
}
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-screen="calculadora"],a[href="#calculadora"]'):null;
  if(b)depois(pousaBusca,380);
},true);
if(location.hash==='#calculadora')depois(pousaBusca,700);

/* 4) Rótulo da barra do pedido curto: "Seu Pedido · 1 item" no lugar do
   nome longo do serviço truncado ("SEU PEDIDO · CO…"). */
function encurtaRotulo(){
  var l=$('stickyLabel'); if(!l)return;
  var t=l.textContent||'';
  if(/^Seu Pedido · /.test(t)&&!/\d+ itens?$/.test(t)){
    l.textContent='Seu Pedido · 1 item';
  }
}
var obsRotulo=new MutationObserver(encurtaRotulo);

/* 5) Mapa: concordância "1 profissional", valor vazio sem "a partir de"
   solto, e busca antiga não fica pré-preenchida ao abrir pelo menu. */
function corrigeMapa(raiz){
  (raiz||document).querySelectorAll('.vc-pd-contagem,.vc-mp-contagem').forEach(function(el){
    if(/1\s+profissionais/.test(el.textContent)){
      el.innerHTML=el.innerHTML.replace(/1(\s+)profissionais/,'1$1profissional');
    }
  });
  (raiz||document).querySelectorAll('.vc-mp-linha-valor').forEach(function(el){
    var b=el.querySelector('b'),s=el.querySelector('small');
    if(s&&(!b||!/[0-9]/.test(b.textContent)))s.style.display='none';
  });
}
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('#vc-bottom-mapa'):null;
  if(!b)return;
  depois(function(){
    var inp=document.querySelector('#vc-mapa-filiais-tela .vc-pd-busca input');
    if(inp&&inp.value){
      inp.value='';
      inp.dispatchEvent(new Event('input',{bubbles:true}));
    }
    corrigeMapa(document);
  },900);
},true);

/* 6) Perfil/chat aberto: endereço mostra #chat, não a tela anterior. */
function hashChat(){
  var c=$('vc-chat'); if(!c)return;
  var aberto=getComputedStyle(c).display!=='none';
  if(aberto&&location.hash!=='#chat'){
    try{history.replaceState(null,'',location.pathname+location.search+'#chat')}catch(e){}
  }
}

/* 7) Aviso "Voltou de onde parou" sai sozinho e não cobre o cartão. */
function avisoVoltou(){
  var v=$('vc-voltou'); if(!v||v.dataset.v92)return;
  v.dataset.v92='1';
  v.style.bottom='calc(176px + env(safe-area-inset-bottom,0px))';
  depois(function(){if(v.parentNode)v.remove()},12000);
}

/* 8) Chat do administrador com qualquer profissional do painel.
   Defeito 25/12: cartão só tinha Aprovar/Suspender/Excluir; profissional
   offline sem ponto no mapa (ex.: Raimundo Flávio) não tinha conversa.
   Cria/reusa um pedido de atendimento da administração (clienteUid =
   administrador, para abrir a conversa normal) e manda boas-vindas só
   na primeira vez, orientando a ficar online e confirmar localização.
   Sem promessa de trabalho. */
function primeiroNome(nome){return String(nome||'').trim().split(/\s+/)[0]||''}
async function conversarComProfissional(uid,btn){
  try{
    if(!window.me||typeof window.isAdmin!=='function'||!window.isAdmin()){
      alert('Entre como administrador para conversar com o profissional.');return;
    }
    if(!window.db||typeof window.abrirConversa!=='function'){
      alert('Chat ainda carregando. Toque de novo em instantes.');return;
    }
    btn.disabled=true; var rotulo=btn.textContent; btn.textContent='Abrindo conversa…';
    var snap=await window.db.ref('profissionais/'+uid).once('value');
    var p=snap.val()||{};
    var id='admin-pro-'+uid;
    var atual=await window.db.ref('pedidos/'+id).once('value');
    var ped=atual.val();
    if(!ped){
      ped={
        tipoRegistro:'atendimento-admin',
        clienteUid:window.me.uid,
        clienteNome:'Viana Construção',
        profissionalUid:uid,
        profissionalNome:p.nome||'Profissional',
        categoria:p.categoria||'Pedreiro',
        cidade:p.cidade||'',
        bairro:p.bairro||'',
        status:'aceito',
        descricao:'Atendimento da administração ao profissional',
        criadoEm:Date.now(),
        ultimaAtividadeEm:Date.now()
      };
      await window.db.ref('pedidos/'+id).set(ped);
      if(typeof window.vcEnviarMensagem==='function'){
        var regiao=[p.bairro,p.cidade].filter(Boolean).join('/');
        await window.vcEnviarMensagem(id,{
          autorUid:window.me.uid,
          autorNome:'Viana Construção',
          tipo:'texto',
          texto:'Olá, '+primeiroNome(p.nome)+'! Aqui é da Viana Construção. '+
            (p.aprovado?'Seu cadastro foi aprovado. ':'')+
            'Para aparecer no mapa do site e poder receber pedidos da sua região'+
            (regiao?' ('+regiao+')':'')+
            ', entre no seu perfil, fique online/disponível e confirme/atualize sua localização (bairro/cidade). Qualquer dúvida, fala com a gente por aqui.',
          criadoEm:Date.now()
        },'admin-boas-vindas');
      }
    }
    var chat=$('vc-chat');
    if(chat){chat.style.display='flex';chat.style.visibility='visible';chat.style.opacity='1';chat.style.zIndex='99999';}
    document.body.classList.add('vc-travado');
    window.abrirConversa(id,ped);
    btn.disabled=false; btn.textContent=rotulo;
  }catch(e){
    btn.disabled=false; btn.textContent='💬 Conversar no chat';
    alert('Não consegui abrir a conversa agora. Confira a internet e toque de novo.');
  }
}
function injetaBotoesChat(raiz){
  (raiz||document).querySelectorAll('[data-apr]').forEach(function(b){
    var uid=b.getAttribute('data-apr');
    if(!uid||b.dataset.v92chat)return;
    b.dataset.v92chat='1';
    var novo=document.createElement('button');
    novo.type='button';
    novo.className='vc-pro-chat';
    novo.textContent='💬 Conversar no chat';
    novo.setAttribute('data-chat-pro',uid);
    novo.addEventListener('click',function(){conversarComProfissional(uid,novo)});
    b.parentNode.insertBefore(novo,b.nextSibling);
  });
}

/* Varredura leve das correções que dependem de tela montada depois. */
var varreTimer=null;
function varre(){
  encurtaRotulo(); corrigeMapa(document); hashChat(); avisoVoltou(); injetaBotoesChat(document);
}
var obs=new MutationObserver(function(){
  clearTimeout(varreTimer); varreTimer=setTimeout(varre,250);
});
function liga(){
  var l=$('stickyLabel');
  if(l)obsRotulo.observe(l,{childList:true,characterData:true,subtree:true});
  obs.observe(document.body,{childList:true,subtree:true});
  varre();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
})();
