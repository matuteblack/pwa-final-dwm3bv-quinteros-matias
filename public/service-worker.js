// Service Worker para la PWA de Reciper
const CACHE_NAME = 'reciper-v4';
const RUNTIME_CACHE = 'reciper-runtime-v4';
const API_CACHE = 'reciper-api-v4';
const APP_SHELL_URL = new URL('index.html', self.registration.scope).href;
const firebaseConfigParameter = new URL(self.location.href).searchParams.get('firebaseConfig');

if (firebaseConfigParameter) {
    try {
        importScripts(
            'https://www.gstatic.com/firebasejs/13.4.0/firebase-app-compat.js',
            'https://www.gstatic.com/firebasejs/13.4.0/firebase-messaging-compat.js'
        );
        firebase.initializeApp(JSON.parse(firebaseConfigParameter));
        firebase.messaging().onBackgroundMessage(payload => {
            const title = payload.notification?.title || 'Reciper';
            const options = {
                body: payload.notification?.body || 'Tenés una nueva notificación.',
                icon: new URL('icons/reciper-192.png', self.registration.scope).href,
                badge: new URL('icons/reciper-192.png', self.registration.scope).href,
                ...(payload.notification?.image || payload.data?.image
                    ? { image: payload.notification?.image || payload.data?.image }
                    : {}),
                data: { url: payload.data?.url || self.registration.scope }
            };
            return self.registration.showNotification(title, options);
        });
    } catch (error) {
        console.error('[FCM] Failed to initialize background messaging:', error);
    }
}

// Recursos estáticos necesarios antes de que se renderice la primera página.
const PRECACHE_URLS = [
    APP_SHELL_URL,
    new URL('manifest.json', self.registration.scope).href,
    new URL('icons/reciper.svg', self.registration.scope).href,
    new URL('icons/reciper-192.png', self.registration.scope).href,
    new URL('icons/reciper-512.png', self.registration.scope).href,
    new URL('img/bifedechorizo.jpg', self.registration.scope).href,
    new URL('img/pizzanapoletana.jpg', self.registration.scope).href,
    new URL('img/polloalcurry.jpg', self.registration.scope).href,
];

async function getAppShellAssets(cache) {
    const response = await cache.match(APP_SHELL_URL);
    if (!response) {
        throw new Error(`[SW] App shell was not precached: ${APP_SHELL_URL}`);
    }

    const html = await response.text();
    const matches = html.matchAll(/(?:src|href)=["']([^"']+)["']/g);

    return Array.from(matches, (match) => new URL(match[1], APP_SHELL_URL))
        .filter((url) => (
            url.origin === self.location.origin
            && url.pathname.startsWith(new URL(self.registration.scope).pathname)
            && (url.pathname.includes('/assets/') || url.pathname.includes('/src/'))
        ))
        .map((url) => url.href);
}

// Evento de instalación: precachear recursos esenciales
self.addEventListener('install', (event) => {
    console.log('[SW] Installing Service Worker...');

    event.waitUntil(
        caches
            .open(CACHE_NAME)
            .then(async (cache) => {
                console.log('[SW] Precaching core assets');
                await cache.addAll(PRECACHE_URLS);
                return cache.addAll(await getAppShellAssets(cache));
            })
            .then(() => {
                console.log('[SW] Forcing active state');
                self.skipWaiting();
            }),
    );
});

// Evento de activación: limpiar cachés antiguas
self.addEventListener('activate', (event) => {
    console.log('[SW] Activating Service Worker...');

    event.waitUntil(
        caches
            .keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((name) => ![CACHE_NAME, RUNTIME_CACHE, API_CACHE].includes(name))
                        .map((name) => {
                            console.log('[SW] Deleting old cache:', name);
                            return caches.delete(name);
                        }),
                );
            })
            .then(() => {
                console.log('[SW] Claiming clients');
                return self.clients.claim();
            }),
    );
});

// Evento fetch: implementar estrategia de caché
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Omitir solicitudes de otro origen
    if (url.origin !== location.origin) {
        return;
    }

    // No interceptar módulos ni conexiones internas de Vite durante el desarrollo.
    if (
        url.pathname.startsWith('/src/') ||
        url.pathname.startsWith('/@') ||
        url.pathname.startsWith('/node_modules/.vite/')
    ) {
        return;
    }

    // Navegaciones SPA: si el servidor responde 404 o no hay red, servir el shell precargado.
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request).then((response) => {
                if (response.ok) {
                    return response;
                }
                return caches.match(APP_SHELL_URL).then((shell) => shell || response);
            }).catch(() => caches.match(APP_SHELL_URL)),
        );
        return;
    }

    // Estrategia para llamadas a la API: primero red, luego caché
    if (url.pathname.startsWith('/server/api/')) {
        event.respondWith(
            fetch(request)
                .then((response) => {
                    // Guardar en caché las respuestas exitosas
                    if (request.method === 'GET' && response && response.status === 200) {
                        const clonedResponse = response.clone();
                        caches.open(API_CACHE).then((cache) => {
                            cache.put(request, clonedResponse);
                        });
                    }
                    return response;
                })
                .catch(() => {
                    // Usar la respuesta en caché si falla la red
                    return caches.match(request).then((cachedResponse) => {
                        return (
                            cachedResponse ||
                            new Response(
                                JSON.stringify({ error: 'Offline - no cached data available' }),
                                { status: 503, headers: { 'Content-Type': 'application/json' } },
                            )
                        );
                    });
                }),
        );
        return;
    }

    // Estrategia para recursos estáticos (CSS, JS, imágenes): primero caché
    if (
        url.pathname.match(/\.(js|css|svg|png|jpg|jpeg|gif|webp|woff|woff2|ttf|eot)$/) ||
        request.method === 'GET'
    ) {
        event.respondWith(
            caches.match(request).then((cachedResponse) => {
                if (cachedResponse) {
                    console.log('[SW] Serving from cache:', url.pathname);
                    return cachedResponse;
                }

                return fetch(request)
                    .then((response) => {
                        // No guardar en caché respuestas sin éxito
                        if (!response || response.status !== 200 || response.type === 'error') {
                            return response;
                        }

                        // Guardar en caché las respuestas exitosas
                        const clonedResponse = response.clone();
                        caches.open(RUNTIME_CACHE).then((cache) => {
                            cache.put(request, clonedResponse);
                        });

                        return response;
                    })
                    .catch(() => {
                        // Respaldo para navegación sin conexión
                        if (request.mode === 'navigate') {
                            return caches.match('/index.html');
                        }
                        return new Response('Offline - resource not available', {
                            status: 503,
                            statusText: 'Service Unavailable',
                            headers: new Headers({ 'Content-Type': 'text/plain' }),
                        });
                    });
            }),
        );
        return;
    }

    // Predeterminado: primero red para otras solicitudes
    event.respondWith(
        fetch(request)
            .then((response) => {
                // Guardar en caché respuestas GET exitosas
                if (request.method === 'GET' && response && response.status === 200) {
                    const clonedResponse = response.clone();
                    caches.open(RUNTIME_CACHE).then((cache) => {
                        cache.put(request, clonedResponse);
                    });
                }
                return response;
            })
            .catch(() => {
                // Usar caché como respaldo sin conexión
                return caches.match(request).then((cachedResponse) => {
                    return (
                        cachedResponse ||
                        new Response('Offline', {
                            status: 503,
                            statusText: 'Service Unavailable',
                        })
                    );
                });
            }),
    );
});

// Evento de mensaje: gestionar mensajes de clientes
self.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SKIP_WAITING') {
        console.log('[SW] Skipping waiting and activating');
        self.skipWaiting();
    }
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const targetUrl = new URL(event.notification.data?.url || self.registration.scope);
    if (targetUrl.origin !== self.location.origin) {
        return;
    }

    event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
        const existingClient = clients.find(client => new URL(client.url).origin === targetUrl.origin);
        if (existingClient) {
            existingClient.navigate(targetUrl.href);
            return existingClient.focus();
        }
        return self.clients.openWindow(targetUrl.href);
    }));
});
