const CACHE_NAME = 'rick-morty-cache-v2';
const DYNAMIC_CACHE = 'rick-morty-dynamic-v2';

// Archivos estáticos de tu proyecto que deben funcionar sin internet
const STATIC_ASSETS = [
    './',
    './index.html',
    './html/personajes.html',
    './html/episodios.html',
    './css/styles.css',
    './scripts/app.js',
    './scripts/episodios.js',
    './Rick.jpg'
];

// 1. INSTALACIÓN: Guardamos los archivos estáticos en la caché
self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            console.log('SW: Caché estática guardada');
            return cache.addAll(STATIC_ASSETS);
        })
    );
    self.skipWaiting();
});

// 2. ACTIVACIÓN: Limpiamos cachés viejas si cambias la versión
self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.map(key => {
                    if (key !== CACHE_NAME && key !== DYNAMIC_CACHE) {
                        console.log('SW: Borrando caché antigua', key);
                        return caches.delete(key);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

// 3. ESTRATEGIA DE BÚSQUEDA (Fetch)
self.addEventListener('fetch', event => {
    const isApiRequest = event.request.url.includes('rickandmortyapi.com/api');

    if (isApiRequest) {
        // Estrategia para la API: Network First (Red primero, luego caché)
        event.respondWith(
            fetch(event.request)
                .then(networkResponse => {
                    return caches.open(DYNAMIC_CACHE).then(cache => {
                        cache.put(event.request, networkResponse.clone());
                        return networkResponse;
                    });
                })
                .catch(() => {
                    return caches.match(event.request);
                })
        );
    } else {
        // Estrategia para archivos estáticos: Cache First (Caché primero, luego red)
        event.respondWith(
            caches.match(event.request).then(cachedResponse => {
                return cachedResponse || fetch(event.request).then(networkResponse => {
                    return caches.open(CACHE_NAME).then(cache => {
                        cache.put(event.request, networkResponse.clone());
                        return networkResponse;
                    });
                });
            })
        );
    }
});