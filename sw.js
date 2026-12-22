/* Viana Construção — service worker do app instalável (PWA).
   Rede primeiro: o cliente sempre vê o site novo quando tem internet.
   O cache só serve de reserva offline e para os ícones/manifest.
   Login Google: nunca interceptar /__/auth/* nem guardar a tela de retorno
   do Google como se fosse a página inicial (erro "missing initial state"). */
const CACHE='vc-pwa-v6-folha-mapa-meio-pezinho-20261222';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(['/manifest.json','/icon-192.png','/icon-512.png','/icon-maskable-512.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  if(url.pathname.startsWith('/__/'))return;
  if(req.mode==='navigate'){
    e.respondWith(fetch(req).then(r=>{
      if(url.pathname==='/'){const cp=r.clone();caches.open(CACHE).then(c=>c.put('/',cp));}
      return r;
    }).catch(()=>caches.match('/')));
    return;
  }
  if(/\/(manifest\.json|icon-[^/]+\.png)$/.test(url.pathname)){
    e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r;})));
  }
});
