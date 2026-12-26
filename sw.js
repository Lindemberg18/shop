/* Viana Construção — service worker do app instalável (PWA).
   Rede primeiro: o cliente sempre vê o site novo quando tem internet.
   O cache só serve de reserva offline e para os ícones/manifest.
   Login Google: nunca interceptar /__/auth/* nem guardar a tela de retorno
   do Google como se fosse a página inicial (erro "missing initial state"). */
const CACHE='vc-pwa-v156-restauracao-20261226';
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(['/v85.css','/v87.css','/v87.js','/v88.css','/v88.js','/v89.css','/v89.js','/v90.css','/v90.js','/v91.css','/v91.js','/v92.css','/v92.js','/v93.js','/v95.css','/v95.js','/v96.css','/v96.js','/v97.css','/v97.js','/v98.css','/v98.js','/v99.css','/v100.css','/v100.js','/v101.css','/v101.js','/v102.css','/v102.js','/v103.css','/v103.js','/v105.js','/v106.css','/v106.js','/v107.css','/v107.js','/v108.css','/v108.js','/v109.css','/v110.css','/v111.css','/v111.js','/v112.css','/v112.js','/v113.css','/v113.js','/v114.css','/v115.css','/v115.js','/v116.css','/v116.js','/v117.css','/v117.js','/v118.css','/v118.js','/v119.css','/v119.js','/v120.css','/v120.js','/v121.css','/v121.js','/v122.css','/v122.js','/v123.css','/v123.js','/v124.css','/v124.js','/v125.css','/v125.js','/v126.css','/v126.js','/v127.css','/v127.js','/v129.css','/v129.js','/v134.css','/v134.js','/v135.css','/v135.js','/v136.css','/v136.js','/v137.css','/v137.js','/v138.css','/v138.js','/v139.css','/v139.js','/v140.css','/v140.js','/v141.css','/v141.js','/v142.css','/v142.js','/v143.css','/v143.js','/v144.css','/v144.js','/v145.css','/v145.js','/v89.js','/v99.js','/v145.css','/v145.js','/v146.css','/v146.js','/v147.css','/v147.js','/v148.css','/v148.js','/v149.css','/v149.js','/v150.css','/v150.js','/v156.css','/v156.js','/manifest.json','/icon-192.png','/icon-512.png','/icon-maskable-512.png'].map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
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
  if(/\/(v[0-9]+\.(?:css|js)|manifest\.json|icon-[^/]+\.png)$/.test(url.pathname)){
    e.respondWith(fetch(req).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put(req,cp));return r;}).catch(()=>caches.match(req,{ignoreSearch:true})));
  }
});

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
