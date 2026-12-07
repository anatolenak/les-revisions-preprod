// Fil d'actualité : onglet du milieu de la barre du bas. Un journal du plus récent au plus ancien, groupé par jour, avec l'heure :
// badges, personnages, niveaux, récompenses, quêtes, séries, points gagnés et quiz terminés avec leur score.
// Le journal est enregistré dans le profil (p.log, 150 entrées au plus) ; les quiz d'avant la v0.1.21 apparaissent sans heure.
import { app } from './config.js';
import { me, save } from './store.js';
import { ic } from './icons.js';
import { onNotify } from './notify.js';

const $ = id => document.getElementById(id);
const esc = s => { const d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; };
const khs = s => esc(s).replace(/[\u1780-\u17FF\u19E0-\u19FF]+/g, m => '<span class="khs">' + m + '</span>');
const MAX = 150, OLD = 40;                                  // taille du journal · nombre d'anciens quiz (sans heure) repris

export function logEvent(p, e) {                           // e : { k: genre, i: icône, t: titre, x: texte, ts, noTime, score, total, pts }
  p.log = p.log || [];
  p.log.unshift({ ts: Date.now(), ...e });
  if (p.log.length > MAX) p.log.length = MAX;
  save();
}
// Les quiz terminés et la série sont ajoutés au journal dès que l'écran de résultat s'affiche (p.history reste la source).
export function syncInbox(p) {
  if (!p) return;
  const h = p.history || [];
  if (p.histLogged === undefined) { p.histLogged = h.length; p.histBase = h.length; p.logStreak = p.streak || 0; save(); return; }
  if (h.length < p.histLogged) p.histLogged = h.length;
  if (h.length > p.histLogged) {
    if ((p.streak || 0) > (p.logStreak || 0) && p.streak > 1) logEvent(p, { k: 'streak', i: 'flame', t: 'Série de ' + p.streak + ' jours', x: 'Tu t\'es entraîné ' + p.streak + ' jours d\'affilée' });
    for (let i = p.histLogged; i < h.length; i++) logEvent(p, quizEntry(h[i], Date.now()));
    p.histLogged = h.length; p.logStreak = p.streak || 0; save();
  }
}
function quizEntry(h, ts, noTime) {
  const d = app.cfg.decks.find(x => x.id === h.deck), cat = d && (d.categories || []).find(c => c.id === h.cat);
  return { ts, noTime: !!noTime, k: 'quiz', i: 'book', t: (d ? d.name : 'Quiz') + ' · ' + (cat ? cat.name : 'quiz libre'), x: '+' + h.pts + ' points', score: h.score, total: h.total, pts: h.pts };
}
export const hasUnread = p => !!(p && p.log && p.log[0] && p.log[0].ts > (p.logSeen || 0));

const entries = p => {
  const base = p.histBase || 0, old = (p.history || []).slice(Math.max(0, base - OLD), base).filter(h => h.date)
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
const scoreOf = e => { if (e.total) return [e.score, e.total]; const m = /(\d+)\s*\/\s*(\d+)/.exec(e.x || ''); return m ? [+m[1], +m[2]] : null; };
function render() {
  const p = me(), list = p ? entries(p) : [];
  let html = '', last = '', nq = 0, pts = 0;
  const today = dayKey(Date.now());
  list.forEach(e => {
    const k = dayKey(e.ts);
    if (k === today && e.k === 'quiz') { nq++; pts += e.pts || 0; }
    if (k !== last) { html += `<h3 class="fed">${esc(dayLabel(e.ts))}</h3>`; last = k; }
    const sc = e.k === 'quiz' ? scoreOf(e) : null, r = sc ? sc[0] / sc[1] : 0;
    const right = (sc ? `<b class="fsc ${r >= 1 ? 'top' : r >= .8 ? 'ok' : r >= .6 ? 'mid' : 'low'}">${sc[0]}/${sc[1]}</b>` : '') + (e.noTime ? '' : `<time>${timeOf(e.ts)}</time>`);
    html += `<div class="fei"><span class="feic ${esc(e.k || 'info')}">${ic(e.i || 'bell', 20)}</span><span class="fet">${e.t ? '<b>' + khs(e.t) + '</b>' : ''}<small>${khs(e.x || '')}</small></span><span class="fer">${right}</span></div>`;
  });
  $('feBody').innerHTML = html || '<p class="fee">Rien pour l\'instant. Tes quiz, badges, niveaux, personnages et récompenses apparaîtront ici.</p>';
  $('feSum').textContent = nq ? 'Aujourd\'hui : ' + nq + ' quiz · +' + pts + ' points' : 'Toute ton activité, du plus récent au plus ancien.';
  $('feClear').classList.toggle('hidden', !(p && (p.log || []).length));
}
const isOpen = () => $('v-feed') && !$('v-feed').classList.contains('hidden');
export function openFeed() {                                // même effet qu'un changement d'onglet : on masque les autres écrans, barres visibles
  const p = me(); if (!p) return;
  syncInbox(p);
  document.querySelectorAll('.app>div[id^=v-]').forEach(e => e.classList.add('hidden'));
  document.body.classList.remove('fit'); document.documentElement.classList.remove('fit');
  $('v-feed').classList.remove('hidden');
  $('topbar').classList.remove('hidden'); $('tabbar').classList.remove('hidden'); document.body.classList.add('with-tabs');
  const h = $('topbar').offsetHeight; if (h) document.documentElement.style.setProperty('--tb', h + 'px');
  render(); window.scrollTo(0, 0);
  p.logSeen = Date.now(); save();
  const d = $('dotN'); if (d) d.classList.add('hidden');
  return true;
}

export function initInbox(markTab) {
  if ($('v-feed')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const v = document.createElement('div'); v.id = 'v-feed'; v.className = 'hidden';
  v.innerHTML = '<div class="card"><h1>Fil d\'actualité</h1><p class="sub small" id="feSum"></p><div id="feBody"></div><button class="s full hidden" id="feClear" data-action="clearFeed">Effacer le journal</button></div>';
  const app_ = document.querySelector('.app'), foot = $('foot');
  if (app_) (foot && foot.parentNode === app_) ? app_.insertBefore(v, foot) : app_.appendChild(v); else document.body.appendChild(v);
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-action]'); if (!a) return;
    if (a.dataset.action === 'openFeed') { if (openFeed() && markTab) markTab('v-feed'); }
    else if (a.dataset.action === 'clearFeed') { const p = me(); if (p && confirm('Effacer le journal d\'activité ?')) { p.log = []; p.histBase = 0; p.logSeen = Date.now(); save(); render(); } }
  });
  onNotify(o => {                                           // chaque notification importante est gardée dans le journal
    const p = me(); if (!p) return;
    if (o.kind === 'info' && !o.title && !/\+\d+\s*points/.test(o.text || '')) return;
    logEvent(p, { k: o.kind || 'info', i: o.icon || 'bell', t: o.title || '', x: o.text || '' });
    if (isOpen()) { p.logSeen = Date.now(); render(); } else { const d = $('dotN'); if (d) d.classList.remove('hidden'); }
  });
  const ve = $('v-end');                                    // fin de quiz : on journalise tout de suite (heure exacte)
  if (ve) new MutationObserver(() => { if (!ve.classList.contains('hidden')) { const p = me(); syncInbox(p); const d = $('dotN'); if (d && hasUnread(p)) d.classList.remove('hidden'); } }).observe(ve, { attributes: true, attributeFilter: ['class'] });
}

const CSS = `
#v-feed .card h1{margin:0 0 4px}
.fed{margin:16px 2px 6px;font:800 12px/1 system-ui,sans-serif;letter-spacing:.05em;text-transform:uppercase;color:#7a8e96}
.fei{display:flex;align-items:center;gap:12px;padding:10px 4px;border-bottom:1px solid #edf2f4}
.feic{flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(31,122,140,.12);color:#1f7a8c}
.feic.avatar{background:rgba(111,91,214,.14);color:#6f5bd6}.feic.quest{background:rgba(88,204,2,.16);color:#3f9b00}
.feic.reward,.feic.streak{background:rgba(255,150,0,.16);color:#e08300}.feic.badge{background:rgba(214,91,140,.14);color:#c4437a}
.fet{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.fet b{font-size:14.5px}.fet small{font-size:12.5px;color:#5b7a83;line-height:1.25}
.fer{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:4px}
.fer time{font:700 12px/1 system-ui,sans-serif;color:#8aa0a8}
.fsc{padding:3px 9px;border-radius:10px;font:800 12px/1.2 system-ui,sans-serif;background:#e8eff2;color:#5b7a83}
.fsc.top{background:#ffe9a6;color:#8a5b00}.fsc.ok{background:#d7f2bf;color:#2f7a00}.fsc.mid{background:#ffe3c2;color:#9a5a00}
.fee{margin:26px 8px;text-align:center;font-size:14px;color:#7a8e96;line-height:1.4}
#feClear{margin-top:14px}
html.dark .fei{border-color:#1d3a45}html.dark .fet small{color:#9fb8c0}html.dark .fsc{background:#1d3a45;color:#9fb8c0}
html.dark .fsc.top{background:#5a4300;color:#ffe08a}html.dark .fsc.ok{background:#1f4a0d;color:#b5e88a}html.dark .fsc.mid{background:#5a3a10;color:#ffd199}
`;
