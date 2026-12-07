// Interface : écrans à onglets (Accueil · Apprendre · Quêtes · Badges) + profil (via l'avatar) + choix du personnage.
// Barre du haut : avatar = profil · bouton du cours (progression + menu qui descend) · cadeau = solde de récompenses · flamme = série et calendrier.
// Barre du bas, boutons du haut et menu du cours : js/chrome.js. Icônes : js/icons.js. Notifications et fenêtre des nouveautés : js/notify.js.
// Quiz, tracé et écran de fin : js/ui-quiz.js. Parcours, leçons, cours, apprendre, quêtes, tableaux, badges, profil, récompenses et sauvegarde : js/ui-screens.js.
// Types de questions : m (choix multiple) · t (saisie) · w (tracé au doigt, auto-évaluation)
// Parcours : chaque catégorie d'un cours = une « unité » ; une unité = [leçon à lire] + quiz + révision + coffre (config.json → path)
// Cours découpé en chapitres (ex. khmer) : chaque catégorie porte "ch" = son chapitre ; le bandeau vert du parcours indique le chapitre en cours,
// et l'onglet Apprendre permet de jouer directement n'importe quelle unité.
// Cours en un seul fichier (ex. khmer) : config.json → courseFiles, chargés par js/course-loader.js (cours + chapitres + leçons + questions).
// Tableau des lettres : deck "table" (data/tables/<fichier> ou chemin complet), alimenté par les questions du cours ; décor : deck "decor".
// Badges en plus : js/extra-badges.js · décors : js/decors.js.
// Personnages : js/avatars.js + data/avatars.json (images en grille dans assets/avatars/). Un personnage avec "need" se gagne :
//   { deck | subject, units } = terminer des unités · { perfect: N } = N quiz sans faute · { points: N } = atteindre N points.
import { app } from './config.js';
import * as store from './store.js';
import { DB, me, save, today } from './store.js';
import { progress } from './levels.js';
import * as audio from './audio.js';
import { AV as AVC, loadAvatars, avatarById, avatarImg, avatarLocked, defaultAvatarId, randomAvatarId, AVATARS_CSS } from './avatars.js';
import * as Q from './quests.js';
import * as M from './monthly.js';
import { EXTRA, checkExtra } from './extra-badges.js';
import { loadCourses } from './course-loader.js';
import { initChrome, updChrome, markTab } from './chrome.js';
import { ic, initSober } from './icons.js';
import { notify, showRelease } from './notify.js';
import { S, startQuiz, startWeak, practiceSkill, leaveQuiz, quitQuiz, choose, check, skip, next, traceClear, traceGuide, traceOk, traceKo } from './ui-quiz.js';
import {
  goPath, goTrain, showCourses, showSection, showThemes, pickCourse, leaveCourses, openNode,
  closeLesson, lessonNext, lessonPrev, buildQuestScreens, updBanner, showQuests, showStreak,
  showBadges, showProfile, showRewards, showDash, showTable, practiceItem, startWeakTable,
  questClaim, monthClaim, goalClaim, bonusClaim, monthBonusClaim, calMove, claim, addReward,
  exportFile, exportCopy, importText
} from './ui-screens.js';

export const $ = id => document.getElementById(id);
export const esc = s => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
export const kh = s => esc(s).replace(/[\u1780-\u17FF\u19E0-\u19FF]+/g, m => '<span class="khs">' + m + '</span>');
export const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');
export const lvl = p => store.level(p, app.cfg.scoring.pointsPerLevel);
export const ctx = { deck: null, from: 'path' };
let AE = null, NEWAV = '';
export const allBadges = () => app.badges.concat(EXTRA.map(b => ({ id: b.id, icon: b.icon, name: b.name, desc: b.desc })));

// Questions : lues directement dans app.questions (les cours chargés par course-loader.js y sont ajoutés)
export const deckQs = id => app.questions.filter(q => q.deck === id);
export const catQs = (id, cat) => app.questions.filter(q => q.deck === id && q.cat === cat);
export const deckOf = id => app.cfg.decks.find(d => d.id === id);
export const subjectQs = deckId => {
  const d = deckOf(deckId), ids = d && d.subject ? app.cfg.decks.filter(x => x.subject === d.subject).map(x => x.id) : [deckId];
  return app.questions.filter(q => ids.includes(q.deck));
};
export const levelOf = id => app.cfg.levels.find(l => l.id === id);
export const subjectOf = id => (app.cfg.subjects || []).find(s => s.id === id);
export const done = (p, qs) => qs.filter(q => ((p.st[q.id] || {}).ok || 0) >= 1).length;
export const decksOfLevel = id => app.cfg.decks.filter(d => d.level === id);
export const themeName = d => d.subject && d.theme ? d.theme : d.name;
export const progressTxt = (p, qs) => done(p, qs) + ' / ' + qs.length + ' questions réussies';
export const noTrace = qs => qs.filter(q => q.t !== 'w');

/* ---------- mode nuit ---------- */
const isDark = () => document.documentElement.classList.contains('dark');
function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  try { localStorage.setItem('anatole-theme', dark ? 'dark' : 'light'); } catch (e) { /* stockage indisponible : le réglage ne sera pas conservé */ }
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#0b1a20' : '#1f7a8c';
}
export function updThemeBtn() { const b = $('themeBtn'); if (b) b.textContent = isDark() ? '☀️ Mode jour' : '🌙 Mode nuit'; }
function toggleTheme() {
  const d = !isDark(); applyTheme(d);
  const p = me();
  if (p && d) { p.nightUsed = true; checkExtra(p); save(); checkAlerts(p); }
  updThemeBtn();
}

/* ---------- pas de zoom (pincement, double toucher) : l'appli est pensée pour tenir à l'écran ---------- */
function lockZoom() {
  const vp = document.querySelector('meta[name=viewport]');
  if (vp) vp.content = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover';
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));
  document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
}

/* ---------- personnage (images manga) ---------- */
const unlockAll = () => !!(app.cfg.avatarBuilder && app.cfg.avatarBuilder.unlockAll);
const avImg = (id, kind, emoji) => {
  const src = id ? avatarImg(id, kind === 'full' ? 'full' : 'head') : '';
  return src ? `<img class="avimg ${kind}" src="${src}" alt="">` : `<span class="avemoji">${esc(emoji || '🙂')}</span>`;
};
function avId(p) { if (!p.avatarId) { const id = defaultAvatarId(p.name); if (id) p.avatarId = id; } return p.avatarId || ''; }
export const avHtml = (p, kind) => avImg(avId(p), kind, p.avatar);
function specialOk(a, p) {
  const n = a.need; if (!n) return true;
  if (n.points) return p.points >= n.points;
  if (n.perfect) return (p.perfectQ || 0) >= n.perfect;
  const ids = n.subject ? app.cfg.decks.filter(d => d.subject === n.subject).map(d => d.id) : [n.deck];
  const us = ids.flatMap(id => buildUnits(p, id)); if (!us.length) return false;
  return n.units === 'all' ? us.every(u => u.complete) : us.length >= n.units && us.slice(0, n.units).every(u => u.complete);
}
function needInfo(a, p) {
  const n = a.need || {};
  if (n.points) return Math.min(p.points, n.points) + ' / ' + n.points + ' points';
  if (n.perfect) return Math.min(p.perfectQ || 0, n.perfect) + ' / ' + n.perfect + ' quiz sans faute';
  return '';
}
const avLocked = (a, level) => unlockAll() ? false : a.need ? !specialOk(a, me()) : avatarLocked(a, level, false);
function openAvatar(from) {
  const p = me();
  AE = { from, sel: avId(p), level: lvl(p), fresh: (p.avNew || []).slice() };
  p.avNew = []; save(); updTopbar();
  renderGallery(); show('v-avatar');
}
function renderGallery() {
  const p = me(), all = AVC.list || [], cur = avatarById(AE.sel), ready = all.filter(a => a.img).length;
  $('avPrev').innerHTML = cur ? `<img class="avimg full" src="${cur.img.full}" alt="">` : '<span class="avemoji">🙂</span>';
  $('avName').textContent = cur ? cur.name : '';
  $('avGrid').innerHTML = all.map(a => {
    if (!a.img) return `<div class="av-ch locked"><span class="th"><span class="avemoji">❓</span></span><small>${esc(a.name)}<br>image manquante</small></div>`;
    const lock = avLocked(a, AE.level), prog = lock && a.need ? needInfo(a, p) : '';
    return `<button class="av-ch${a.id === AE.sel ? ' sel' : ''}${lock ? ' locked' : ''}${AE.fresh.includes(a.id) ? ' fresh' : ''}" data-action="avPick" data-arg="${esc(a.id)}"><span class="th"><img class="avimg" src="${a.img.thumb}" alt=""></span><small>${esc(a.name)}${lock ? '<br>' + ic('lock', 13) + ' ' + (a.need ? esc(a.hint || 'À mériter') + (prog ? '<br>' + prog : '') : 'Niv. ' + (a.lvl || 1)) : ''}</small></button>`;
  }).join('');
  const sheets = AVC.cfg ? AVC.cfg.sheets.length : 0, miss = [...new Set(all.filter(a => !a.img).map(a => 'assets/avatars/sheet-' + (a.sheet + 1) + '.png'))];
  $('avInfo').textContent = !all.length ? 'Aucun personnage trouvé : vérifie data/avatars.json et le dossier assets/avatars/.' :
    miss.length ? ready + ' personnage(s) sur ' + all.length + ' affichés (' + sheets + ' planche(s) dans avatars.json). À vérifier : ' + miss.join(', ') + '.' : '';
}
function avPick(id) {
  const a = avatarById(id); if (!a || !AE) return;
  if (avLocked(a, AE.level)) return toast((a.need ? (a.hint || 'À mériter en progressant') : 'Ce personnage se débloque au niveau ' + (a.lvl || 1)) + ' !');
  AE.sel = id; renderGallery();
}
function avRandom() { if (!AE) return; const id = randomAvatarId(AE.level, unlockAll()); if (id) { AE.sel = id; renderGallery(); } }
let NEWFLOW = false;
function avDone() {
  const p = me(); if (AE && AE.sel) p.avatarId = AE.sel; save(); AE = null; audio.snd('ok'); toast('Personnage enregistré');
  NEWFLOW ? (NEWFLOW = false, goPath()) : showProfile();
}
function avCancel() { AE = null; NEWFLOW ? (NEWFLOW = false, goPath()) : showProfile(); }
function repaintAvatars() {
  const vis = id => !$(id).classList.contains('hidden');
  if (vis('v-profiles')) renderPlist();
  if (vis('v-new')) newRandom();
  if (!me()) return;
  if (TAB_VIEWS.some(vis)) updTopbar();
  if (vis('v-profile')) showProfile();
  if (vis('v-avatar') && AE) { if (!AE.sel) AE.sel = avId(me()); renderGallery(); }
}

/* ---------- réglages du parcours ---------- */
export const PC = () => ({ lessonSize: 10, passScore: 0.6, chestBonus: 30, reviewSize: 10, lessonPoints: 10, locked: true, ...(app.cfg.path || {}) });
export const curDeckId = () => {
  const p = me(); if (!p || !p.course) return app.cfg.decks[0].id;
  if (deckOf(p.course)) return p.course;
  return deckOf('khmer') ? 'khmer' : app.cfg.decks[0].id;
};
export const lessonDoc = (deckId, catId) => ((app.lessons || {})[deckId] || {})[catId] || null;
export function pathRec(p, deckId) {
  p.path = p.path || {};
  const r = p.path[deckId] || (p.path[deckId] = {});
  r.l = r.l || {}; r.c = r.c || {}; r.r = r.r || {};
  return r;
}
export function lessonsOf(deckId, catId) {
  const qs = catQs(deckId, catId), n = qs.length; if (!n) return [];
  const L = Math.max(1, Math.round(n / PC().lessonSize)), out = [];
  for (let i = 0; i < L; i++) out.push(qs.slice(Math.floor(i * n / L), Math.floor((i + 1) * n / L)));
  return out;
}
export const unitComplete = (p, deckId, catId) => { const r = pathRec(p, deckId); const ls = lessonsOf(deckId, catId); return ls.length > 0 && ls.every((_, i) => ((r.l[catId + ':' + i] || {}).stars || 0) > 0); };
export function buildUnits(p, deckId) {
  const d = deckOf(deckId); if (!d) return [];
  const rec = pathRec(p, deckId), cfg = PC(); let prevDone = true;
  const units = (d.categories || []).map(c => {
    let read = null;
    if (lessonDoc(deckId, c.id)) {
      const isDone = !!rec.r[c.id];
      read = { state: isDone ? 'done' : prevDone ? 'cur' : (cfg.locked ? 'lock' : 'open') };
      if (!isDone) prevDone = false;
    }
    const lessons = lessonsOf(deckId, c.id).map((qs, i) => {
      const key = c.id + ':' + i, stars = (rec.l[key] || {}).stars || 0, isDone = stars > 0;
      const state = isDone ? 'done' : prevDone ? 'cur' : (cfg.locked ? 'lock' : 'open');
      if (!isDone) prevDone = false;
      return { key, i, qs, stars, state };
    });
    const complete = lessons.length > 0 && lessons.every(l => l.state === 'done');
    return { cat: c, read, lessons, complete, review: complete ? 'ready' : 'lock', chest: complete ? (rec.c[c.id] ? 'opened' : 'ready') : 'lock' };
  });
  return units.filter(u => u.lessons.length);
}

/* ---------- notifications et points d'alerte ---------- */
const weekKey = t => { const d = new Date(t + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
export const affordable = p => (p.rewards || []).filter(r => p.points - p.spent >= r.cost);
export function checkAlerts(p) {
  p = p || me(); if (!p) return;
  const t = today(), n = p.ntf = p.ntf || { init: {}, q: {}, r: [], b: [], a: [], lv: 0 };
  n.init = n.init || {}; n.q = n.q || {}; n.r = n.r || []; n.b = n.b || []; n.a = n.a || [];
  const first = k => !n.init[k] && (n.init[k] = 1, true);
  let dirty = false;
  const silentQ = first('q'), wk = 'w' + weekKey(t), mk = 'm' + t.slice(0, 7);
  Object.keys(n.q).forEach(k => { if (!k.startsWith(wk) && !k.startsWith(mk)) { delete n.q[k]; dirty = true; } });
  Q.weeklyQuests(p, t).map(q => ({ q, k: wk + q.id })).concat(M.monthlyQuests(p, t).map(q => ({ q, k: mk + q.id }))).forEach(({ q, k }) => {
    if (q.done && !n.q[k]) { n.q[k] = 1; dirty = true; if (!silentQ && !q.claimed) notify({ kind: 'quest', icon: 'target', title: 'Quête accomplie', text: q.name + ' — à récupérer dans l\'onglet Quêtes' }); }
  });
  const silentR = first('r'), aff = affordable(p).map(r => r.id);
  const gone = n.r.length; n.r = n.r.filter(id => aff.includes(id)); if (n.r.length !== gone) dirty = true;
  affordable(p).forEach(r => { if (!n.r.includes(r.id)) { n.r.push(id); dirty = true; if (!silentR) notify({ kind: 'reward', icon: 'gift', title: 'Récompense accessible', text: r.name + ' · ' + r.cost + ' points' }); } });
  if (silentR && p.rwSeen === undefined) p.rwSeen = aff.slice();
  p.rwSeen = (p.rwSeen || []).filter(id => aff.includes(id));
  const silentB = first('b');
  allBadges().forEach(b => { if (p.badges.includes(b.id) && !n.b.includes(b.id)) { n.b.push(b.id); dirty = true; if (!silentB) notify({ kind: 'badge', icon: 'badges', title: 'Nouveau badge', text: b.name + ' — ' + b.desc }); } });
  if (p.bdgSeen === undefined) p.bdgSeen = p.badges.length;
  const L = lvl(p); if (!n.init.lv) { n.init.lv = 1; n.lv = L; dirty = true; } else if (L > n.lv) { n.lv = L; dirty = true; notify({ kind: 'info', icon: 'level', title: 'Niveau ' + L, text: 'Bravo, tu montes en niveau !' }); }
  const list = (AVC.list || []).filter(a => a.img);
  if (list.length) {
    const silentA = first('a'); p.avNew = p.avNew || [];
    list.forEach(a => { if (!avLocked(a, lvl(p)) && !n.a.includes(a.id)) { n.a.push(a.id); dirty = true; if (!silentA) { p.avNew.push(a.id); notify({ kind: 'avatar', icon: 'user', title: 'Nouveau personnage', text: a.name + ' est débloqué !', ms: 6000 }); audio.snd('badge'); } } });
  }
  if (dirty) save();
}
function alertState(p) {
  const t = today();
  const claimable = q => q.done && !q.claimed, wq = Q.weeklyQuests(p, t), mq = M.monthlyQuests(p, t);
  return {
    quests: wq.some(claimable) || mq.some(claimable) || (wq.every(q => q.claimed) && !Q.wk(p, t).bonus) || (mq.every(q => q.claimed) && !M.monthBonusDone(p, t)),
    badges: p.badges.length > (p.bdgSeen === undefined ? p.badges.length : p.bdgSeen),
    rewards: affordable(p).some(r => !(p.rwSeen || []).includes(r.id)),
    flame: Q.goalsState(p, t).some(g => g.reached && !g.claimed),
    avatar: (p.avNew || []).length > 0
  };
}
let RELEASE_DONE = false;
export function maybeRelease(force) {
  const r = app.cfg.release; if (!r || (RELEASE_DONE && !force)) return;
  let seen = ''; try { seen = localStorage.getItem('anatole-release') || ''; } catch (e) { /* stockage indisponible */ }
  if (!force && seen === r.version) return;
  RELEASE_DONE = true;
  showRelease({ ...r, version: r.version || app.cfg.version }, () => { try { localStorage.setItem('anatole-release', r.version); } catch (e) { /* ignoré */ } });
}

/* ---------- professeur : géré par js/prof.js (professeur flottant) ---------- */
export const say = () => {};
export const reactAnswer = () => {};

/* ---------- utilitaires d'écran ---------- */
const TAB_VIEWS = ['v-path', 'v-train', 'v-quests', 'v-streak', 'v-badges', 'v-rewards', 'v-profile'];
const FIT_VIEWS = ['v-quiz', 'v-lesson', 'v-end'];
const FIT_CLS = ['fit1', 'fit2', 'fit3'];
export function updTopbar() {
  const p = me(); if (!p) return;
  checkAlerts(p);
  $('tbAv').innerHTML = avHtml(p, 'head'); $('tbBal').textContent = p.points - p.spent; $('tbLvl').textContent = 'Niv. ' + lvl(p);
  $('tbBar').style.width = progress(p.points).pct + '%';
  $('tbStreak').textContent = Q.currentStreak(p, today());
  updChrome(alertState(p));
}
function fitView(id) {
  const el = $(id); if (!el || el.classList.contains('hidden')) return;
  FIT_CLS.forEach(c => el.classList.remove(c));
  document.body.classList.add('fit'); document.documentElement.classList.add('fit'); window.scrollTo(0, 0);
  const room = () => window.innerHeight - el.getBoundingClientRect().top - 8;
  if (el.offsetHeight <= room()) return;
  for (const c of FIT_CLS) { el.classList.add(c); if (el.offsetHeight <= room()) return; }
  document.body.classList.remove('fit'); document.documentElement.classList.remove('fit');
}
export function fitNow() { const v = FIT_VIEWS.find(i => $(i) && !$(i).classList.contains('hidden')); if (v) fitView(v); }
export function show(id) {
  document.querySelectorAll('.app>div[id^=v-]').forEach(e => { e.classList.add('hidden'); FIT_CLS.forEach(c => e.classList.remove(c)); });
  document.body.classList.remove('fit'); document.documentElement.classList.remove('fit');
  $(id).classList.remove('hidden');
  const tab = TAB_VIEWS.includes(id);
  $('topbar').classList.toggle('hidden', !tab); $('tabbar').classList.toggle('hidden', !tab);
  document.body.classList.toggle('with-tabs', tab);
  markTab(id);
  $('tbProf').classList.toggle('on', id === 'v-profile');
  if (tab) {
    updTopbar();
    const h = $('topbar').offsetHeight; if (h) document.documentElement.style.setProperty('--tb', h + 'px');
  }
  window.scrollTo(0, 0);
  if (FIT_VIEWS.includes(id)) requestAnimationFrame(() => fitView(id));
}
export function toast(msg) { notify({ kind: 'info', icon: 'info', text: msg }); }
function updSnd() { document.querySelectorAll('.snd').forEach(b => b.textContent = audio.isOn() ? '🔊' : '🔇'); }
export const card = (action, attrs, icon, title, sub, cls) =>
  `<button class="lvcard${cls ? ' ' + cls : ''}" data-action="${action}" ${attrs}><span class="ic">${icon}</span><span><b>${title}</b><small>${sub}</small></span></button>`;

/* ---------- profils ---------- */
function renderPlist() {
  $('nbq').textContent = app.questions.length;
  const l = $('plist');
  l.innerHTML = DB.profiles.length ? '' : '<p class="sub">Aucun profil pour l\'instant. Crée le premier !</p>';
  DB.profiles.forEach(p => {
    l.insertAdjacentHTML('beforeend',
      `<button class="prof" data-action="pickProfile" data-id="${esc(p.id)}"><span class="av">${avHtml(p, 'head')}</span><span>${esc(p.name)}<br><small>Niveau ${lvl(p)} · ${p.points} pts</small></span></button>`);
  });
}
export function goProfiles() {
  DB.current = null; save();
  renderPlist(); updSnd(); show('v-profiles');
}
function showNew() { $('newName').value = ''; newRandom(); show('v-new'); }
function newRandom() { NEWAV = randomAvatarId(1, false); $('newAv').innerHTML = avImg(NEWAV, 'full', '🙂'); }
function createProfile() {
  const n = $('newName').value.trim();
  if (!n) return toast('Écris un prénom');
  audio.unlock();
  const p = store.newProfile(n, '🙂', app.cfg.defaultRewards);
  p.avatarId = NEWAV || defaultAvatarId(n) || ''; save();
  audio.snd('ok'); NEWFLOW = true; openAvatar('new');
}

/* ---------- actions (data-action) ---------- */
const TAB_FN = { 'v-path': () => goPath(), 'v-train': () => goTrain(), 'v-quests': () => showQuests(), 'v-streak': () => showStreak(), 'v-badges': () => showBadges(), 'v-rewards': () => showRewards(), 'v-profile': () => showProfile() };
const actions = {
  toggleSound: () => { audio.toggle(); updSnd(); },
  goProfiles, goTrain, goPath, showBadges, showRewards, quitQuiz, leaveQuiz, createProfile, addReward, exportFile, exportCopy, startWeak, startWeakTable, leaveCourses, closeLesson, showNew, newRandom, avDone, avCancel, avRandom, toggleTheme,
  goTab: el => { audio.snd('click'); TAB_FN[el.dataset.arg](); },
  topCourses: () => { audio.snd('click'); showCourses($('v-train').classList.contains('hidden') ? 'path' : 'train'); },
  topQuests: () => { audio.snd('click'); showStreak(); },
  avEdit: () => { NEWFLOW = false; openAvatar('profile'); },
  avPick: el => { avPick(el.dataset.arg); audio.snd('click'); },
  badgeInfo: el => { const b = allBadges().find(x => x.id === el.dataset.arg); if (b) toast(b.name + ' — ' + b.desc); },
  pickProfile: el => { audio.unlock(); audio.snd('click'); DB.current = el.dataset.id; save(); goPath(); },
  showCourses: el => { audio.snd('click'); showCourses(el.dataset.arg); },
  openSection: el => { audio.snd('click'); showSection(el.dataset.arg); },
  openSubject: el => { audio.snd('click'); showThemes(el.dataset.arg); },
  pickCourse: el => { audio.snd('click'); pickCourse(el.dataset.arg); },
  openNode: el => openNode(el),
  showDash: el => { audio.snd('click'); showDash(el.dataset.arg); },
  showTable: el => { audio.snd('click'); showTable(el.dataset.arg); },
  practiceSkill: el => practiceSkill(el.dataset.deck, el.dataset.skill),
  practiceItem: el => practiceItem(+el.dataset.g, +el.dataset.i),
  startQuiz: el => startQuiz(el.dataset.deck, +el.dataset.n, el.dataset.cat || null),
  questClaim: el => questClaim(el.dataset.id),
  monthClaim: el => monthClaim(el.dataset.id),
  goalClaim: el => goalClaim(+el.dataset.d),
  bonusClaim: () => bonusClaim(),
  monthBonusClaim: () => monthBonusClaim(),
  calPrev: () => calMove(-1),
  calNext: () => calMove(1),
  choose: el => choose(el),
  traceClear,
  traceGuide,
  traceOk: () => traceOk(),
  traceKo: () => traceKo(),
  claim: el => claim(el.dataset.id),
  delReward: el => { const p = me(); p.rewards = p.rewards.filter(z => z.id !== el.dataset.id); save(); showRewards(); },
  pickFile: () => $('impFile').click(),
  toggleImpBox: () => $('impBox').classList.toggle('hidden'),
  importPasted: () => importText($('impText').value),
  showRelease: () => maybeRelease(true),
  resetProfile: () => { if (confirm('Remettre ce profil à zéro (points, badges, historique, parcours, quêtes) ?')) { const p = me(), av = p.avatarId; store.resetProfile(p); p.path = {}; p.course = null; p.wk = null; p.mo = null; p.days = []; p.goals = {}; p.questsDone = 0; p.weekPerfect = 0; p.nightUsed = false; p.perfectQ = 0; p.ntf = null; p.avNew = []; p.rwSeen = undefined; p.bdgSeen = undefined; if (av) p.avatarId = av; save(); goPath(); } },
  deleteProfile: () => { if (confirm('Supprimer définitivement ce profil ?')) { store.deleteProfile(DB.current); goProfiles(); } }
};

export async function init() {
  await loadCourses(app);
  lockZoom();
  buildQuestScreens();
  initChrome();
  const st = document.createElement('style');
  st.textContent = AVATARS_CSS;
  document.head.appendChild(st);
  applyTheme(isDark());
  initSober();
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (el && actions[el.dataset.action] && !(el.disabled)) actions[el.dataset.action](el);
  });
  window.addEventListener('scroll', updBanner, { passive: true });
  window.addEventListener('resize', fitNow);
  $('check').onclick = check; $('skip').onclick = skip; $('next').onclick = next;
  $('lsNext').onclick = lessonNext; $('lsPrev').onclick = lessonPrev;
  $('answer').addEventListener('keydown', e => { if (e.key === 'Enter') S.answered ? next() : check(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && S && S.answered && !$('v-quiz').classList.contains('hidden') && document.activeElement !== $('answer')) next();
  });
  $('impFile').addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => importText(r.result); r.readAsText(f); e.target.value = '';
  });
  $('foot').textContent = app.cfg.name + ' · v' + app.cfg.version; $('foot').dataset.action = 'showRelease';
  updSnd();
  loadAvatars().then(() => { repaintAvatars(); if (me()) { checkAlerts(me()); const v = TAB_VIEWS.find(i => !$(i).classList.contains('hidden')); if (v) updTopbar(); } });
  if (DB.current && me()) goPath(); else goProfiles();
}
