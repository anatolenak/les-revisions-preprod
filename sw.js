// Service worker : fonctionnement hors ligne + mises à jour automatiques.
// Stratégie « réseau d'abord » : en ligne, le téléphone récupère toujours la dernière version ;
// hors connexion, il utilise la copie en cache. Mettre VERSION à jour à chaque publication (nettoie les anciens caches).
const VERSION = '0.1.29';
const CACHE = 'anatole-' + VERSION;
const CORE = [
  './', 'index.html', 'manifest.webmanifest',
  'css/theme.css', 'css/style.css',
  'js/main.js', 'js/config.js', 'js/store.js', 'js/audio.js', 'js/engine.js', 'js/badges.js', 'js/mastery.js', 'js/avatars.js', 'js/splash.js',
  'js/khmer-decor.js', 'js/decors.js', 'js/quests.js', 'js/monthly.js', 'js/extra-badges.js', 'js/course-loader.js', 'js/icons.js', 'js/notify.js', 'js/feed.js', 'js/prof.js',
  'js/levels.js', 'js/stats.js', 'js/chat.js', 'js/profile.js', 'js/daily.js', 'js/layout.js', 'js/chrome.js', 'js/ui.js',
  'data/config.json', 'data/badges.json', 'data/changelog.json',
  'assets/hero.jpg', 'assets/icons/apple-touch-icon.png', 'assets/icons/icon-192.png', 'assets/icons/icon-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(CORE);
    try { // cours en un fichier, questions, tableaux, leçons : déduits de config.json, rien à maintenir ici
      const cfg = await (await fetch('data/config.json', { cache: 'no-cache' })).json();
      const list = [];
      for (const f of (cfg.courseFiles || [])) {
        list.push(f);
        try { const cf = await (await fetch(f, { cache: 'no-cache' })).json(); if (cf.deck && cf.deck.table) list.push(cf.deck.table); } catch (_) {}
      }
      cfg.decks.forEach(d => {
        (d.files || [d.file]).forEach(f => f && list.push('data/decks/' + f));
        if (d.dashboard) list.push('data/dashboards/' + d.dashboard);
        if (d.table) list.push(d.table.includes('/') ? d.table : 'data/tables/' + d.table);
        if (d.lessons) list.push('data/lessons/' + d.lessons);
      });
      await c.addAll(list);
    } catch (_) {}
    try {   // personnages : liste + planches (facultatif : une planche absente est simplement ignorée)
      await c.add('data/avatars.json');
      const av = await (await fetch('data/avatars.json', { cache: 'no-cache' })).json();
      for (const s of av.sheets) { try { await c.add(s.file); } catch (_) {} }
    } catch (_) {}
    try { await c.add('assets/prof-sheet.png'); } catch (_) {}   // planche de l'avatar « professeur » : facultative
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch(req, { cache: 'no-cache' });
      if (res && res.ok) c.put(req, res.clone());
      return res;
    } catch (_) {
      return (await c.match(req, { ignoreSearch: true })) || (await c.match('index.html'));
    }
  })());
});
