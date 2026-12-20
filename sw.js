// Service worker: bypasses /api/*, /_vercel/*, and external origins, network-first for HTML, SWR for local static assets.
'use strict';

const CACHE_VERSION = 'v69-1.5.9';
const PAGE_CACHE = `ekopuncak-pages-${CACHE_VERSION}`;
const STATIC_CACHE = `ekopuncak-static-${CACHE_VERSION}`;
const ACTIVE_CACHES = new Set([PAGE_CACHE, STATIC_CACHE]);

// Lightweight core script precache (excludes 57 mountain PNG assets so SW install stays fast)
const CORE_PRECACHE_URLS = [
  '/src/core/season-engine.js?v=1.5.9-hf2',
  '/src/utils/level-engine.js?v=1.5.9-hf2',
  '/src/data/osn-ekonomi-data.js?v=1.5.9',
  '/src/data/mountains-expedition.js?v=1.5.9-hf2',
  '/src/data/mountain-chapter-config.js?v=1.5.9-hf2',
  '/src/core/state.js?v=1.5.9-hf2',
];

const STATIC_EXT_RE = /\.(?:css|js|mjs|png|jpe?g|webp|svg|ico|gif|woff2?|ttf|webmanifest)$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) =>
        Promise.allSettled(
          CORE_PRECACHE_URLS.map((url) =>
            fetch(url)
              .then((res) => (res && res.ok && res.type === 'basic' ? cache.put(url, res) : null))
              .catch(() => null)
          )
        )
      )
      .catch(() => null)
      .then(() => self.skipWaiting())
  );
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

function isCacheablePublicResponse(response) {
  if (!response || !response.ok || response.type !== 'basic') return false;
  const cc = String(response.headers.get('cache-control') || '').toLowerCase();
  if (cc.includes('no-store') || cc.includes('private')) return false;
  return true;
}

const SENSITIVE_AUTH_URL_RE = /[?&](?:code|token_hash|access_token|refresh_token|type=recovery|oauth_callback|error)=/i;

async function networkFirstHtml(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const fresh = await fetch(request);
    if (isCacheablePublicResponse(fresh) && !SENSITIVE_AUTH_URL_RE.test(request.url)) {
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
      if (isCacheablePublicResponse(fresh)) {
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
  if (request.headers && request.headers.has('authorization')) return;

  let url;
  try {
    url = new URL(request.url);
  } catch (e) {
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (
    url.pathname === '/api' ||
    url.pathname === '/api/public-leaderboard' ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/_vercel/') ||
    url.pathname === '/sw.js' ||
    url.pathname === '/src/config/download-config.js' ||
    url.pathname === '/uninstall.html' ||
    url.pathname === '/uninstall'
  ) {
    return;
  }

  if (isHtmlNavigationRequest(request, url)) {
    event.respondWith(networkFirstHtml(request));
    return;
  }

  if (STATIC_EXT_RE.test(url.pathname)) {
    event.respondWith(staleWhileRevalidateStatic(request, event));
  }
});
