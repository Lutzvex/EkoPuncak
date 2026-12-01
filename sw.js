/* ==========================================================================
   EkoPuncak — Service Worker PWA Ringan & Anti-Stale
   File: sw.js
   Strategi Caching:
     1. BYPASS TOTAL         : /api/*, sw.js, request non-GET, & domain eksternal
                               (Supabase, Google Gemini, Groq, CDN, YouTube).
     2. NETWORK-FIRST        : Dokumen HTML & navigasi halaman agar update UI
                               selalu langsung tampil saat online (fallback cache offline).
     3. STALE-WHILE-REVALIDATE: Aset statis lokal (.css, .js, gambar, font, manifest).
   ========================================================================== */
'use strict';

const CACHE_VERSION = 'v1';
const PAGE_CACHE = `ekopuncak-pages-${CACHE_VERSION}`;
const STATIC_CACHE = `ekopuncak-static-${CACHE_VERSION}`;
const ACTIVE_CACHES = new Set([PAGE_CACHE, STATIC_CACHE]);

const STATIC_EXT_RE = /\.(?:css|js|mjs|png|jpe?g|webp|svg|ico|gif|woff2?|ttf|webmanifest)$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('ekopuncak-') && !ACTIVE_CACHES.has(k))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

function isHtmlNavigationRequest(request, url) {
  if (request.mode === 'navigate') return true;
  const accept = request.headers.get('accept') || '';
  if (accept.includes('text/html')) return true;
  return url.pathname === '/' || /\.html$/i.test(url.pathname);
}

async function networkFirstHtml(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const fresh = await fetch(request);
    if (fresh && fresh.ok && fresh.type === 'basic') {
      cache.put(request, fresh.clone()).catch(() => {});
    }
    return fresh;
  } catch (err) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    const fallbackApp = await cache.match('/app.html');
    if (fallbackApp) return fallbackApp;
    const fallbackHome = await cache.match('/index.html');
    if (fallbackHome) return fallbackHome;
    return new Response(
      '<!DOCTYPE html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EkoPuncak Offline</title></head><body style="font-family:system-ui,sans-serif;background:#0B1120;color:#F8FAFC;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center"><div><h1 style="margin:0 0 8px;color:#10B981">EkoPuncak</h1><p style="margin:0;color:#CBD5E1">Koneksi internet sedang terputus. Periksa jaringan lalu muat ulang halaman.</p></div></body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function staleWhileRevalidateStatic(request, event) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);

  const networkPromise = fetch(request)
    .then((fresh) => {
      if (fresh && fresh.ok && fresh.type === 'basic') {
        cache.put(request, fresh.clone()).catch(() => {});
      }
      return fresh;
    })
    .catch(() => null);

  if (cached) {
    event.waitUntil(networkPromise);
    return cached;
  }

  const netRes = await networkPromise;
  if (netRes) return netRes;
  return new Response('', { status: 504, statusText: 'Offline' });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (!request || request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (e) {
    return;
  }

  // 1. Bypass total untuk domain eksternal (Supabase, Google Gemini, Groq, CDN, dll.)
  if (url.origin !== self.location.origin) return;

  // 2. Bypass total untuk seluruh endpoint /api/* dan file sw.js sendiri
  if (url.pathname.startsWith('/api/') || url.pathname === '/sw.js') return;

  // 3. Network-first untuk dokumen HTML / navigasi halaman
  if (isHtmlNavigationRequest(request, url)) {
    event.respondWith(networkFirstHtml(request));
    return;
  }

  // 4. Stale-while-revalidate untuk aset statis lokal (.css, .js, gambar, manifest)
  if (STATIC_EXT_RE.test(url.pathname)) {
    event.respondWith(staleWhileRevalidateStatic(request, event));
  }
});
