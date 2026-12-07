// Bonus de connexion par jour : à la première ouverture du jour, une récompense est proposée (et pas automatiquement encaissée).
// Elle augmente avec les jours de connexion consécutifs (jusqu'à 7), puis repart à 1. Elle est enregistrée dans le profil (p.daily).
// Elle est distincte de la série d'entraînement (flamme) : ici, il suffit d'ouvrir l'application ; pour la série, il faut jouer.
import { me, save, today, dayDiff } from './store.js';
import { ic } from './icons.js';
import { notify } from './notify.js';

const LADDER = [10, 15, 20, 25, 30, 40, 50];       // points pour le jour 1 à 7 ; au-delà, on repart à 10
const $ = id => document.getElementById(id);
const esc = s => { const d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; };

export function dailyState(p, t) {
  const d = p.daily || (p.daily = {});
  if (d.day !== t) { d.day = t; d.claimed = false; save(); }   // nouveau jour : le bonus redevient disponible
  const y = p.lastDaily || '', streak = y && dayDiff(y, t) === 1 ? ((d.streak || 0) + 1) : (y === t ? (d.streak || 0) : 1);
  const n = ((streak - 1) % 7) + 1, pts = LADDER[n - 1];
  return { day: d.day, claimed: !!d.claimed, streak, n, pts, next: LADDER[n % 7] };
}
export function claimDaily(p, t) {
  const s = dailyState(p, t); if (s.claimed) return 0;
  p.daily.claimed = true; p.daily.streak = s.streak; p.lastDaily = t; p.points += s.pts; save();
  return s.pts;
}
// Fenêtre de bienvenue : s'affiche au premier écran du parcours de la journée (une fois par ouverture de l'appli tant qu'elle n'est pas encaissée).
const shown = new Set();
export function initDaily() {
  if ($('dailyOv')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const ov = document.createElement('div'); ov.id = 'dailyOv'; ov.className = 'dly';
  document.body.appendChild(ov);
  ov.addEventListener('click', e => {
    if (e.target === ov) return close();
    const b = e.target.closest('[data-daily]'); if (!b) return;
    if (b.dataset.daily === 'claim') claim(); else close();
  });
  setInterval(watch, 1200);                          // il faut un profil, l'écran du parcours, et aucune autre fenêtre ouverte
}
function watch() {
  const p = me(); if (!p) return;
  const path = $('v-path'), t = today();
  if (!path || path.classList.contains('hidden') || document.querySelector('.relo,.pn-ov.open,.cb-ov.open')) return;
  const key = (p.id || p.name) + '|' + t; if (shown.has(key)) return;
  const s = dailyState(p, t); shown.add(key);
  if (!s.claimed) welcome(p, s);
}
function welcome(p, s) {
  const ov = $('dailyOv');
  const back = p.lastDaily && dayDiff(p.lastDaily, s.day) > 1;   // l'enfant revient après une pause : message bienveillant
  const sub = back ? 'Content de te revoir ! On reprend doucement.' : 'Ton bonus du jour t\'attend.';
  const cells = LADDER.map((v, i) => `<div class="dcell${i + 1 === s.n ? ' cur' : ''}${i + 1 < s.n ? ' got' : ''}"><span>J${i + 1}</span><b>+${v}</b></div>`).join('');
  ov.innerHTML = `<div class="dcard" role="dialog" aria-modal="true"><div class="dico">${ic('gift', 30)}</div><h2>Bonjour${p.name ? ' ' + esc(p.name) : ''} !</h2><p class="dsub">${sub}</p>` +
    `<div class="drow">${cells}</div><p class="dnote">Connexion ${s.n} / 7 · demain : +${s.next} points</p>` +
    `<button class="dgo" data-daily="claim">Récupérer</button><button class="dlater" data-daily="close">Plus tard</button></div>`;
  ov.classList.add('open');
}
function claim() {
  const p = me(), n = claimDaily(p, today()); close(); if (!p || !n) return;
  notify({ kind: 'reward', icon: 'gift', title: 'Bonus de connexion', text: '+' + n + ' points · connexion ' + (((p.daily.streak - 1) % 7) + 1) + ' / 7' });
  const bal = $('tbBal'); if (bal) bal.textContent = p.points - (p.spent || 0);       // le solde de la barre du haut se met à jour tout de suite
}
function close() { const ov = $('dailyOv'); if (ov) ov.classList.remove('open'); }
const CSS = `
.dly{position:fixed;inset:0;z-index:86;display:flex;align-items:center;justify-content:center;padding:22px;background:rgba(10,30,38,.5);opacity:0;pointer-events:none;transition:opacity .2s}
.dly.open{opacity:1;pointer-events:auto}
.dcard{width:100%;max-width:360px;box-sizing:border-box;padding:24px 20px 18px;border-radius:30px;background:#fff;color:#1b2b31;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35);transform:scale(.94);transition:transform .2s}
.dly.open .dcard{transform:none}
.dico{width:60px;height:60px;margin:0 auto 8px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,150,0,.16);color:#e08300}
.dcard h2{margin:0 0 4px;font-size:22px}.dsub{margin:0 0 14px;font-size:14px;color:#7a8e96}
.drow{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin:0 0 10px}
.dcell{display:flex;flex-direction:column;gap:2px;padding:8px 2px;border-radius:12px;background:#f1f5f7;color:#6b7f87;font-weight:800;font-size:11px}
.dcell b{font-size:12px}.dcell.cur{background:#1f7a8c;color:#fff}.dcell.got{background:#d7f2bf;color:#2f7a00}
.dnote{margin:0 0 14px;font-size:12.5px;color:#7a8e96}
.dgo{width:100%;padding:13px;border:0;border-radius:18px;background:#e08300;color:#fff;font:800 16px system-ui,sans-serif;cursor:pointer;box-shadow:none}
.dlater{width:100%;margin-top:8px;padding:10px;border:0;border-radius:14px;background:none;color:#7a8e96;font:700 14px system-ui,sans-serif;cursor:pointer;box-shadow:none}
html.dark .dcard{background:#10222a;color:#e8f1f4}html.dark .dsub,html.dark .dnote{color:#9fb8c0}html.dark .dcell{background:#1a323c;color:#9fb8c0}html.dark .dcell.cur{background:#2f93a8;color:#fff}
`;
