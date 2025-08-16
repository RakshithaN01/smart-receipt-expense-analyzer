import { flushQueue } from './db.js'

const CACHE = 'receipt-cache-v1'
const ASSETS = [
  '/', '/index.html', '/manifest.webmanifest'
]

// install cache
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)))
})

// network-first for API, cache-first for static
self.addEventListener('fetch', e=>{
  const url = new URL(e.request.url)
  if (url.pathname.startsWith('/api/')){
    e.respondWith(fetch(e.request).catch(()=>new Response(JSON.stringify({ offline:true }), { headers:{'Content-Type':'application/json'} })))
  } else {
    e.respondWith(caches.match(e.request).then(r=> r || fetch(e.request)))
  }
})

// try background sync-like flush when back online
self.addEventListener('sync', e=>{
  if (e.tag === 'flush-queue'){
    e.waitUntil(flushQueue(send))
  }
})

async function send(item){
  const res = await fetch(item.path, { method:item.type, headers:{'Content-Type':'application/json'}, body: JSON.stringify(item.body) })
  if (!res.ok) throw new Error('send failed')
}
