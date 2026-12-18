// Parlo service worker: page and manifest network-first (updates arrive on next open), audio packs cache-first.
// Audio pack file names carry a content hash (see audio/index.json), so a re-recorded pack is a new URL and never mixes with an old cached one.
const V="parlo-v2",SHELL=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png","audio/index.json"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET"||u.origin!==location.origin)return;
  const pm=u.pathname.match(/\/audio\/([a-z]{2}-[fm])(\.[\w-]+)?\.(mp3|json)$/);
  if(pm){const rg=e.request.headers.get("range");
    // Byte-range request for one clip: answer from the cached pack if we have it, otherwise go to the network (ranges aren't cached).
    if(rg){e.respondWith(caches.open(V).then(c=>c.match(e.request.url)).then(r=>{const m=/bytes=(\d+)-(\d*)/.exec(rg);if(!r||!m)return fetch(e.request);
      return r.arrayBuffer().then(b=>{const s=+m[1],en=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;return new Response(b.slice(s,en+1),{status:206,headers:{"Content-Type":r.headers.get("Content-Type")||"audio/mpeg","Content-Range":"bytes "+s+"-"+en+"/"+b.byteLength,"Content-Length":String(en-s+1)}})})}));return}
    e.respondWith(caches.open(V).then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{if(n.status===200){c.put(e.request,n.clone());
      // Drop older versions of the same pack.
      c.keys().then(ks=>ks.forEach(k=>{const p=new URL(k.url).pathname;if(p!==u.pathname&&p.includes("/audio/"+pm[1]+".")&&p.endsWith("."+pm[3]))c.delete(k)}))}return n}))));return}
  e.respondWith(fetch(e.request).then(n=>{if(n.ok){const cp=n.clone();caches.open(V).then(c=>c.put(e.request,cp))}return n}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))))});
