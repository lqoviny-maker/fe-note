// 基本情報ノート：保存した本体をすぐ開き、裏で新しい版を確かめる（アイコン3・識別名2）
// アイコンを替えるときは、?v= の数字を index.html・manifest.webmanifest・この下の F でそろえる
const C='fe-note-shell',MARK='fe-note-v1',F=['./','manifest.webmanifest','icon.png?v=3','icon-192.png?v=3','icon-maskable.png?v=3'];
const url=x=>new URL(x,self.registration.scope).href;
const tell=async m=>{for(const c of await self.clients.matchAll({includeUncontrolled:true}))c.postMessage(m)};
// 途中で切れたファイルや、Wi-Fiのログイン画面を保存しない。末尾のコメントは許す
const good=t=>t.includes(MARK)&&/<\/html>\s*(<!--[^]*-->\s*)?$/i.test(t.slice(-3000));
const load=async()=>{const r=await fetch('./',{cache:'no-cache'}),t=await r.text();if(!r.ok||!good(t))throw Error('incomplete');return t};
// 転送（リダイレクト）された応答をそのまま保存すると次に開けないので、中身だけで作り直す
const page=t=>new Response(t,{headers:{'Content-Type':'text/html; charset=utf-8'}});
const parts=c=>Promise.all(F.slice(1).map(async x=>{const r=await fetch(x,{cache:'no-cache'});if(!r.ok)throw Error(x);await c.put(x,r)}));
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C),t=await load();await parts(c);await c.put('./',page(t));await self.skipWaiting()})()));
// 片付けるのは、このアプリの古い部品だけ。同じサイトにある別のアプリの保存には触らない
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(C),keep=F.map(url);for(const k of await c.keys())if(k.url.startsWith(self.registration.scope)&&!keep.includes(k.url))await c.delete(k);await self.clients.claim()})()));
let run=null,ver=0;const seen=new Map(); // 画面ごとに、渡した版の番号
const check=()=>run||=(async()=>{try{const t=await load(),c=await caches.open(C),o=await c.match('./');if(o&&await o.text()===t)return await tell('same');await c.put('./',page(t));ver++;await parts(c).catch(()=>{});await tell('new')}catch{await tell('fail')}})().finally(()=>{run=null});
self.addEventListener('message',e=>{if(e.data!='check')return;const id=e.source?.id;if(!run&&seen.has(id)&&seen.get(id)<ver)e.source.postMessage('new');else e.waitUntil(check())});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),b=new URL(self.registration.scope);if(e.request.method!='GET'||u.origin!=b.origin)return;
  if(e.request.mode=='navigate'&&(u.pathname==b.pathname||u.pathname==b.pathname+'index.html')){e.respondWith(caches.open(C).then(c=>c.match('./')).then(h=>{if(!h)return fetch(e.request);if(seen.size>50)seen.clear();if(e.resultingClientId)seen.set(e.resultingClientId,ver);e.waitUntil(check());return h}));return}
  if(F.slice(1).map(url).includes(u.href))e.respondWith(caches.open(C).then(c=>c.match(u.href)).then(h=>h||fetch(e.request)))});
