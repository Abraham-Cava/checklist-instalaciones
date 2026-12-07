// Guarda la app en el telefono para que abra sin senal.
// Al cambiar la app, sube el numero de VERSION para que se actualice sola.
var VERSION = 'checklist-v5';
var ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icono-192.png', './icono-512.png', './icono-maskable-512.png'];

self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(ARCHIVOS); }));
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(llaves){
      return Promise.all(llaves.map(function(k){ if(k !== VERSION) return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

// Con senal trae lo ultimo y lo guarda; sin senal usa lo guardado.
self.addEventListener('fetch', function(e){
  if(e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(function(resp){
      var copia = resp.clone();
      caches.open(VERSION).then(function(c){ c.put(e.request, copia); });
      return resp;
    }).catch(function(){
      return caches.match(e.request).then(function(g){
        return g || caches.match('./index.html');
      });
    })
  );
});
