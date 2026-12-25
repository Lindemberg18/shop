/* v108: removido banner/cartao Instale aplicativo (pane piscando v104+v107).
   Limpa gatilhos antigos e retira qualquer cartao residual de cache. */
(function(){'use strict';
try{localStorage.removeItem('vc-instalar-apos-pix');localStorage.removeItem('vc104-instalar-fechado-ate')}catch(e){}
function limpar(){var c=document.getElementById('vc104-cartao');if(c)c.remove();var b=document.getElementById('installBtn');if(b)b.remove()}
function liga(){limpar();new MutationObserver(limpar).observe(document.documentElement,{childList:true,subtree:true})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',liga);else liga();
window.__vc108SemBannerInstalar=true;
})();
