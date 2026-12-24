// Keeps a copy of the game so it opens without internet.
// Online, the newest files always win, so updates arrive as usual.
const CACHE='wake-the-river-3';
const FILES=['./','manifest.webmanifest','icons/icon-192.png',...['atlas.webp','water.webp','sand-far.jpg','sand-near.jpg','green-far.jpg','green-near.jpg','map-dry.jpg','map-green.jpg','map2-dry.jpg','map2-green.jpg',...['panel','green','gold','wood','rgreen','rgold','rwood','rred','point','wheel'].map(f=>'ui/'+f+'.webp')].map(f=>'img/'+f)];
const FONTS=['https://fonts.googleapis.com','https://fonts.gstatic.com'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
// Other sites on the same address share this storage, so only this game's own old copies are removed.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('wake-the-river-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  const font=FONTS.includes(u.origin);if(!font&&!q.url.startsWith(self.registration.scope))return;
  const key=q.mode==='navigate'?'./':q;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    if(font){const old=await c.match(q);if(old)return old}
    try{const r=await fetch(q);if(r.ok||r.type==='opaque')e.waitUntil(c.put(key,r.clone()));return r}
    catch(err){const old=await c.match(key,{ignoreSearch:true});if(old)return old;throw err}
  })());
});
