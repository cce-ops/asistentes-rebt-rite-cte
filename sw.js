/* =========================================================================
   sw.js — Service worker del Cuaderno técnico (REBT · RITE · CTE)
   Solo se activa en http:// o https:// (core.js lo condiciona).
   Precacha la shell para uso sin conexión tras la primera visita.
   ========================================================================= */
"use strict";

const CACHE_NAME = "cuaderno-tecnico-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./rebt.html",
  "./rite.html",
  "./cte.html",
  "./assets/css/app.css",
  "./assets/js/core.js",
  "./assets/js/rebt-engine.js",
  "./assets/js/rebt-data.js",
  "./assets/js/rebt-app.js",
  "./manifest.webmanifest"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS).catch(() => {}))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // Solo estrategias para same-origin; el resto pasa por la red.
  if (url.origin !== location.origin) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type !== "basic") return response;
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        return response;
      });
    })
  );
});
