/* v116 — tela visita cancelada (gerente 12:53). Só apresentação do
   estado cancelado + topo/cartão estáveis: um aviso só, Pedir nova
   visita e Trocar profissional no mapa em destaque, Fazer combinado
   fora até nova visita confirmada, histórico marcado como encerrado.
   Idempotente: só mexe quando algo difere, para não brigar com as
   camadas antigas (valores alinhados na origem). Sem preço/regra. */
(function(){
'use strict';
var mexendo=false;
function txt(el){return el?(el.textContent||'').replace(/\s+/g,' ').trim():''}
function pedAtual(){var c=window.__vcConversaAtual;return c&&c.ped?c.ped:null}
function cancelada(){
  var ped=pedAtual();
  if(ped&&(ped.status==='cancelado'||ped.visitaStatus==='cancelada'))return true;
  var chip=document.getElementById('vc-status-chip');
  if(chip&&/cancelado/i.test(txt(chip)))return true;
  var rota=document.querySelector('#vc-mapa-box .vc-chat-rota-status');
  if(rota&&/visita cancelada/i.test(txt(rota)))return true;
  return false;
}
function arruma(){
  if(mexendo)return;
  var chat=document.getElementById('vc-chat');
  var wa=document.getElementById('vc-wa'),bar=document.getElementById('vc-wa-bar');
  if(!chat||!wa||!bar){document.body.classList.remove('v116-cancelada');return}
  mexendo=true;
  try{
    var canc=cancelada();
    document.body.classList.toggle('v116-cancelada',canc);
    chat.classList.toggle('v116-cancelada',canc);

    /* topo: um Fechar só, dentro da marca; duplicados fora */
    var marca=chat.querySelector('.vc-chat-marca');
    var close=document.getElementById('vc-close');
    if(marca&&close&&close.parentNode!==marca)marca.appendChild(close);
    if(close&&txt(close)!=='× Fechar')close.textContent='× Fechar';
    var centros=chat.querySelectorAll('.v95-topo-centro');
    for(var i=1;i<centros.length;i++)centros[i].remove();
    var flutuante=document.getElementById('vc-v65-fechar');
    if(flutuante)flutuante.style.display='none';

    /* cartão profissional: avatar, info (nome+selo, categoria,
       status), Detalhes — nesta ordem, sem texto montado */
    var head=document.getElementById('vc-wa-head');
    if(head){
      var info=head.querySelector('.vc-chat-pro-info')
        ||head.querySelector(':scope > div:not(.vc-chat-pro-dir)');
      if(info&&!info.classList.contains('vc-chat-pro-info'))
        info.classList.add('vc-chat-pro-info');
      var nome=info?info.querySelector('b'):head.querySelector('b');
      if(nome&&info&&!info.querySelector('.vc-chat-verificado')){
        var selo=document.createElement('span');
        selo.className='vc-chat-verificado';selo.textContent='✓';
        selo.title='Profissional aprovado';nome.after(selo);
      }
      var status=document.getElementById('vc-wa-status');
      if(info&&status&&status.parentNode!==info)info.appendChild(status);
      if(status){
        var st=txt(status);
        var novo=null;
        if(/não está online|nao esta online|offline/i.test(st))
          novo='Profissional não está online — mensagem aguardando';
        else if(/^online$/i.test(st))novo='● Online agora';
        if(novo&&st!==novo)status.textContent=novo;
        status.classList.toggle('vc-off',/não está online/i.test(txt(status)));
      }
      var dir=head.querySelector('.vc-chat-pro-dir');
      if(!dir){dir=document.createElement('div');
        dir.className='vc-chat-pro-dir';head.appendChild(dir)}
      var detalhes=wa.querySelector(':scope > .vc-detalhes')
        ||head.querySelector('.vc-detalhes');
      if(detalhes&&detalhes.parentNode!==dir)dir.appendChild(detalhes);
      if(detalhes){
        var sum=detalhes.querySelector('summary');
        if(sum&&txt(sum)!=='Detalhes ›')sum.textContent='Detalhes ›';
      }
    }

    if(!canc)return;

    /* um aviso só: chip vermelho completo; duplicados escondidos */
    var chip=document.getElementById('vc-status-chip');
    if(chip&&head&&(chip.parentNode!==wa||chip.previousElementSibling!==head))wa.insertBefore(chip,head.nextSibling);
    if(chip){
      var alvo='✕ Visita cancelada Rota e compartilhamento encerrados • valor fora do Seu Pedido';
      if(txt(chip)!==alvo){
        chip.className='vc-status-chip v95-cancelado';
        chip.innerHTML='<span class="v95-check" aria-hidden="true">✕</span> '
          +'<span class="v95-chip-txt"><b>Visita cancelada</b> '
          +'<span>Rota e compartilhamento encerrados • valor fora do Seu Pedido</span></span>';
      }
    }
    var candidatos=wa.querySelectorAll(':scope > p, :scope > div');
    Array.prototype.forEach.call(candidatos,function(el){
      if(el.id==='vc-wa-head'||el.id==='vc-status-chip'||el.id==='vc-msgs'
        ||el.id==='vc-wa-bar'||el.id==='vc-aguardando-confirmacao'
        ||el.id==='vc-confirmado-banner')return;
      if(/visita cancelada/i.test(txt(el)))
        el.classList.add('v116-cancel-dup');
    });

    /* ações: nova visita e trocar primeiro; combinado fora */
    var acoes=chat.querySelector('.vc-conv-acoes');
    var nova=document.getElementById('vc-conv-nova-visita');
    var outro=document.getElementById('vc-conv-outro');
    var combinado=document.getElementById('vc-conv-combinado');
    if(combinado)combinado.style.display='none';
    if(acoes&&nova&&acoes.firstElementChild!==nova)
      acoes.insertBefore(nova,acoes.firstElementChild);
    if(acoes&&outro&&nova&&nova.nextElementSibling!==outro)
      acoes.insertBefore(outro,nova.nextElementSibling);
    if(nova&&txt(nova).indexOf('Pedir nova visita')<0)
      nova.innerHTML='<span class="vc-acao-ico" aria-hidden="true">📅</span><span>Pedir nova visita</span>';
    if(outro&&txt(outro).indexOf('Trocar profissional no mapa')<0)
      outro.innerHTML='<span class="vc-acao-ico" aria-hidden="true">👷</span><span>Trocar profissional no mapa</span>';

    /* histórico encerrado: separador + mensagens antigas marcadas */
    var msgs=document.getElementById('vc-msgs');
    if(msgs&&!wa.querySelector('.v116-historico-sep')){
      var sep=document.createElement('div');
      sep.className='v116-historico-sep';
      sep.textContent='Histórico encerrado';
      wa.insertBefore(sep,msgs);
    }
    if(msgs){
      Array.prototype.forEach.call(msgs.children,function(m){
        var t=txt(m);
        if(/aguardando confirmação|pix da visita|pix libera|aguardando pagamento/i.test(t)
          &&!/visita cancelada/i.test(t))
          m.classList.add('v116-msg-encerrada');
      });
    }
  }catch(e){}
  mexendo=false;
}
var agendado=false,obs=null;
function agenda(){
  if(agendado)return;agendado=true;
  setTimeout(function(){
    agendado=false;
    if(obs)obs.disconnect();
    try{arruma()}catch(e){}
    ligaObs();
  },40);
}
function ligaObs(){
  var body=document.getElementById('vc-body');
  if(!body)return;
  if(!obs)obs=new MutationObserver(agenda);
  obs.observe(body,{childList:true,subtree:true,characterData:true});
}
function liga(){ligaObs();agenda();setInterval(agenda,1200)}
if(document.readyState==='loading')
  document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vcV116={arruma:arruma,cancelada:cancelada};
})();
