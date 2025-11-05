self.addEventListener('install', (e)=>{
  e.waitUntil(caches.open('noteit-cache-v1').then(cache=> cache.addAll([
    './','./index.html','./style.css','./app.js','./manifest.webmanifest','./assets/appicon.png'
  ])));
});
self.addEventListener('fetch', (e)=>{
  e.respondWith(caches.match(e.request).then(r=> r || fetch(e.request)));
});
