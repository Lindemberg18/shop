/* v107: aviso Instalar app só na lógica pós-Pix e, fechado, não
   reaparece ao recarregar — lembra o fechamento por 24 horas.
   Um novo toque em "Já paguei" pode mostrar de novo na hora. */
(function(){'use strict';
var CHAVE='vc104-instalar-fechado-ate',DIA=24*60*60*1000,pixAgora=false;
function fechadoAte(){try{return Number(localStorage.getItem(CHAVE)||0)}catch(e){return 0}}
function lembrarFechado(){try{localStorage.setItem(CHAVE,String(Date.now()+DIA))}catch(e){}}
function suprimir(){return !pixAgora&&Date.now()<fechadoAte()}
function limpar(){var c=document.getElementById('vc104-cartao');if(c&&suprimir())c.remove()}
/* Fechar grava o prazo antes do manipulador antigo remover o cartão. */
document.addEventListener('click',function(e){
 var b=e.target&&e.target.closest?e.target.closest('button'):null;if(!b)return;
 if(b.id==='vc104-fechar'){lembrarFechado();pixAgora=false;return}
 if(/já paguei/i.test(b.textContent||'')){pixAgora=true;
  setTimeout(function(){pixAgora=false},4000)}
},true);
/* O v104 mostra de novo ao recarregar (vc-instalar-apos-pix): dentro
   do prazo do fechamento, o cartão é retirado assim que nasce. */
function vigiar(){limpar();
 new MutationObserver(limpar).observe(document.body,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',vigiar);
else vigiar();
window.__vc107InstalarSuprimido=suprimir;
})();
