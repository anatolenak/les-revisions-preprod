// Barres de navigation : icônes sobres et arrondies (en bas et en haut), bouton du cours avec sa progression et menu qui descend.
// Barre du bas : maison (parcours) · livre ouvert (apprendre) · fil d'actualité (au milieu, journal de toute l'activité) · quêtes · badges.
// Tout est construit ici (le HTML d'index.html n'a pas besoin de changer). Les points d'alerte (nouveautés à récupérer) et l'avatar
// qui gigote sont pilotés par updChrome(état) : { quests, badges, rewards, flame, avatar } (booléens).
// Modules lancés d'ici : feed.js (fil d'actualité), prof.js (professeur flottant), profile.js (profil, paramètres, discussion),
// layout.js (boutons d'action toujours au même endroit), daily.js (bonus de connexion).
import { app } from './config.js';
import { me, save } from './store.js';
import { ic } from './icons.js';
import { initInbox, syncInbox, hasUnread } from './feed.js';
import { initProf } from './prof.js';
import { initProfile } from './profile.js';
import { initLayout } from './layout.js';
import { initDaily } from './daily.js';

const $ = id => document.getElementById(id);
const esc = s => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
const TABS = [
  { arg: 'v-path', label: 'Accueil', icon: 'home' },
  { arg: 'v-train', label: 'Apprendre', icon: 'book' },
  { arg: 'v-feed', label: "Fil d'actualité", icon: 'bell', feed: true, dot: 'dotN' },
  { arg: 'v-quests', label: 'Quêtes', icon: 'quests', dot: 'dotQ' },
  { arg: 'v-badges', label: 'Badges', icon: 'badges', dot: 'dotB' }
];
const RING = 2 * Math.PI * 15;

let CNT = { n: -1, map: {} };
function quizCounts() {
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
const fire = (action, arg) => {
  const b = document.createElement('button'); b.dataset.action = action; if (arg) b.dataset.arg = arg; b.style.display = 'none';
  document.body.appendChild(b); b.click(); b.remove();
};

export function initChrome() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const bar = $('tabbar');
  if (bar) {
    bar.innerHTML = '<div class="nbin">' + TABS.map(t =>
      `<button class="nb${t.feed ? ' feed' : ''}" data-action="${t.feed ? 'openFeed' : 'goTab'}" data-arg="${t.arg}" aria-label="${t.label}" title="${t.label}">${ic(t.icon, 26)}${t.dot ? `<span class="adot hidden" id="${t.dot}"></span>` : ''}</button>`).join('') + '</div>';
  }
  initInbox(markTab);
  const top = $('topbar');
  const swap = (sel, html, cls, attrs) => {
    const old = top && top.querySelector(sel); if (!old) return;
    const b = document.createElement('button'); b.className = 'tbi ' + cls; b.innerHTML = html;
    Object.keys(attrs).forEach(k => b.setAttribute(k, attrs[k])); old.replaceWith(b);
  };
  swap('[data-arg=v-rewards]', ic('gift', 22) + '<b id="tbBal">0</b><span class="adot hidden" id="dotG"></span>', 'gift', { 'data-action': 'goTab', 'data-arg': 'v-rewards', 'aria-label': 'Récompenses' });
  swap('[data-action=topQuests]', ic('flame', 22) + '<b id="tbStreak">0</b><span class="adot hidden" id="dotF"></span>', 'flame', { 'data-action': 'topQuests', 'aria-label': 'Série et calendrier' });
  const prof = $('tbProf'); if (prof) prof.insertAdjacentHTML('beforeend', '<span class="adot hidden" id="dotA"></span>');
  const old = top && top.querySelector('[data-action=topCourses]');
  const btn = document.createElement('button');
  btn.id = 'tbCourse'; btn.className = 'cbtn'; btn.setAttribute('data-action', 'toggleCourseMenu'); btn.setAttribute('aria-label', 'Choisir un cours');
  btn.innerHTML = `<span class="ring"><svg viewBox="0 0 36 36" width="40" height="40" aria-hidden="true"><circle class="rb" cx="18" cy="18" r="15" fill="none" stroke-width="3"/><circle class="rf" id="tbRing" cx="18" cy="18" r="15" fill="none" stroke-width="3" stroke-linecap="round" stroke-dasharray="${RING}" stroke-dashoffset="${RING}" transform="rotate(-90 18 18)"/></svg><span class="rico" id="tbCourseIco"></span></span>`;
  if (old) old.replaceWith(btn); else if (top) { prof ? prof.after(btn) : top.prepend(btn); }
  const ov = document.createElement('div'); ov.id = 'cmOverlay'; ov.className = 'cmo hidden'; document.body.appendChild(ov);
  const menu = document.createElement('div'); menu.id = 'courseMenu'; menu.className = 'cm hidden'; menu.setAttribute('role', 'menu'); document.body.appendChild(menu);
  // Bouton « Reprendre » : visible sur l'accueil quand une étape est en cours ; il ouvre directement cette étape.
  const resume = document.createElement('button'); resume.id = 'resumeBtn'; resume.className = 'rsm hidden';
  resume.setAttribute('data-action', 'resumePath'); resume.setAttribute('aria-label', "Reprendre où j'en étais"); resume.textContent = 'Reprendre';
  document.body.appendChild(resume);
  ov.addEventListener('click', closeMenu);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-action=toggleCourseMenu]'); if (t) { menuOpen() ? closeMenu() : openMenu(); return; }
    const s = e.target.closest('[data-subject]'); if (s && menu.contains(s)) { menuSubject = s.dataset.subject; renderMenu(); return; }
    const b = e.target.closest('[data-back]'); if (b && menu.contains(b)) { menuSubject = null; renderMenu(); return; }
    const r = e.target.closest('[data-course]'); if (r && menu.contains(r)) pick(r.dataset.course);
    if (e.target.closest('#resumeBtn')) {
      const cur = document.querySelector('#v-path .node.cur');
      if (cur) { cur.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => cur.click(), 350); }
    }
  });
  window.addEventListener('resize', () => { if (menuOpen()) placeMenu(); });
  initProf();
  initProfile();
  initLayout();
  initDaily();
}

export function updChrome(a) {
  const p = me(); if (!p) return;
  a = a || {};
  const d = curDeck(p), pct = courseProgress(p, d.id);
  const ico = $('tbCourseIco'); if (ico) ico.textContent = d.icon;
  const ring = $('tbRing'); if (ring) ring.setAttribute('stroke-dashoffset', String(RING * (1 - pct / 100)));
  syncInbox(p);
  const dot = (id, on) => { const e = $(id); if (e) e.classList.toggle('hidden', !on); };
  dot('dotQ', a.quests); dot('dotB', a.badges); dot('dotG', a.rewards); dot('dotF', a.flame); dot('dotA', a.avatar); dot('dotN', hasUnread(p));
  const av = $('tbAv'); if (av) av.classList.toggle('wig', !!a.avatar);
}
export function markTab(id) {
  document.querySelectorAll('.nb').forEach(b => b.classList.toggle('on', b.dataset.arg === id));
  document.querySelectorAll('.tbi').forEach(b => b.classList.toggle('on', b.dataset.arg === id));
  const r = $('resumeBtn'); if (r) {
    const cur = document.querySelector('#v-path .node.cur');
    r.classList.toggle('hidden', !(id === 'v-path' && cur));
  }
  closeMenu();
}

let menuSubject = null;
const menuOpen = () => !$('courseMenu').classList.contains('hidden');
function placeMenu() { const top = $('topbar'); $('courseMenu').style.top = (top ? top.getBoundingClientRect().bottom : 56) + 'px'; }
function renderMenu() {
  const p = me(), cur = curDeck(p).id;
  const row = d => { const pct = courseProgress(p, d.id);
    return `<button class="cmrow${d.id === cur ? ' sel' : ''}" data-course="${esc(d.id)}" role="menuitem"><span class="cmi">${d.icon}</span><span class="cmt"><b>${esc(d.name)}</b><small>${esc(d.subject && d.theme ? d.theme : (d.desc || ''))}</small><span class="cmbar"><i style="width:${pct}%"></i></span></span><span class="cmp">${pct}%</span></button>`; };
  if (!menuSubject) {
    // Étape 1 : matières, puis cours directs (comme le khmer).
    $('courseMenu').innerHTML = (app.cfg.sections || []).map(s => {
      const subs = (app.cfg.subjects || []).filter(x => s.levels.includes(x.level));
      const direct = (app.cfg.decks || []).filter(d => s.levels.includes(d.level) && !d.subject);
      if (!subs.length && !direct.length) return '';
      return `<div class="cmh">${s.icon} ${esc(s.name)}</div>` +
        subs.map(x =>
          `<button class="cmrow" data-subject="${esc(x.id)}" role="menuitem"><span class="cmi">${x.icon}</span><span class="cmt"><b>${esc(x.name)}</b><small>${esc(x.desc || 'Choisis un thème')}</small></span></button>`).join('') +
        direct.map(row).join('');
    }).join('');
  } else {
    // Étape 2 : les thèmes de la matière choisie.
    const sub = (app.cfg.subjects || []).find(x => x.id === menuSubject);
    const ds = (app.cfg.decks || []).filter(d => d.subject === menuSubject);
    $('courseMenu').innerHTML = `<button class="cmrow" data-back="1" role="menuitem"><span class="cmi">←</span><span class="cmt"><b>Toutes les matières</b></span></button>` +
      `<div class="cmh">${sub ? sub.icon + ' ' + esc(sub.name) : ''}</div>` + ds.map(row).join('');
  }
}
function openMenu() { menuSubject = null; renderMenu(); placeMenu(); $('cmOverlay').classList.remove('hidden'); $('courseMenu').classList.remove('hidden'); $('tbCourse').classList.add('open'); }
function closeMenu() { const m = $('courseMenu'); if (!m) return; m.classList.add('hidden'); $('cmOverlay').classList.add('hidden'); const b = $('tbCourse'); if (b) b.classList.remove('open'); }
function pick(id) {
  const p = me(), onTrain = !$('v-train').classList.contains('hidden');
  p.course = id; save(); closeMenu(); fire('goTab', onTrain ? 'v-train' : 'v-path');
}

const CSS = `
#tabbar:not(.hidden){display:block!important}
#tabbar{position:fixed!important;left:0;right:0;bottom:0;z-index:50;padding:0!important;background:transparent!important;border:0!important;box-shadow:none!important}
#tabbar .nbin{max-width:520px;margin:0 auto;display:flex;justify-content:space-around;align-items:center;gap:4px;padding:8px 14px calc(8px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #e5edf0;border-radius:24px 24px 0 0;box-shadow:0 -6px 18px rgba(31,122,140,.10)}
.nb{position:relative;flex:1;max-width:84px;height:48px;border:0;border-radius:18px;background:transparent;color:#8aa0a8;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .18s,color .18s,transform .12s}
.nb svg{display:block}.nb:active{transform:scale(.94)}
.nb.on{background:rgba(31,122,140,.13);color:#1f7a8c}
.nb.feed{flex:1.35;max-width:104px}
.adot{position:absolute;top:5px;right:calc(50% - 20px);width:11px;height:11px;border-radius:50%;background:#ff7a1a;border:2px solid #fff;box-sizing:content-box}
.adot.hidden{display:none!important}
.tbi{position:relative}.tbi .adot{top:3px;right:3px;width:9px;height:9px}
#tbProf{position:relative}#tbProf .adot{top:2px;right:2px;width:9px;height:9px}
body.with-tabs{padding-bottom:calc(92px + env(safe-area-inset-bottom))!important}
.tbi{flex:none;display:flex;align-items:center;gap:5px;height:40px;padding:0 11px 0 9px;border:0;border-radius:20px;color:#1f7a8c;background:rgba(31,122,140,.09);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:background .18s,transform .12s}
.tbi svg{display:block}.tbi b{font:800 14px/1 system-ui,sans-serif;color:inherit}.tbi:active{transform:scale(.95)}
.tbi.on{background:rgba(31,122,140,.2)}
.tbi.flame{color:#f08a00;background:rgba(255,150,0,.13)}.tbi.flame.on{background:rgba(255,150,0,.24)}
#tbAv.wig{display:inline-block;transform-origin:50% 85%;animation:avwig 2.6s ease-in-out infinite}
@keyframes avwig{0%,55%,100%{transform:rotate(0)}6%{transform:rotate(-16deg)}14%{transform:rotate(14deg)}22%{transform:rotate(-11deg)}30%{transform:rotate(9deg)}38%{transform:rotate(-5deg)}46%{transform:rotate(3deg)}}
.cbtn{flex:none;display:flex;align-items:center;gap:5px;height:44px;padding:0;border:0;border-radius:22px;background:transparent;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cbtn.open{background:rgba(31,122,140,.12)}
.cbtn .ring{position:relative;width:40px;height:40px;display:block}.cbtn .ring svg{position:absolute;inset:0}
.cbtn .rb{stroke:#e1eaee}.cbtn .rf{stroke:#58cc02;transition:stroke-dashoffset .5s}
.cbtn .rico{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:19px;line-height:1}
.rsm{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(104px + env(safe-area-inset-bottom));z-index:60;padding:12px 18px;border:0;border-radius:22px;background:#1f7a8c;color:#fff;font:800 15px system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 22px rgba(10,30,38,.28);transition:transform .15s,opacity .2s}
.rsm:active{transform:translateX(-50%) scale(.94)}
.rsm.hidden{display:none!important}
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
.node{display:flex!important;align-items:center;justify-content:center}
.node svg{width:30px;height:30px;display:block;stroke-width:2.5;color:rgba(0,0,0,.36);filter:drop-shadow(0 1.6px 0 rgba(255,255,255,.55)) drop-shadow(0 -1px 0 rgba(0,0,0,.2))}
.node.lock svg{color:rgba(0,0,0,.3)}
html.dark #tabbar .nbin{background:#10222a;border-top-color:#1d3a45;box-shadow:0 -6px 18px rgba(0,0,0,.4)}
html.dark .nb{color:#7d97a0}html.dark .nb.on{background:rgba(111,200,220,.16);color:#8fd3e3}
html.dark .adot{border-color:#10222a}
html.dark .tbi{color:#8fd3e3;background:rgba(111,200,220,.12)}html.dark .tbi.flame{color:#ffb454;background:rgba(255,150,0,.16)}
html.dark .cbtn .rb{stroke:#27424d}html.dark .cbtn.open{background:rgba(111,200,220,.14)}
html.dark .rsm{background:#2f93a8}
html.dark .cm{background:#10222a}html.dark .cmi{background:#1a323c}html.dark .cmbar{background:#1d3a45}html.dark .cmp{color:#9fb8c0}
html.dark .cmrow.sel{border-color:#8fd3e3;background:rgba(111,200,220,.10)}
html.dark .node svg{color:rgba(255,255,255,.5);filter:drop-shadow(0 1.6px 0 rgba(0,0,0,.45)) drop-shadow(0 -1px 0 rgba(255,255,255,.12))}
`;
