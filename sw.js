/* Service Worker: Cache-First. Bei jeder neuen App-Version CACHE hochzählen. */
const CACHE='alliscout-v0.9-32';
const ASSETS=['./','index.html','recht.html','style.css','app.js','home.js','learn.js','sync.js','manifest.json','libs/lz-string.min.js','libs/qrcode.js','libs/jsQR.js','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png','fonts/barlow-semi-condensed-latin-400-normal.woff2','fonts/barlow-semi-condensed-latin-600-normal.woff2','fonts/barlow-semi-condensed-latin-700-normal.woff2','testdaten/Testspiel_voll.json','testdaten/Testspiel_halb.json','testdaten/Testspiel_teams.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  /* Impressum und Datenschutz: immer die aktuelle Fassung, offline die gespeicherte */
  if(new URL(e.request.url).pathname.endsWith('/recht.html')){e.respondWith(fetch(e.request).then(r=>{if(!r.ok)throw 0;const cp=r.clone();caches.open(CACHE).then(c=>c.put('recht.html',cp));return r}).catch(()=>caches.match('recht.html')));return}
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request).then(r=>{
    if(r&&r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}
    return r;
  }).catch(()=>e.request.mode==='navigate'?caches.match('index.html'):Response.error())));
});
