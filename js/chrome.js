// Barres de navigation : icônes sobres et arrondies (en bas et en haut), bouton du cours avec sa progression et menu qui descend.
// Tout est construit ici (le HTML d'index.html n'a pas besoin de changer) : barre du bas, boutons du haut, menu de choix du cours et styles.
import { app } from './config.js';
import { me, save, today } from './store.js';
import * as Q from './quests.js';
import * as M from './monthly.js';

const $ = id => document.getElementById(id);
const esc = s => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
const svg = (p, n) => `<svg viewBox="0 0 24 24" width="${n || 26}" height="${n || 26}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICONS = {
  home: '<path d="M3.5 11.2 12 4l8.5 7.2"/><path d="M5.8 9.8V19a1.2 1.2 0 0 0 1.2 1.2h3.3v-5h3.4v5H17a1.2 1.2 0 0 0 1.2-1.2V9.8"/>',
  book: '<path d="M12 6.8C10.4 5.3 8 4.7 4 4.7v12.8c4 0 6.4.6 8 2.1 1.6-1.5 4-2.1 8-2.1V4.7c-4 0-6.4.6-8 2.1z"/><path d="M12 6.8v12.8"/>',
  quests: '<rect x="5" y="3.6" width="14" height="17" rx="3.2"/><path d="M9.2 3.6h5.6"/><path d="m9 13 2.2 2.2L15.2 11"/>',
  badges: '<circle cx="12" cy="9.2" r="5.4"/><path d="M8.6 13.6 7 20.4l5-2.4 5 2.4-1.6-6.8"/><path d="m10.2 9.2 1.3 1.3 2.4-2.6"/>',
  gift: '<rect x="3.6" y="8.4" width="16.8" height="4" rx="1.6"/><path d="M5.2 12.4V19a1.6 1.6 0 0 0 1.6 1.6h10.4a1.6 1.6 0 0 0 1.6-1.6v-6.6"/><path d="M12 8.4v12.2"/><path d="M12 8.4C10.4 8.4 8 8 8 6a2 2 0 0 1 3.6-1.2L12 5.4l.4-.6A2 2 0 0 1 16 6c0 2-2.4 2.4-4 2.4z"/>',
  flame: '<path d="M12 3.2c.9 3.4 5 5.2 5 9.7a5 5 0 0 1-10 0c0-2 .9-3.2 1.9-4.2.2 1.4.9 2.2 1.9 2.4C10.5 8.8 11 5.8 12 3.2z"/>'
};
// Barre du bas : pas de texte (les icônes suffisent) ; le libellé reste lisible par les lecteurs d'écran.
const TABS = [
  { arg: 'v-path', label: 'Accueil', icon: 'home' },
  { arg: 'v-train', label: 'Apprendre', icon: 'book' },
  { arg: 'v-quests', label: 'Quêtes', icon: 'quests', count: 'tbMis' },
  { arg: 'v-badges', label: 'Badges', icon: 'badges', count: 'tbBdg' }
];
const RING = 2 * Math.PI * 15;                                       // circonférence du cercle de progression (rayon 15)

/* ---------- progression d'un cours : quiz validés / quiz du parcours ---------- */
let CNT = { n: -1, map: {} };
function quizCounts() {                                             // nombre de quiz par unité (mêmes règles que le parcours), mis en cache
  if (CNT.n === app.questions.length) return CNT.map;
  const size = ((app.cfg.path || {}).lessonSize) || 10, per = {};
  app.questions.forEach(q => { const k = q.deck + '|' + q.cat; per[k] = (per[k] || 0) + 1; });
  const map = {};
  Object.keys(per).forEach(k => { const [d, c] = k.split('|'); (map[d] = map[d] || {})[c] = Math.max(1, Math.round(per[k] / size)); });
  CNT = { n: app.questions.length, map };
  return map;
}
export function courseProgress(p, deckId) {
  const m = quizCounts()[deckId] || {}, total = Object.values(m).reduce((a, b) => a + b, 0);
  if (!total) return 0;
  const l = (((p.path || {})[deckId] || {}).l) || {};
  const done = Object.keys(l).filter(k => (l[k] || {}).stars > 0 && m[k.split(':')[0]]).length;
  return Math.min(100, Math.round(done / total * 100));
}
const curDeck = p => app.cfg.decks.find(d => d.id === p.course) || app.cfg.decks.find(d => d.id === 'khmer') || app.cfg.decks[0];
const fire = (action, arg) => {                                      // déclenche une action de l'interface comme un clic sur un bouton
  const b = document.createElement('button'); b.dataset.action = action; if (arg) b.dataset.arg = arg; b.style.display = 'none';
  document.body.appendChild(b); b.click(); b.remove();
};

/* ---------- construction ---------- */
export function initChrome() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const bar = $('tabbar');
  if (bar) {
    bar.innerHTML = '<div class="nbin">' + TABS.map(t =>
      `<button class="nb" data-action="goTab" data-arg="${t.arg}" aria-label="${t.label}" title="${t.label}">${svg(ICONS[t.icon])}${t.count ? `<span class="nbc hidden" id="${t.count}"></span>` : ''}</button>`).join('') + '</div>';
  }
  const top = $('topbar');
  const swap = (sel, html, cls, attrs) => {                          // remplace un bouton du haut par un bouton du même rôle dans le style des icônes du bas
    const old = top && top.querySelector(sel); if (!old) return;
    const b = document.createElement('button'); b.className = 'tbi ' + cls; b.innerHTML = html;
    Object.keys(attrs).forEach(k => b.setAttribute(k, attrs[k])); old.replaceWith(b);
  };
  swap('[data-arg=v-rewards]', svg(ICONS.gift, 22) + '<b id="tbBal">0</b>', 'gift', { 'data-action': 'goTab', 'data-arg': 'v-rewards', 'aria-label': 'Récompenses' });
  swap('[data-action=topQuests]', svg(ICONS.flame, 22) + '<b id="tbStreak">0</b>', 'flame', { 'data-action': 'topQuests', 'aria-label': 'Série et calendrier' });
  const old = top && top.querySelector('[data-action=topCourses]');
  const btn = document.createElement('button');
  btn.id = 'tbCourse'; btn.className = 'cbtn'; btn.setAttribute('data-action', 'toggleCourseMenu'); btn.setAttribute('aria-label', 'Choisir un cours');
  btn.innerHTML = `<span class="ring"><svg viewBox="0 0 36 36" width="40" height="40" aria-hidden="true"><circle class="rb" cx="18" cy="18" r="15" fill="none" stroke-width="3"/><circle class="rf" id="tbRing" cx="18" cy="18" r="15" fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="${RING}" stroke-dashoffset="${RING}" transform="rotate(-90 18 18)"/></svg><span class="rico" id="tbCourseIco"></span></span><b id="tbCoursePct">0%</b>`;
  if (old) old.replaceWith(btn); else if (top) { const prof = $('tbProf'); prof ? prof.after(btn) : top.prepend(btn); }
  const ov = document.createElement('div'); ov.id = 'cmOverlay'; ov.className = 'cmo hidden'; document.body.appendChild(ov);
  const menu = document.createElement('div'); menu.id = 'courseMenu'; menu.className = 'cm hidden'; menu.setAttribute('role', 'menu'); document.body.appendChild(menu);
  ov.addEventListener('click', closeMenu);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-action=toggleCourseMenu]'); if (t) { menuOpen() ? closeMenu() : openMenu(); return; }
    const r = e.target.closest('[data-course]'); if (r && menu.contains(r)) pick(r.dataset.course);
  });
  window.addEventListener('resize', () => { if (menuOpen()) placeMenu(); });
}

/* ---------- mise à jour (appelée à chaque affichage d'un écran à onglets) ---------- */
export function updChrome() {
  const p = me(); if (!p) return;
  const d = curDeck(p), pct = courseProgress(p, d.id);
  const ico = $('tbCourseIco'); if (ico) ico.textContent = d.icon;
  const ring = $('tbRing'); if (ring) ring.setAttribute('stroke-dashoffset', String(RING * (1 - pct / 100)));
  const lab = $('tbCoursePct'); if (lab) lab.textContent = pct + '%';
  const t = today(), qs = Q.weeklyQuests(p, t).concat(M.monthlyQuests(p, t));
  const doneQ = qs.filter(q => q.done || q.claimed).length, claim = qs.some(q => q.done && !q.claimed);
  const m = $('tbMis'); if (m) { m.textContent = doneQ + '/' + qs.length; m.classList.toggle('hot', claim); m.classList.remove('hidden'); }
  const b = $('tbBdg'); if (b) { b.textContent = String((p.badges || []).length); b.classList.remove('hidden'); }
}
export function markTab(id) {
  document.querySelectorAll('.nb').forEach(b => b.classList.toggle('on', b.dataset.arg === id));
  document.querySelectorAll('.tbi').forEach(b => b.classList.toggle('on', b.dataset.arg === id));
  closeMenu();
}

/* ---------- menu de choix du cours (descend sous la barre du haut) ---------- */
const menuOpen = () => !$('courseMenu').classList.contains('hidden');
function placeMenu() { const top = $('topbar'); $('courseMenu').style.top = (top ? top.getBoundingClientRect().bottom : 56) + 'px'; }
function renderMenu() {
  const p = me(), cur = curDeck(p).id;
  const rows = d => { const pct = courseProgress(p, d.id);
    return `<button class="cmrow${d.id === cur ? ' sel' : ''}" data-course="${esc(d.id)}" role="menuitem"><span class="cmi">${d.icon}</span><span class="cmt"><b>${esc(d.name)}</b><small>${esc(d.subject && d.theme ? d.theme : (d.desc || ''))}</small><span class="cmbar"><i style="width:${pct}%"></i></span></span><span class="cmp">${pct}%</span></button>`; };
  $('courseMenu').innerHTML = (app.cfg.sections || []).map(s => {
    const ds = app.cfg.decks.filter(d => s.levels.includes(d.level)); if (!ds.length) return '';
    return `<div class="cmh">${s.icon} ${esc(s.name)}</div>` + ds.map(rows).join('');
  }).join('');
}
function openMenu() { renderMenu(); placeMenu(); $('cmOverlay').classList.remove('hidden'); $('courseMenu').classList.remove('hidden'); $('tbCourse').classList.add('open'); }
function closeMenu() { const m = $('courseMenu'); if (!m) return; m.classList.add('hidden'); $('cmOverlay').classList.add('hidden'); const b = $('tbCourse'); if (b) b.classList.remove('open'); }
function pick(id) {
  const p = me(), onTrain = !$('v-train').classList.contains('hidden');
  p.course = id; save(); closeMenu(); fire('goTab', onTrain ? 'v-train' : 'v-path');
}

/* ---------- styles ---------- */
const CSS = `
#tabbar:not(.hidden){display:block!important}
#tabbar{position:fixed!important;left:0;right:0;bottom:0;z-index:50;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important}
#tabbar .nbin{max-width:520px;margin:0 auto;display:flex;justify-content:space-around;align-items:center;gap:4px;padding:8px 14px calc(8px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #e5edf0;border-radius:24px 24px 0 0;box-shadow:0 -6px 18px rgba(31,122,140,.10)}
.nb{position:relative;flex:1;max-width:84px;height:48px;border:0;border-radius:18px;background:transparent;color:#8aa0a8;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .18s,color .18s,transform .12s}
.nb svg{display:block}.nb:active{transform:scale(.94)}
.nb.on{background:rgba(31,122,140,.13);color:#1f7a8c}
.nbc{position:absolute;top:1px;right:6px;min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:10px;background:#1f7a8c;color:#fff;font:800 11px/20px system-ui,sans-serif;text-align:center;border:2px solid #fff}
.nbc.hot{background:#ff9600}
body.with-tabs{padding-bottom:calc(92px + env(safe-area-inset-bottom))!important}
.tbi{flex:none;display:flex;align-items:center;gap:5px;height:40px;padding:0 11px 0 9px;border:0;border-radius:20px;color:#1f7a8c;background:rgba(31,122,140,.09);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .18s,transform .12s}
.tbi svg{display:block}.tbi b{font:800 14px/1 system-ui,sans-serif;color:inherit}.tbi:active{transform:scale(.95)}
.tbi.on{background:rgba(31,122,140,.2)}
.tbi.flame{color:#f08a00;background:rgba(255,150,0,.13)}.tbi.flame.on{background:rgba(255,150,0,.24)}
.cbtn{flex:none;display:flex;align-items:center;gap:5px;height:44px;padding:0 9px 0 3px;border:0;border-radius:22px;background:transparent;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cbtn b{font:800 13px/1 system-ui,sans-serif;color:#1f7a8c}.cbtn.open{background:rgba(31,122,140,.12)}
.cbtn .ring{position:relative;width:40px;height:40px;display:block}.cbtn .ring svg{position:absolute;inset:0}
.cbtn .rb{stroke:#e1eaee}.cbtn .rf{stroke:#58cc02;transition:stroke-dashoffset .5s}
.cbtn .rico{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:19px;line-height:1}
.cmo{position:fixed;inset:0;z-index:58;background:rgba(10,30,38,.35)}
.cm{position:fixed;left:10px;right:10px;z-index:59;max-width:500px;margin:0 auto;max-height:68vh;overflow:auto;padding:8px;background:#fff;border-radius:22px;box-shadow:0 14px 40px rgba(10,30,38,.28);animation:cmdrop .18s ease-out}
@keyframes cmdrop{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}
.cmh{margin:10px 8px 4px;font:800 12px/1 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#7a8e96}
.cmrow{width:100%;display:flex;align-items:center;gap:12px;padding:10px 12px;border:2px solid transparent;border-radius:16px;background:transparent;text-align:left;color:inherit;cursor:pointer;font:inherit}
.cmrow.sel{border-color:#1f7a8c;background:rgba(31,122,140,.08)}
.cmi{flex:none;width:40px;height:40px;border-radius:14px;background:#f1f5f7;display:flex;align-items:center;justify-content:center;font-size:22px}
.cmt{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.cmt b{font-size:16px}.cmt small{font-size:12px;color:#7a8e96;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cmbar{display:block;height:6px;border-radius:3px;background:#e8eff2;overflow:hidden}.cmbar i{display:block;height:100%;border-radius:3px;background:#58cc02}
.cmp{flex:none;font:800 13px/1 system-ui,sans-serif;color:#5b7a83}
html.dark #tabbar .nbin{background:#10222a;border-top-color:#1d3a45;box-shadow:0 -6px 18px rgba(0,0,0,.4)}
html.dark .nb{color:#7d97a0}html.dark .nb.on{background:rgba(111,200,220,.16);color:#8fd3e3}
html.dark .nbc{border-color:#10222a;background:#2f93a8}html.dark .nbc.hot{background:#ff9600}
html.dark .tbi{color:#8fd3e3;background:rgba(111,200,220,.12)}html.dark .tbi.flame{color:#ffb454;background:rgba(255,150,0,.16)}
html.dark .cbtn b{color:#8fd3e3}html.dark .cbtn .rb{stroke:#27424d}html.dark .cbtn.open{background:rgba(111,200,220,.14)}
html.dark .cm{background:#10222a}html.dark .cmi{background:#1a323c}html.dark .cmbar{background:#1d3a45}html.dark .cmp{color:#9fb8c0}
html.dark .cmrow.sel{border-color:#8fd3e3;background:rgba(111,200,220,.10)}
`;
