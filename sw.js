// Cache isolé par déploiement : ne supprime pas les caches des autres dépôts.
const VERSION = '0.1.47';
const PREFIX = 'anatole-' + encodeURIComponent(self.registration.scope) + '-';
const CACHE = PREFIX + VERSION;
const CORE = [
  './','index.html','manifest.webmanifest','css/theme.css','css/style.css',
  'js/main.js','js/config.js','js/store.js','js/audio.js','js/engine.js','js/badges.js','js/mastery.js','js/avatars.js','js/splash.js',
  'js/khmer-decor.js','js/decors.js','js/quests.js','js/monthly.js','js/extra-badges.js','js/course-loader.js','js/icons.js','js/notify.js','js/feed.js','js/prof.js',
  'js/levels.js','js/stats.js','js/chat.js','js/profile.js','js/daily.js','js/layout.js','js/chrome.js','js/ui.js','js/ui-screens.js','js/ui-quiz.js',
  'js/khmer-audio.js','js/khmer-table.js','js/word-order.js','js/question-widgets.js','js/matching.js','js/khmer-activities.js',
  'data/config.json','data/badges.json','data/changelog.json','data/khmer/audio-table.json',
  'assets/hero.jpg','assets/icons/apple-touch-icon.png','assets/icons/icon-192.png','assets/icons/icon-512.png'
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(CORE);
    const extra = new Set(['data/avatars.json','assets/prof-sheet.png']);
    const tablePath = path => path.startsWith('data/') ? path : path.includes('/') ? 'data/decks/' + path : 'data/tables/' + path;
    try {
      const response = await fetch('data/config.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error('Configuration indisponible');
      const cfg = await response.json();
      for (const file of cfg.courseFiles || []) {
        extra.add(file);
        try {
          const r = await fetch(file, { cache: 'no-cache' });
          if (r.ok) { const course = await r.json(); if (course.deck?.table) extra.add(tablePath(course.deck.table)); }
        } catch (_) {}
      }
      for (const deck of cfg.decks || []) {
        for (const file of deck.files || [deck.file]) if (file) extra.add('data/decks/' + file);
        if (deck.dashboard) extra.add('data/dashboards/' + deck.dashboard);
        if (deck.table) extra.add(tablePath(deck.table));
        if (deck.lessons) extra.add('data/lessons/' + deck.lessons);
      }
    } catch (error) { console.warn('Préchargement des cours incomplet', error); }
    try {
      const r = await fetch('data/avatars.json', { cache: 'no-cache' });
      if (r.ok) { const avatars = await r.json(); for (const sheet of avatars.sheets || []) if (sheet.file) extra.add(sheet.file); }
    } catch (_) {}
    for (const path of extra) { try { await cache.add(path); } catch (error) { console.warn('Ressource non préchargée : ' + path, error); } }
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request, { cache: 'no-cache' });
      if (response.status === 200 && !request.headers.has('range')) {
        try { await cache.put(request, response.clone()); } catch (_) {}
      }
      return response;
    } catch (_) {
      const stored = await cache.match(request, { ignoreSearch: true });
      if (stored) return stored;
      if (request.mode === 'navigate') {
        const home = await cache.match('index.html'); if (home) return home;
      }
      return new Response('Ressource indisponible hors ligne', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
  })());
});
