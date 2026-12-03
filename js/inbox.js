// Centre de notifications : bouton cloche en haut à droite, panneau qui glisse depuis la droite (sans tout recouvrir).
// Il liste, du plus récent au plus ancien, avec la date et l'heure : personnages, badges, récompenses, quêtes, niveaux, points gagnés
// et derniers exercices avec leur score. Le journal est enregistré dans le profil (p.log, 150 entrées au plus).
import { app } from './config.js';
import { me, save } from './store.js';
import { ic } from './icons.js';
import { onNotify } from './notify.js';

const $ = id => document.getElementById(id);
const esc = s => { const d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; };
const khs = s => esc(s).replace(/[\u1780-\u17FF\u19E0-\u19FF]+/g, m => '<span class="khs">' + m + '</span>');
const MAX = 150;

export function logEvent(p, e) {                           // e : { k: genre, i: icône, t: titre, x: texte, ts, noTime }
  p.log = p.log || [];
  p.log.unshift({ ts: Date.now(), ...e });
  if (p.log.length > MAX) p.log.length = MAX;
  save();
}
// Les quiz terminés sont ajoutés au journal dès que l'écran de résultat s'affiche (p.history reste la source).
export function syncInbox(p) {
  if (!p) return;
  const h = p.history || [];
  if (p.histLogged === undefined) { p.histLogged = h.length; p.histBase = h.length; save(); return; }   // anciens quiz : affichés sans heure
  if (h.length < p.histLogged) p.histLogged = h.length;
  if (h.length > p.histLogged) {
    for (let i = p.histLogged; i < h.length; i++) logEvent(p, quizEntry(h[i], Date.now()));
    p.histLogged = h.length;
  }
}
function quizEntry(h, ts, noTime) {
  const d = app.cfg.decks.find(x => x.id === h.deck), cat = d && (d.categories || []).find(c => c.id === h.cat);
  return { ts, noTime: !!noTime, k: 'quiz', i: 'book', t: (d ? d.name : 'Quiz') + ' · ' + (cat ? cat.name : 'quiz libre'), x: h.score + ' / ' + h.total + ' · +' + h.pts + ' points', perfect: h.score === h.total };
}
export const hasUnread = p => !!(p && p.log && p.log[0] && p.log[0].ts > (p.logSeen || 0));

const entries = p => {
  const base = p.histBase || 0, old = (p.history || []).slice(Math.max(0, base - 15), base).filter(h => h.date)
    .map(h => quizEntry(h, new Date(h.date + 'T12:00:00').getTime(), true));
  return (p.log || []).concat(old).sort((a, b) => b.ts - a.ts);
};
const dayKey = ts => { const d = new Date(ts); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); };
function dayLabel(ts) {
  const now = Date.now(), k = dayKey(ts);
  if (k === dayKey(now)) return 'Aujourd\'hui';
  if (k === dayKey(now - 864e5)) return 'Hier';
  const s = new Date(ts).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}
const timeOf = ts => new Date(ts).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
function render() {
  const p = me(), list = p ? entries(p) : [];
  let html = '', last = '';
  list.forEach(e => {
    const k = dayKey(e.ts);
    if (k !== last) { html += `<h3 class="inbd">${esc(dayLabel(e.ts))}</h3>`; last = k; }
    html += `<div class="inbi"><span class="inbic ${esc(e.k || 'info')}">${ic(e.i || 'bell', 20)}</span><span class="inbt">${e.t ? '<b>' + khs(e.t) + '</b>' : ''}<small>${khs(e.x || '')}</small></span>${e.noTime ? '' : `<time>${timeOf(e.ts)}</time>`}</div>`;
  });
  $('inbBody').innerHTML = html || '<p class="inbe">Rien pour l\'instant. Tes personnages, badges, récompenses et derniers quiz apparaîtront ici.</p>';
  $('inbCount').textContent = list.length ? list.length + ' élément' + (list.length > 1 ? 's' : '') : '';
}
const isOpen = () => $('inbox') && $('inbox').classList.contains('open');
function open() {
  const p = me(); if (!p) return;
  syncInbox(p); render();
  $('inbox').classList.add('open'); $('inbOv').classList.add('open'); $('inbox').setAttribute('aria-hidden', 'false');
  p.logSeen = Date.now(); save();
  const d = $('dotN'); if (d) d.classList.add('hidden');
}
function close() { if (!$('inbox')) return; $('inbox').classList.remove('open'); $('inbOv').classList.remove('open'); $('inbox').setAttribute('aria-hidden', 'true'); $('inbox').style.transform = ''; }
export const closeInbox = close;

export function initInbox() {
  if ($('inbox')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const ov = document.createElement('div'); ov.id = 'inbOv'; ov.className = 'inbov'; document.body.appendChild(ov);
  const pn = document.createElement('aside'); pn.id = 'inbox'; pn.className = 'inbox'; pn.setAttribute('aria-hidden', 'true'); pn.setAttribute('aria-label', 'Notifications');
  pn.innerHTML = `<header><div><h2>Notifications</h2><small id="inbCount"></small></div><button class="inbb" data-action="clearInbox" aria-label="Tout effacer">${ic('trash', 18)}</button><button class="inbb" data-action="closeInbox" aria-label="Fermer">${ic('x', 18)}</button></header><div class="inbbody" id="inbBody"></div>`;
  document.body.appendChild(pn);
  ov.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-action]'); if (!a) return;
    const act = a.dataset.action;
    if (act === 'toggleInbox') isOpen() ? close() : open();
    else if (act === 'closeInbox') close();
    else if (act === 'clearInbox') { const p = me(); if (p && confirm('Effacer toutes les notifications ?')) { p.log = []; p.histBase = 0; p.logSeen = Date.now(); save(); render(); } }
  });
  let x0 = null, dx = 0;                                    // glisser vers la droite pour fermer
  pn.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; dx = 0; pn.style.transition = 'none'; }, { passive: true });
  pn.addEventListener('touchmove', e => { if (x0 == null) return; dx = Math.max(0, e.touches[0].clientX - x0); pn.style.transform = 'translateX(' + dx + 'px)'; }, { passive: true });
  pn.addEventListener('touchend', () => { if (x0 == null) return; pn.style.transition = ''; if (dx > 70) close(); else pn.style.transform = ''; x0 = null; });
  onNotify(o => {                                           // chaque notification importante est gardée dans le journal
    const p = me(); if (!p) return;
    if (o.kind === 'info' && !o.title && !/\+\d+\s*points/.test(o.text || '')) return;
    logEvent(p, { k: o.kind || 'info', i: o.icon || 'bell', t: o.title || '', x: o.text || '' });
    const d = $('dotN'); if (d && !isOpen()) d.classList.remove('hidden');
    if (isOpen()) { p.logSeen = Date.now(); render(); }
  });
  const ve = $('v-end');                                    // fin de quiz : on journalise tout de suite (heure exacte)
  if (ve) new MutationObserver(() => { if (!ve.classList.contains('hidden')) { const p = me(); syncInbox(p); const d = $('dotN'); if (d && hasUnread(p)) d.classList.remove('hidden'); } }).observe(ve, { attributes: true, attributeFilter: ['class'] });
}

const CSS = `
.inbov{position:fixed;inset:0;z-index:68;background:rgba(10,30,38,.24);opacity:0;pointer-events:none;transition:opacity .28s}
.inbov.open{opacity:1;pointer-events:auto}
.inbox{position:fixed;top:0;right:0;bottom:0;z-index:70;width:min(86vw,372px);box-sizing:border-box;display:flex;flex-direction:column;padding-top:env(safe-area-inset-top);background:#fff;color:#1b2b31;border-radius:28px 0 0 28px;box-shadow:-12px 0 40px rgba(10,30,38,.25);transform:translateX(105%);transition:transform .3s cubic-bezier(.2,.8,.2,1)}
.inbox.open{transform:none}
.inbox header{flex:none;display:flex;align-items:center;gap:6px;padding:18px 14px 10px 20px}
.inbox header>div{flex:1;min-width:0}.inbox h2{margin:0;font-size:20px}.inbox header small{font-size:12px;color:#7a8e96}
.inbb{flex:none;width:38px;height:38px;border:0;border-radius:50%;background:rgba(31,122,140,.1);color:#1f7a8c;display:flex;align-items:center;justify-content:center;cursor:pointer}
.inbb:active{transform:scale(.94)}
.inbbody{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:0 14px calc(18px + env(safe-area-inset-bottom)) 16px}
.inbd{margin:14px 4px 6px;font:800 12px/1 system-ui,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#7a8e96}
.inbi{display:flex;align-items:center;gap:11px;padding:9px 6px;border-bottom:1px solid #edf2f4}
.inbic{flex:none;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(31,122,140,.12);color:#1f7a8c}
.inbic.avatar{background:rgba(111,91,214,.14);color:#6f5bd6}.inbic.quest{background:rgba(88,204,2,.16);color:#3f9b00}
.inbic.reward{background:rgba(255,150,0,.16);color:#e08300}.inbic.badge{background:rgba(214,91,140,.14);color:#c4437a}
.inbt{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.inbt b{font-size:14px}.inbt small{font-size:12.5px;color:#5b7a83;line-height:1.25}
.inbi time{flex:none;font:700 12px/1 system-ui,sans-serif;color:#8aa0a8}
.inbe{margin:30px 8px;text-align:center;font-size:14px;color:#7a8e96;line-height:1.4}
html.dark .inbox{background:#10222a;color:#e8f1f4}html.dark .inbi{border-color:#1d3a45}html.dark .inbt small,html.dark .inbox header small{color:#9fb8c0}
html.dark .inbb{background:rgba(111,200,220,.14);color:#8fd3e3}
`;
