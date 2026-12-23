// 基本情報ノート：保存した本体をすぐ開き、裏で新しい版を確かめる（アイコン2）
const C='fe-note-shell',F=['./','manifest.webmanifest','icon.png'],MARK='fe-note-v1';
const tell=async m=>{for(const c of await self.clients.matchAll({includeUncontrolled:true}))c.postMessage(m)};
// 途中で切れたファイルや、Wi-Fiのログイン画面を保存しないように中身を確かめる
const good=t=>t.includes(MARK)&&t.trimEnd().endsWith('</html>');
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C),r=await fetch('./',{cache:'no-cache'}),t=await r.clone().text();if(!r.ok||!good(t))throw Error('incomplete');await c.addAll(F.slice(1).map(x=>new Request(x,{cache:'reload'})));await c.put('./',r);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
let run=null;
const check=()=>run||=(async()=>{try{const r=await fetch('./',{cache:'no-cache'}),t=await r.clone().text();if(!r.ok||!good(t))throw 0;const c=await caches.open(C),o=await c.match('./');if(o&&await o.text()===t)return tell('same');await c.put('./',r);await tell('new')}catch{await tell('fail')}})().finally(()=>{run=null});
self.addEventListener('message',e=>{if(e.data=='check')e.waitUntil(check())});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),b=new URL('./',self.registration.scope);if(e.request.method!='GET'||u.origin!=b.origin)return;
  if(e.request.mode=='navigate'&&(u.pathname==b.pathname||u.pathname==b.pathname+'index.html')){e.respondWith(caches.open(C).then(c=>c.match('./')).then(h=>{if(!h)return fetch(e.request);e.waitUntil(new Promise(ok=>setTimeout(ok,1500)).then(check));return h}));return}
  const n=u.pathname.slice(b.pathname.length);if(F.includes(n))e.respondWith(caches.open(C).then(c=>c.match(n)).then(h=>h||fetch(e.request)))});
