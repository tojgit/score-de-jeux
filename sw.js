// Service worker : l'appli fonctionne hors ligne après la première visite.
// À CHAQUE NOUVELLE VERSION : changer le numéro ci-dessous (scores-v2, v3...),
// sinon les téléphones gardent l'ancienne version en cache.
const CACHE = 'scores-v38';
const VOIX = 'scores-voix-2'; // voix enregistrées : gardées d'une version à l'autre (changer si un fichier change)
const SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './icons/apple-touch-icon.png', './confidentialite.html', './vendor/supabase.js',
  './fonts/caveat-latin.woff2', './fonts/fraunces-latin.woff2', './fonts/nunito-latin.woff2',
  './jeux/regles-plateau.js', './jeux/robot.js', './jeux/lecons.js', './jeux/plateau.js', './regles/partie.css', './regles/etapes.js', './regles/partie.js', './regles/tarot.js', './regles/belote.js', './regles/coinche.js', './regles/skyjo.js',
  './regles/yams.js', './regles/uno.js', './regles/rami.js', './regles/6-qui-prend.js', './regles/molkky.js'];

// Installation : on prépare le cache sans prendre le contrôle tout de suite.
// La nouvelle version attend que la page demande l'activation (bannière « Mettre à jour »), comme l'appli Séances.
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))));
});
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== VOIX).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Réseau d'abord (version à jour dès qu'il y a du réseau), cache en secours hors ligne.
// Délai de 3 s pour ne pas bloquer quand le réseau est mauvais.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  if (!same) return; // Supabase et autres : jamais mis en cache
  if (same && url.pathname.includes('/voix/')) {
    e.respondWith(caches.open(VOIX).then(async c => (await c.match(req)) || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })));
    return;
  }
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true }) || (req.mode === 'navigate' ? await cache.match('./index.html') : undefined);
    if (hit && /\/(fonts|vendor)\//.test(url.pathname)) return hit; // ne changent qu'avec une nouvelle version
    const net = fetch(req).then(res => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    });
    if (!hit) return net;
    const timeout = new Promise(r => setTimeout(() => r(hit), 3000));
    return Promise.race([net.catch(() => hit), timeout]);
  })());
});
