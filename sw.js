/* v152: cache novo, sem precache de assets antigos sem query. */
const CACHE='vc-pwa-v152-supervisao-20261226';
const CORE=['/','/index.html','/v152.css?v=v152-20261226','/v152.js?v=v152-20261226','/manifest.json','/icon-192.png','/icon-512.png','/icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const url=new URL(req.url);if(url.origin!==self.location.origin||url.pathname.startsWith('/__/'))return;
 if(req.mode==='navigate'){e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{if(url.pathname==='/'){const cp=r.clone();caches.open(CACHE).then(c=>c.put('/',cp))}return r}).catch(()=>caches.match('/')));return}
 if(/\/(v[0-9]+\.(?:css|js)|manifest\.json|icon-[^/]+\.png)$/.test(url.pathname)){e.respondWith(fetch(req,{cache:'no-store'}).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r}).catch(()=>caches.match(req)))}});

/* Notificações push com o aplicativo fechado. */
self.addEventListener('push',e=>{
  let d={titulo:'Viana Construção',corpo:'Você tem uma novidade no aplicativo.',url:'/#chat',tag:'viana'};
  try{if(e.data)d=Object.assign(d,e.data.json())}catch(err){}
  const opcoes={
    body:d.corpo,icon:'/icon-192.png',badge:'/icon-192.png',
    tag:d.tag||'viana',renotify:true,
    data:{url:d.url||'/#chat',cancelarUrl:d.cancelarUrl||''}
  };
  if(d.imagem)opcoes.image=d.imagem;
  if(d.acoes)opcoes.actions=[
    {action:'conversar',title:'💬 Conversar'},
    {action:'cancelar',title:d.acaoCancelarTitulo||'✕ Cancelar e ficar indisponível'}
  ];
  e.waitUntil(self.registration.showNotification(d.titulo,opcoes));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const dados=e.notification.data||{};
  const url=(e.action==='cancelar'&&dados.cancelarUrl)?dados.cancelarUrl:(dados.url||'/#chat');
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if('focus' in c){try{c.navigate(url)}catch(err){}return c.focus()}}
    return clients.openWindow(url);
  }));
});

/* v124 deploy mapa Brasil 25/12 */
