/* v103: auto-fechar cartao mapa 10s provado no DOM, perfil direto, detalhe qtd */
(function(){'use strict';
function vis(el){if(!el)return false;var r=el.getBoundingClientRect();return r.width>0&&r.height>0}
function nomeCartao(card){var h=card.querySelector('h2,h3,.vc-mu-nome,.vc-pd-nome,b');return h?(h.textContent||'').replace(/\s+/g,' ').trim().slice(0,80):''}
function fecharCartao(tela){
 var card=tela.querySelector('#vc-mf-card');
 if(card)card.innerHTML='';
 var mu=tela.querySelector('#vc-mu-card');
 if(mu){mu.classList.remove('expandido');mu.classList.add('recolhida')}
 tela.classList.remove('profissional-selecionado');
 var lista=tela.querySelector('.vc-mp-folha,.vc-pd-lista');
 if(lista)lista.style.display='';
}
function autoFechar(){
 var tela=document.getElementById('vc-mapa-filiais-tela');if(!tela)return;
 var atual='',prazo=0;
 setInterval(function(){
  if(tela.style.display==='none'||!vis(tela)){atual='';prazo=0;return}
  var card=tela.querySelector('#vc-mf-card');
  var aberto=!!(card&&vis(card)&&(card.textContent||'').trim().length>20&&card.querySelector('button'));
  if(!aberto){atual='';prazo=0;return}
  if(card.closest&&card.closest('#vc-gate-gps-cliente'))return;
  var nome=nomeCartao(card)||'cartao';
  if(nome!==atual){atual=nome;prazo=Date.now()+10000;card.dataset.v103FechaEm=String(prazo);return}
  if(prazo&&Date.now()>=prazo){prazo=0;atual='';fecharCartao(tela)}
 },250);
}
function perfilDireto(){
 var corpo=document.getElementById('vc-body');if(!corpo)return;
 function ordenar(){
  var els=['vc-notif-card','vc-conversas-aguardando'].map(function(id){return document.getElementById(id)}).filter(Boolean);
  els.forEach(function(el){
   var pai=el.parentNode;if(!pai)return;
   var filhos=[].slice.call(pai.children);
   var pos=filhos.indexOf(el);
   var depois=filhos.slice(pos+1).filter(function(x){return els.indexOf(x)<0});
   if(depois.length)pai.appendChild(el);
  });
 }
 new MutationObserver(ordenar).observe(corpo,{childList:true,subtree:true});
 setInterval(ordenar,1200);ordenar();
}
function detalhe(){
 function varrer(){
  var modal=document.getElementById('serviceDetailModal');if(!modal)return;
  var q=modal.querySelector('.vc-detail-qtd'),preco=modal.querySelector('.vc-detail-preco');
  if(q&&preco&&preco.nextElementSibling!==q)preco.parentNode.insertBefore(q,preco.nextSibling);
 }
 new MutationObserver(varrer).observe(document.body,{childList:true,subtree:true});varrer();
}
function liga(){autoFechar();perfilDireto();detalhe()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vc103FecharCartao=fecharCartao;
})();
