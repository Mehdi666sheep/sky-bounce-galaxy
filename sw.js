const CACHE = "sky-bounce-offline-v5";

const FILES = [
    "./",
    "./index.html",
    "./manifest.webmanifest",
    "./icon-192.png",
    "./icon-512.png"
];

// Installation
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE).then((cache) => {
            return cache.addAll(FILES);
        })
    );

    self.skipWaiting();
});

// Activation
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys
                    .filter((key) => {
                        return (
                            key.startsWith("sky-bounce-offline-") &&
                            key !== CACHE
                        );
                    })
                    .map((key) => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

// Chargement des fichiers
self.addEventListener("fetch", (event) => {
    if (event.request.method !== "GET") {
        return;
    }

    const url = new URL(event.request.url);
    const scope = new URL(self.registration.scope);

    if (
        url.origin !== self.location.origin ||
        !url.pathname.startsWith(scope.pathname)
    ) {
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then((response) => {
                if (response.ok) {
                    const copy = response.clone();

                    event.waitUntil(
                        caches.open(CACHE).then((cache) => {
                            return cache.put(event.request, copy);
                        })
                    );
                }

                return response;
            })
            .catch(async () => {
                const cached = await caches.match(event.request);

                if (cached) {
                    return cached;
                }

                if (event.request.mode === "navigate") {
                    return caches.match("./index.html");
                }

                return Response.error();
            })
    );
});
