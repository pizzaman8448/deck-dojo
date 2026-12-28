/* Zorgt dat Deck-dojo zonder internet werkt.
   Pas je iets aan in de app? Verhoog dan VERSIE, anders blijven toestellen de oude versie tonen. */
const VERSIE='2026-12-28.3';
const APP='deck-dojo-app-'+VERSIE,BEELD='deck-dojo-beelden';
const BESTANDEN=["./", "css/stijl.css", "data/alle.json", "data/combos.json", "data/kaarten.json", "data/puzzels.json", "data/scripts-alle.json", "decks.json", "fonts/alegreya-sans-400.woff2", "fonts/alegreya-sans-500.woff2", "fonts/alegreya-sans-700.woff2", "fonts/grenze.woff2", "iconen/apple-touch-icon.png", "iconen/favicon-48.png", "iconen/icon-192.png", "iconen/icon-512.png", "iconen/icon-maskable-512.png", "iconen/icoon.svg", "js/app.js", "js/claude.js", "js/motor.js", "js/solo.js", "js/thema.js", "manifest.webmanifest"];

/* alles binnenhalen voor de nieuwe versie actief wordt; wat niet veranderde, komt uit de gewone cache van de browser */
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(BESTANDEN.map(f=>new Request(f,{cache:'no-cache'}))))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('deck-dojo-app-')&&k!==APP)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data==='vernieuw')self.skipWaiting()});

self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.hostname==='cards.scryfall.io'){if(u.search==='?dojo'||u.pathname.startsWith('/small/'))return;return e.respondWith(beeld(r,u))}
 if(u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 if(u.pathname.endsWith('/decks.json'))return e.respondWith(eerstNet(r));
 e.respondWith(eigen(r))});

async function eigen(r){const c=await caches.open(APP),g=await c.match(r.mode==='navigate'?'./':r,{ignoreSearch:true});return g||fetch(r)}
/* de gedeelde decks: liefst de nieuwste, anders de laatste die we hadden */
async function eerstNet(r){const c=await caches.open(APP);try{const a=new AbortController(),t=setTimeout(()=>a.abort(),4000),n=await fetch(r.url,{cache:'no-cache',signal:a.signal});clearTimeout(t);if(n.ok){await c.put('decks.json',n.clone());return n}}catch(e){}return await c.match('decks.json')||new Response('{}',{headers:{'content-type':'application/json'}})}
/* kaartbeeld: eerst van het toestel, anders van Scryfall, en dan bewaren */
async function beeld(r,u){const c=await caches.open(BEELD),k=u.origin+u.pathname,g=await c.match(k);if(g)return g;const n=await fetch(k,{mode:'cors',credentials:'omit'});if(n.ok)c.put(k,n.clone()).catch(()=>{});return n}
