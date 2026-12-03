// Interface : écrans à onglets (Accueil · Apprendre · Quêtes · Badges) + profil (via l'avatar) + choix du personnage + leçons + quiz.
// Barre du haut : avatar = profil · bouton du cours (progression + menu qui descend) · cadeau = solde de récompenses · flamme = série et calendrier.
// Barre du bas, boutons du haut et menu du cours : js/chrome.js. Icônes : js/icons.js. Notifications et fenêtre des nouveautés : js/notify.js.
// Points d'alerte : quêtes à encaisser, nouveaux badges, récompense accessible, objectif de série à récupérer, nouveau personnage (l'avatar gigote).
// Types de questions : m (choix multiple) · t (saisie) · w (tracé au doigt, auto-évaluation)
// Parcours : chaque catégorie d'un cours = une « unité » ; une unité = [leçon à lire] + quiz + révision + coffre (config.json → path)
// Cours découpé en chapitres (ex. khmer) : chaque catégorie porte "ch" = son chapitre ; le bandeau vert du parcours indique le chapitre en cours,
// et l'onglet Apprendre permet de jouer directement n'importe quelle unité.
// Quêtes (onglet du bas) : quêtes de la semaine (js/quests.js) et du mois (js/monthly.js). Flamme du haut : série, objectifs de série et calendrier.
// Cours en un seul fichier (ex. khmer) : config.json → courseFiles, chargés par js/course-loader.js (cours + chapitres + leçons + questions).
// Tableau des lettres : deck "table" (data/tables/<fichier> ou chemin complet), alimenté par les questions du cours ; décor : deck "decor".
// Badges en plus : js/extra-badges.js · décors : js/decors.js.
// Personnages : js/avatars.js + data/avatars.json (images en grille dans assets/avatars/). Un personnage avec "need" se gagne :
//   { deck | subject, units } = terminer des unités · { perfect: N } = N quiz sans faute · { points: N } = atteindre N points.
import { app } from './config.js';
import * as store from './store.js';
import { DB, me, save, today, dayDiff } from './store.js';
import { progress } from './levels.js';
import { judge, pick, shuffle, gain } from './engine.js';
import { checkNew, distinct } from './badges.js';
import { MASTERY, skillsOf, skillStats, masteryLevel, groupLevels } from './mastery.js';
import * as audio from './audio.js';
import { AV as AVC, loadAvatars, avatarList, avatarById, avatarImg, avatarLocked, defaultAvatarId, randomAvatarId, AVATARS_CSS } from './avatars.js';
import { DECOR_SETS } from './decors.js';
import * as Q from './quests.js';
import * as M from './monthly.js';
import { EXTRA, checkExtra } from './extra-badges.js';
import { loadCourses } from './course-loader.js';
import { initChrome, updChrome, markTab } from './chrome.js';
import { ic, initSober } from './icons.js';
import { notify, showRelease } from './notify.js';

const $ = id => document.getElementById(id);
const esc = s => { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; };
const kh = s => esc(s).replace(/[\u1780-\u17FF\u19E0-\u19FF]+/g, m => '<span class="khs">' + m + '</span>');   // le khmer ne doit pas agrandir la ligne qui le contient
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<i>$1</i>');   // **gras** et *italique* dans les leçons
const lvl = p => store.level(p, app.cfg.scoring.pointsPerLevel);
const ctx = { deck: null, from: 'path' };
let S = null, LS = null, AE = null, NEWAV = '', TBL = null, QM = null;
const allBadges = () => app.badges.concat(EXTRA.map(b => ({ id: b.id, icon: b.icon, name: b.name, desc: b.desc })));   // badges du fichier + badges supplémentaires

// Questions : lues directement dans app.questions (les cours chargés par course-loader.js y sont ajoutés)
const deckQs = id => app.questions.filter(q => q.deck === id);
const catQs = (id, cat) => app.questions.filter(q => q.deck === id && q.cat === cat);
const deckOf = id => app.cfg.decks.find(d => d.id === id);
const subjectQs = deckId => {                          // toutes les questions de la matière du cours (ex. tous les thèmes d'histoire)
  const d = deckOf(deckId), ids = d && d.subject ? app.cfg.decks.filter(x => x.subject === d.subject).map(x => x.id) : [deckId];
  return app.questions.filter(q => ids.includes(q.deck));
};
const levelOf = id => app.cfg.levels.find(l => l.id === id);
const subjectOf = id => (app.cfg.subjects || []).find(s => s.id === id);
const done = (p, qs) => qs.filter(q => ((p.st[q.id] || {}).ok || 0) >= 1).length;
const decksOfLevel = id => app.cfg.decks.filter(d => d.level === id);
const themeName = d => d.subject && d.theme ? d.theme : d.name;      // nom court affiché pour un thème
const progressTxt = (p, qs) => done(p, qs) + ' / ' + qs.length + ' questions réussies';
const noTrace = qs => qs.filter(q => q.t !== 'w');   // le tracé n'est proposé que dans sa catégorie / ses quiz

/* ---------- mode nuit ---------- */
const isDark = () => document.documentElement.classList.contains('dark');
function applyTheme(dark) {
  document.documentElement.classList.toggle('dark', dark);
  try { localStorage.setItem('anatole-theme', dark ? 'dark' : 'light'); } catch (e) { /* stockage indisponible : le réglage ne sera pas conservé */ }
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#0b1a20' : '#1f7a8c';
}
function updThemeBtn() { const b = $('themeBtn'); if (b) b.textContent = isDark() ? '☀️ Mode jour' : '🌙 Mode nuit'; }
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
  ['gesturestart', 'gesturechange', 'gestureend'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));   // Safari iPhone ignore user-scalable : on bloque le geste
  document.addEventListener('touchmove', e => { if (e.touches && e.touches.length > 1) e.preventDefault(); }, { passive: false });
}

/* ---------- personnage (images manga) ---------- */
const unlockAll = () => !!(app.cfg.avatarBuilder && app.cfg.avatarBuilder.unlockAll);
const avImg = (id, kind, emoji) => {                 // image du personnage, ou petit emoji tant que les planches ne sont pas en ligne
  const src = id ? avatarImg(id, kind === 'full' ? 'full' : 'head') : '';
  return src ? `<img class="avimg ${kind}" src="${src}" alt="">` : `<span class="avemoji">${esc(emoji || '🙂')}</span>`;
};
function avId(p) { if (!p.avatarId) { const id = defaultAvatarId(p.name); if (id) p.avatarId = id; } return p.avatarId || ''; }
const avHtml = (p, kind) => avImg(avId(p), kind, p.avatar);
// Personnages « à mériter » ("need" dans data/avatars.json) :
//   { deck | subject, units } : terminer les `units` premières unités (ou "all") · { perfect: N } : N quiz sans faute · { points: N } : N points gagnés.
function specialOk(a, p) {
  const n = a.need; if (!n) return true;
  if (n.points) return p.points >= n.points;
  if (n.perfect) return (p.perfectQ || 0) >= n.perfect;
  const ids = n.subject ? app.cfg.decks.filter(d => d.subject === n.subject).map(d => d.id) : [n.deck];
  const us = ids.flatMap(id => buildUnits(p, id)); if (!us.length) return false;
  return n.units === 'all' ? us.every(u => u.complete) : us.length >= n.units && us.slice(0, n.units).every(u => u.complete);
}
function needInfo(a, p) {                            // progression affichée sous un personnage verrouillé
  const n = a.need || {};
  if (n.points) return Math.min(p.points, n.points) + ' / ' + n.points + ' points';
  if (n.perfect) return Math.min(p.perfectQ || 0, n.perfect) + ' / ' + n.perfect + ' quiz sans faute';
  return '';
}
const avLocked = (a, level) => unlockAll() ? false : a.need ? !specialOk(a, me()) : avatarLocked(a, level, false);
function openAvatar(from) {
  const p = me();
  AE = { from, sel: avId(p), level: lvl(p), fresh: (p.avNew || []).slice() };
  p.avNew = []; save(); updTopbar();                 // le tour d'horizon est fait : l'avatar arrête de gigoter
  renderGallery(); show('v-avatar');
}
function renderGallery() {
  const p = me(), all = AVC.list || [], cur = avatarById(AE.sel), ready = all.filter(a => a.img).length;
  $('avPrev').innerHTML = cur ? `<img class="avimg full" src="${cur.img.full}" alt="">` : '<span class="avemoji">🙂</span>';
  $('avName').textContent = cur ? cur.name : '';
  $('avGrid').innerHTML = all.map(a => {
    if (!a.img) return `<div class="av-ch locked"><span class="th"><span class="avemoji">❓</span></span><small>${esc(a.name)}<br>image manquante</small></div>`;   // personnage listé mais dont l'image n'a pas pu être lue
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
function repaintAvatars() {                          // appelé quand les images sont prêtes (elles chargent un peu après l'affichage)
  const vis = id => !$(id).classList.contains('hidden');
  if (vis('v-profiles')) renderPlist();
  if (vis('v-new')) newRandom();
  if (!me()) return;
  if (TAB_VIEWS.some(vis)) updTopbar();
  if (vis('v-profile')) showProfile();
  if (vis('v-avatar') && AE) { if (!AE.sel) AE.sel = avId(me()); renderGallery(); }
}

/* ---------- réglages du parcours ---------- */
const PC = () => ({ lessonSize: 10, passScore: 0.6, chestBonus: 30, reviewSize: 10, lessonPoints: 10, locked: true, ...(app.cfg.path || {}) });
const curDeckId = () => {
  const p = me(); if (!p || !p.course) return app.cfg.decks[0].id;
  if (deckOf(p.course)) return p.course;
  return deckOf('khmer') ? 'khmer' : app.cfg.decks[0].id;   // ancien réglage (cours supprimé ou renommé) : on retombe sur le khmer
};
const lessonDoc = (deckId, catId) => ((app.lessons || {})[deckId] || {})[catId] || null;
function pathRec(p, deckId) {
  p.path = p.path || {};
  const r = p.path[deckId] || (p.path[deckId] = {});
  r.l = r.l || {}; r.c = r.c || {}; r.r = r.r || {};   // l : quiz validés { 'cat:i': {stars,best} } · c : coffres ouverts · r : leçons lues
  return r;
}
// Les questions d'une catégorie sont réparties en quiz de taille à peu près égale (ordre des fichiers de données).
function lessonsOf(deckId, catId) {
  const qs = catQs(deckId, catId), n = qs.length; if (!n) return [];
  const L = Math.max(1, Math.round(n / PC().lessonSize)), out = [];
  for (let i = 0; i < L; i++) out.push(qs.slice(Math.floor(i * n / L), Math.floor((i + 1) * n / L)));
  return out;
}
const unitComplete = (p, deckId, catId) => { const r = pathRec(p, deckId); const ls = lessonsOf(deckId, catId); return ls.length > 0 && ls.every((_, i) => ((r.l[catId + ':' + i] || {}).stars || 0) > 0); };
function buildUnits(p, deckId) {
  const d = deckOf(deckId); if (!d) return [];
  const rec = pathRec(p, deckId), cfg = PC(); let prevDone = true;
  const units = (d.categories || []).map(c => {
    let read = null;
    if (lessonDoc(deckId, c.id)) {                 // la leçon à lire vient avant les quiz de l'unité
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
// Chaque famille d'événements est mémorisée dans le profil (p.ntf) pour n'être annoncée qu'une fois. À la toute première vérification d'un
// profil existant, l'état actuel est simplement enregistré sans notification (pour ne pas annoncer d'un coup tout ce qui était déjà acquis).
const weekKey = t => { const d = new Date(t + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const affordable = p => (p.rewards || []).filter(r => p.points - p.spent >= r.cost);
function checkAlerts(p) {
  p = p || me(); if (!p) return;
  const t = today(), n = p.ntf = p.ntf || { init: {}, q: {}, r: [], b: [], a: [], lv: 0 };
  n.init = n.init || {}; n.q = n.q || {}; n.r = n.r || []; n.b = n.b || []; n.a = n.a || [];
  const first = k => !n.init[k] && (n.init[k] = 1, true);
  let dirty = false;
  // quêtes accomplies (semaine et mois)
  const silentQ = first('q'), wk = 'w' + weekKey(t), mk = 'm' + t.slice(0, 7);
  Object.keys(n.q).forEach(k => { if (!k.startsWith(wk) && !k.startsWith(mk)) { delete n.q[k]; dirty = true; } });
  Q.weeklyQuests(p, t).map(q => ({ q, k: wk + q.id })).concat(M.monthlyQuests(p, t).map(q => ({ q, k: mk + q.id }))).forEach(({ q, k }) => {
    if (q.done && !n.q[k]) { n.q[k] = 1; dirty = true; if (!silentQ && !q.claimed) notify({ kind: 'quest', icon: 'target', title: 'Quête accomplie', text: q.name + ' — à récupérer dans l\'onglet Quêtes' }); }
  });
  // récompenses accessibles
  const silentR = first('r'), aff = affordable(p).map(r => r.id);
  const gone = n.r.length; n.r = n.r.filter(id => aff.includes(id)); if (n.r.length !== gone) dirty = true;
  affordable(p).forEach(r => { if (!n.r.includes(r.id)) { n.r.push(r.id); dirty = true; if (!silentR) notify({ kind: 'reward', icon: 'gift', title: 'Récompense accessible', text: r.name + ' · ' + r.cost + ' points' }); } });
  if (silentR && p.rwSeen === undefined) p.rwSeen = aff.slice();
  p.rwSeen = (p.rwSeen || []).filter(id => aff.includes(id));
  // badges
  const silentB = first('b');
  allBadges().forEach(b => { if (p.badges.includes(b.id) && !n.b.includes(b.id)) { n.b.push(b.id); dirty = true; if (!silentB) notify({ kind: 'badge', icon: 'badges', title: 'Nouveau badge', text: b.name + ' — ' + b.desc }); } });
  if (p.bdgSeen === undefined) p.bdgSeen = p.badges.length;
  // niveau
  const L = lvl(p); if (!n.init.lv) { n.init.lv = 1; n.lv = L; dirty = true; } else if (L > n.lv) { n.lv = L; dirty = true; notify({ kind: 'info', icon: 'level', title: 'Niveau ' + L, text: 'Bravo, tu montes en niveau !' }); }
  // personnages (seulement quand la liste des images est prête)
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
function maybeRelease(force) {                       // fenêtre des nouveautés : une fois par version
  const r = app.cfg.release; if (!r || (RELEASE_DONE && !force)) return;
  let seen = ''; try { seen = localStorage.getItem('anatole-release') || ''; } catch (e) { /* stockage indisponible */ }
  if (!force && seen === r.version) return;
  RELEASE_DONE = true;
  showRelease({ ...r, version: r.version || app.cfg.version }, () => { try { localStorage.setItem('anatole-release', r.version); } catch (e) { /* ignoré */ } });
}

/* ---------- avatar « professeur » : sans cadre, avec une bulle de BD ---------- */
const AVATAR_DEFAULT = {
  enabled: true, sheet: 'assets/prof-sheet.png', cols: 3, rows: 2, zoom: 1.08, height: 60, shiftY: 0,
  states: { think: [0, 0], good: [1, 0], great: [2, 0], bad: [0, 1], sad: [1, 1], wow: [2, 1] }
};
const SAY = {
  think: ['Hmm… réfléchis bien.', 'Voyons voir… 🤨', 'Je te regarde…', 'Attention au piège !'],
  good: ['Bravo !', 'Bien joué !', 'Exact !', 'Parfait !'],
  great: ['Fantastique !', 'Quelle série ! 🔥', 'Tu es en feu !'],
  bad: ['Oups !', 'Pas tout à fait…', 'Aïe ! Lis la correction.'],
  sad: ['Presque…', 'On y retourne !', 'Pas grave, on réessaie.'],
  wow: ['Oh !', 'Incroyable !', 'Un nouveau badge !']
};
const BUBBLE = { think: 'think', great: 'shout', wow: 'shout' };   // bulle de pensée (nuage) · bulle qui crie · sinon bulle de parole
let AV = { ok: false, refs: {}, last: {}, cfg: AVATAR_DEFAULT };
function mkAvatarBox(id, parent, opt) {              // opt.before : élément devant lequel insérer
  if (!parent) return;
  opt = opt || {};
  const box = document.createElement('div'); box.id = id; box.className = 'prof-box profframe hidden';
  const img = document.createElement('div'); img.className = 'prof-img';
  const msg = document.createElement('div'); msg.className = 'prof-msg bd say';
  box.appendChild(img); box.appendChild(msg);
  parent.insertBefore(box, opt.before || parent.firstChild);
  AV.refs[id] = { box, img, msg };
}
function paintAvatar(id) {
  const r = AV.refs[id], l = AV.last[id]; if (!r || !l || !AV.ok) return;
  const a = AV.cfg, [c, row] = a.states[l.state] || a.states.think;
  const cw = AV.nw / a.cols, ch = AV.nh / a.rows, H = a.height, sc = H * a.zoom / ch, W = Math.round(cw * H / ch);
  r.box.classList.remove('hidden'); r.box.style.display = 'flex';   // affichage forcé : aucune autre règle de style ne peut le masquer
  Object.assign(r.img.style, {
    width: W + 'px', height: H + 'px', backgroundImage: 'url("' + a.sheet + '")',
    backgroundSize: (AV.nw * sc) + 'px ' + (AV.nh * sc) + 'px',
    backgroundPosition: (W / 2 - (c + .5) * cw * sc) + 'px ' + (H / 2 - (row + .5) * ch * sc + (a.shiftY || 0)) + 'px'
  });
  r.img.classList.remove('pop'); void r.img.offsetWidth; r.img.classList.add('pop');
  r.msg.className = 'prof-msg bd ' + (BUBBLE[l.state] || 'say');
  r.msg.textContent = l.msg || '';
}
function say(id, state, msg) {
  const pool = SAY[state] || [];
  AV.last[id] = { state, msg: msg != null ? msg : pool[Math.floor(Math.random() * pool.length)] };
  paintAvatar(id);
}
function avatarInit() {
  AV = { ok: false, refs: {}, last: {}, cfg: { ...AVATAR_DEFAULT, ...(app.cfg.avatar || {}) } };
  AV.cfg.states = { ...AVATAR_DEFAULT.states, ...((app.cfg.avatar || {}).states || {}) };
  mkAvatarBox('profQuiz', $('v-quiz'), { before: document.querySelector('#v-quiz .card') });   // au-dessus de la question
  mkAvatarBox('profEnd', document.querySelector('#v-end .card'));
  mkAvatarBox('profHome', document.querySelector('#v-path .profslot'));
  mkAvatarBox('profLesson', document.querySelector('#v-lesson .card'));
  if (AV.cfg.enabled === false || typeof Image === 'undefined') return;
  const im = new Image();   // tant que l'image n'est pas chargée (ou absente), l'avatar reste caché
  im.onload = () => { AV.nw = im.naturalWidth; AV.nh = im.naturalHeight; AV.ok = true; Object.keys(AV.refs).forEach(paintAvatar); fitNow(); };
  im.onerror = () => { AV.ok = false; };
  im.src = AV.cfg.sheet;
}
const reactAnswer = (good, combo) => say('profQuiz', good ? (combo >= 3 ? 'great' : 'good') : 'bad');

/* ---------- utilitaires d'écran ---------- */
const TAB_VIEWS = ['v-path', 'v-train', 'v-quests', 'v-streak', 'v-badges', 'v-rewards', 'v-profile'];   // écrans avec barre du haut et barre d'onglets
const FIT_VIEWS = ['v-quiz', 'v-lesson', 'v-end'];                                // écrans qui doivent tenir sur une seule page (iPhone)
const FIT_CLS = ['fit1', 'fit2', 'fit3'];                                         // niveaux de compactage (marges, images, lignes d'aide) : la taille des textes ne change jamais
function updTopbar() {
  const p = me(); if (!p) return;
  checkAlerts(p);
  $('tbAv').innerHTML = avHtml(p, 'head'); $('tbBal').textContent = p.points - p.spent; $('tbLvl').textContent = 'Niv. ' + lvl(p);
  $('tbBar').style.width = progress(p.points).pct + '%';
  $('tbStreak').textContent = Q.currentStreak(p, today());
  updChrome(alertState(p));                          // bouton du cours, points d'alerte, avatar qui gigote
}
// Tient sur une page sans réduire les textes : on resserre d'abord les marges, puis on masque les lignes secondaires ; si ce n'est
// vraiment pas assez, on laisse défiler. Tant que tout tient, le défilement est bloqué (plus de « glissement » dans le vide).
function fitView(id) {
  const el = $(id); if (!el || el.classList.contains('hidden')) return;
  FIT_CLS.forEach(c => el.classList.remove(c));
  document.body.classList.add('fit'); document.documentElement.classList.add('fit'); window.scrollTo(0, 0);
  const room = () => window.innerHeight - el.getBoundingClientRect().top - 8;
  if (el.offsetHeight <= room()) return;
  for (const c of FIT_CLS) { el.classList.add(c); if (el.offsetHeight <= room()) return; }
  document.body.classList.remove('fit'); document.documentElement.classList.remove('fit');
}
function fitNow() { const v = FIT_VIEWS.find(i => $(i) && !$(i).classList.contains('hidden')); if (v) fitView(v); }
function show(id) {
  document.querySelectorAll('.app>div[id^=v-]').forEach(e => { e.classList.add('hidden'); FIT_CLS.forEach(c => e.classList.remove(c)); });
  document.body.classList.remove('fit'); document.documentElement.classList.remove('fit');
  $(id).classList.remove('hidden');
  const tab = TAB_VIEWS.includes(id);
  $('topbar').classList.toggle('hidden', !tab); $('tabbar').classList.toggle('hidden', !tab);
  document.body.classList.toggle('with-tabs', tab);
  markTab(id);                                        // icône active des barres (ferme aussi le menu du cours)
  $('tbProf').classList.toggle('on', id === 'v-profile');
  if (tab) {
    updTopbar();
    const h = $('topbar').offsetHeight; if (h) document.documentElement.style.setProperty('--tb', h + 'px');   // la bannière se cale sous la barre fixe
  }
  window.scrollTo(0, 0);
  if (FIT_VIEWS.includes(id)) requestAnimationFrame(() => fitView(id));
}
function toast(msg) { notify({ kind: 'info', icon: 'info', text: msg }); }
export { toast };
function updSnd() { document.querySelectorAll('.snd').forEach(b => b.textContent = audio.isOn() ? '🔊' : '🔇'); }
const card = (action, attrs, icon, title, sub, cls) =>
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
function goProfiles() {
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

/* ---------- onglet PARCOURS ---------- */
const XS = [0, 46, 70, 46, 0, -46, -70, -46];     // décalage horizontal des boutons (effet de chemin sinueux)
function nodeHtml(kind, state, k, attrs, icon, label, stars, bubbleTxt) {
  const bubble = state === 'cur' ? `<div class="bubble">${bubbleTxt || 'COMMENCER'}</div>` : '';
  const st = stars != null ? `<div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>` : '';
  return `<div class="node-row${state === 'cur' ? ' curRow' : ''}"><div class="node-wrap" style="transform:translateX(${XS[k % XS.length]}px)">${bubble}` +
    `<button class="node ${kind === 'read' ? 'read ' : ''}${state}" data-action="openNode" data-kind="${kind}" data-state="${state}" ${attrs} aria-label="${esc(label)}">${ic(icon, 30)}</button>` +   // icône gravée dans le rond (voir chrome.js)
    `<div class="ncap">${esc(label)}</div>${st}</div></div>`;
}
function setBanner(unit, name) { $('banUnit').textContent = unit; $('banName').innerHTML = kh(name); }
function renderPath() {
  const p = me(), deckId = curDeckId(), d = deckOf(deckId), units = buildUnits(p, deckId), title = d.subject ? d.name + ' · ' + themeName(d) : d.name;
  const chs = d.chapters || [];
  let k = 0, html = '', firstLabel = '';
  units.forEach((u, n) => {
    const ci = chs.findIndex(c => c.id === u.cat.ch), ch = ci >= 0 ? chs[ci] : null;
    const label = ch ? 'CHAPITRE ' + (ci + 1) + ' · ' + ch.name : 'UNITÉ ' + (n + 1) + ' · ' + title;   // le chapitre s'affiche dans le bandeau vert du haut
    if (!n) firstLabel = label;
    html += `<div class="unit-sep" data-unit="${esc(label)}" data-name="${esc(u.cat.name)}"><span>${u.cat.icon} ${kh(u.cat.name)}</span></div>`;
    if (u.read) html += nodeHtml('read', u.read.state, k++, `data-cat="${u.cat.id}"`, u.read.state === 'done' ? 'check' : u.read.state === 'lock' ? 'lock' : 'book', 'Leçon', null, 'LEÇON');
    u.lessons.forEach(l => {
      const icon = l.state === 'done' ? 'check' : l.state === 'lock' ? 'lock' : 'star';
      html += nodeHtml('lesson', l.state, k++, `data-cat="${u.cat.id}" data-i="${l.i}"`, icon, u.lessons.length > 1 ? 'Quiz ' + (l.i + 1) : 'Quiz', l.state === 'done' ? l.stars : null);
    });
    html += nodeHtml('review', u.review, k++, `data-cat="${u.cat.id}"`, u.review === 'lock' ? 'lock' : 'repeat', 'Révision');
    html += nodeHtml('chest', u.chest, k++, `data-cat="${u.cat.id}"`, u.chest === 'lock' ? 'lock' : u.chest === 'opened' ? 'check' : 'gift', 'Coffre');
  });
  $('pathBox').innerHTML = html || '<p class="sub">Pas encore de leçon dans ce cours.</p>';
  const first = units[0];
  setBanner(firstLabel || ('UNITÉ 1 · ' + title), first ? first.cat.name : d.name);
}
// Décor discret du parcours : motifs ondulés répartis le long du chemin, propres à chaque cours ("decor" dans config.json :
// khmer, egypte, maths, anglais). Les motifs se succèdent sans répétition avant d'avoir tous été utilisés ; au 2e tour l'ordre change.
function addDecor() {
  const box = $('pathBox'); if (!box) return;
  box.querySelectorAll('.decor').forEach(e => e.remove());
  const d = deckOf(curDeckId()), set = d && DECOR_SETS[d.decor]; if (!set || !set.length) return;
  const H = box.scrollHeight, step = 300, N = set.length; let i = 0;
  for (let y = 60; y < H - 70; y += step, i++) {
    const el = document.createElement('div'); el.className = 'decor ' + (i % 2 ? 'r' : 'l');
    el.style.top = y + 'px'; el.innerHTML = set[(i + Math.floor(i / N) * 5) % N]; box.appendChild(el);
  }
}
function updBanner() {
  const v = $('v-path'); if (!v || v.classList.contains('hidden')) return;
  const seps = Array.from(document.querySelectorAll('.unit-sep')); if (!seps.length) return;
  let a = seps[0];
  seps.forEach(s => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.5) a = s; });
  setBanner(a.dataset.unit, a.dataset.name);
}
function goPath() {
  const p = me(); if (!p) return goProfiles();
  ctx.deck = curDeckId(); ctx.from = 'path';
  renderPath(); show('v-path'); addDecor();
  const fresh = p.totalCorrect === 0 && !Object.keys(p.path || {}).length;
  if (fresh) say('profHome', 'good', 'Bienvenue ! Commence par la première leçon.');
  else if (p.lastDay === today()) say('profHome', 'good', 'Beau travail aujourd\'hui, ' + p.name + ' !');
  else say('profHome', 'think', 'Prêt pour une leçon, ' + p.name + ' ?');
  setTimeout(() => { const cur = document.querySelector('.node.cur'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' }); updBanner(); }, 60);
  maybeRelease();
}
function openNode(el) {
  const kind = el.dataset.kind, state = el.dataset.state, cat = el.dataset.cat, deckId = curDeckId();
  if (state === 'lock') return toast(kind === 'read' || kind === 'lesson' ? 'Termine d\'abord l\'étape précédente' : 'Termine tous les quiz de l\'unité');
  audio.unlock();
  if (kind === 'read') {
    openLesson(deckId, cat);
  } else if (kind === 'lesson') {
    const i = +el.dataset.i, qs = lessonsOf(deckId, cat)[i]; if (!qs) return;
    startPool(deckId, qs, qs.length, cat, { origin: 'path', lesson: { cat, i } });
  } else if (kind === 'review') {
    startPool(deckId, catQs(deckId, cat), PC().reviewSize, cat, { origin: 'path' });
  } else if (kind === 'chest') {
    if (state === 'opened') return toast('Coffre déjà ouvert');
    const p = me(), rec = pathRec(p, deckId), b = PC().chestBonus;
    rec.c[cat] = 1; p.points += b; Q.track(p, today(), { type: 'chest' }); M.track(p, today(), { type: 'chest' }); checkExtra(p); save(); audio.snd('badge');
    notify({ kind: 'reward', icon: 'gift', title: 'Coffre ouvert', text: '+' + b + ' points' }); renderPath(); addDecor(); updTopbar();
  }
}

/* ---------- leçon (lecture) ---------- */
function openLesson(deckId, cat) {
  const doc = lessonDoc(deckId, cat); if (!doc || !doc.slides.length) return;
  LS = { deck: deckId, cat, doc, i: 0 };
  show('v-lesson'); renderSlide();
}
function renderSlide() {
  const { doc, i } = LS, s = doc.slides[i], n = doc.slides.length, last = i === n - 1;
  $('lsFill').style.width = ((i + 1) / n * 100) + '%'; $('lsCount').textContent = (i + 1) + ' / ' + n;
  $('lsIcon').textContent = s.icon || '📖'; $('lsUnit').innerHTML = 'Leçon · ' + kh(doc.title); $('lsH').textContent = s.h;
  $('lsBody').innerHTML = (s.p || []).map(t => '<li>' + md(t) + '</li>').join('');
  const k = $('lsKey'); if (s.key) { k.innerHTML = ic('sparkle', 16) + ' ' + md(s.key); k.classList.remove('hidden'); } else k.classList.add('hidden');
  $('lsPrev').style.visibility = i ? 'visible' : 'hidden';
  $('lsNext').innerHTML = last ? ic('check', 18) + ' J\'ai compris' : 'Suivant ' + ic('next', 18);
  say('profLesson', last ? 'good' : 'think', last ? 'Tu as tout lu ! Place au quiz ?' : (i === 0 ? 'Lis bien, un quiz t\'attend ensuite.' : 'Retiens bien ça !'));
  window.scrollTo(0, 0); fitNow();
}
function lessonNext() {
  if (LS.i < LS.doc.slides.length - 1) { LS.i++; return renderSlide(); }
  const p = me(), rec = pathRec(p, LS.deck), first = !rec.r[LS.cat];
  rec.r[LS.cat] = 1; Q.track(p, today(), { type: 'lesson' }); M.track(p, today(), { type: 'lesson' }); checkExtra(p);
  if (first) { const b = PC().lessonPoints; p.points += b; audio.snd('badge'); toast('Leçon terminée : +' + b + ' points'); } else audio.snd('ok');
  save(); LS = null; goPath();
}
function lessonPrev() { if (LS && LS.i > 0) { LS.i--; renderSlide(); } }
function closeLesson() { LS = null; goPath(); }

/* ---------- choix du cours : section → cours (le menu du haut, dans chrome.js, est le chemin le plus court) ---------- */
// Un cours s'affiche directement ; une matière qui n'a qu'un seul thème aussi. Une section qui ne contient qu'un cours l'ouvre sans écran intermédiaire.
const sectionOfLevel = lid => app.cfg.sections.find(s => s.levels.includes(lid));
const curSectionId = () => { const d = deckOf(curDeckId()), s = d && sectionOfLevel(d.level); return s ? s.id : ''; };
function sectionEntries(sec) {                       // éléments à proposer dans une section : { type: 'deck' | 'subject', id }
  const out = [];
  sec.levels.forEach(lid => {
    (app.cfg.subjects || []).filter(sj => sj.level === lid).forEach(sj => {
      const ds = app.cfg.decks.filter(d => d.subject === sj.id);
      if (ds.length === 1) out.push({ type: 'deck', id: ds[0].id }); else if (ds.length) out.push({ type: 'subject', id: sj.id });
    });
    decksOfLevel(lid).filter(d => !d.subject).forEach(d => out.push({ type: 'deck', id: d.id }));
  });
  return out;
}
function showCourses(from) {                         // 1er niveau : 6e · CM1 · Pour tous
  ctx.from = from || 'path';
  const p = me(), cur = curSectionId();
  $('coTitle').textContent = 'Choisis ton niveau';
  $('coBack').dataset.action = 'leaveCourses'; delete $('coBack').dataset.arg;
  $('coList').innerHTML = app.cfg.sections.map(s => {
    const qs = app.cfg.decks.filter(d => s.levels.includes(d.level)).flatMap(d => deckQs(d.id));
    return card('openSection', `data-arg="${s.id}"`, s.icon, esc(s.name), esc(s.sub || '') + '<br>' + progressTxt(p, qs), s.id === cur ? 'sel' : '');
  }).join('');
  show('v-courses');
}
function showSection(secId) {                        // 2e niveau : les cours de la section
  const p = me(), sec = app.cfg.sections.find(s => s.id === secId), cur = curDeckId();
  if (!sec) return showCourses(ctx.from);
  const entries = sectionEntries(sec);
  if (entries.length === 1 && entries[0].type === 'deck') return pickCourse(entries[0].id);   // un seul cours : on l'ouvre directement
  $('coTitle').textContent = sec.icon + ' ' + sec.name;
  $('coBack').dataset.action = 'showCourses'; $('coBack').dataset.arg = ctx.from;
  $('coList').innerHTML = entries.map(e => {
    if (e.type === 'subject') {
      const sj = subjectOf(e.id), ds = app.cfg.decks.filter(d => d.subject === sj.id), qs = ds.flatMap(d => deckQs(d.id));
      return card('openSubject', `data-arg="${sj.id}"`, sj.icon, esc(sj.name), ds.length + ' thèmes au choix<br>' + progressTxt(p, qs), ds.some(d => d.id === cur) ? 'sel' : '');
    }
    const d = deckOf(e.id);
    return card('pickCourse', `data-arg="${d.id}"`, d.icon, esc(d.name), esc(d.desc || '') + '<br>' + progressTxt(p, deckQs(d.id)), d.id === cur ? 'sel' : '');
  }).join('') || '<p class="sub">Aucun cours pour l\'instant.</p>';
  show('v-courses');
}
function showThemes(subjectId) {                     // 3e niveau (matières à plusieurs thèmes seulement)
  const p = me(), sj = subjectOf(subjectId), cur = curDeckId();
  if (!sj) return showCourses(ctx.from);
  const sec = sectionOfLevel(sj.level);
  $('coTitle').textContent = sj.icon + ' ' + sj.name + ' : choisis un thème';
  $('coBack').dataset.action = 'openSection'; $('coBack').dataset.arg = sec ? sec.id : '';
  $('coList').innerHTML = app.cfg.decks.filter(d => d.subject === subjectId).map(d => {
    const us = buildUnits(p, d.id), fin = us.filter(u => u.complete).length;
    return card('pickCourse', `data-arg="${d.id}"`, d.icon, esc(themeName(d)), esc(d.desc || '') + '<br>' + (us.length ? fin + ' / ' + us.length + ' unités terminées · ' : '') + progressTxt(p, deckQs(d.id)), d.id === cur ? 'sel' : '');
  }).join('') || '<p class="sub">Aucun thème pour l\'instant.</p>';
  show('v-courses');
}
function pickCourse(id) { const p = me(); p.course = id; save(); ctx.deck = id; ctx.from === 'train' ? goTrain() : goPath(); }
const leaveCourses = () => ctx.from === 'train' ? goTrain() : goPath();

/* ---------- onglet APPRENDRE ---------- */
function goTrain() {
  const p = me(), id = curDeckId(), d = deckOf(id); ctx.deck = id; ctx.from = 'train';
  const qs = deckQs(id), dn = done(p, qs), chs = d.chapters || [];
  $('trCourse').textContent = d.icon + ' ' + themeName(d) + ' ▾'; $('trCourse').dataset.action = 'toggleCourseMenu';   // même menu qui descend que celui du haut
  $('trBar').style.width = (qs.length ? Math.round(dn / qs.length * 100) : 0) + '%';
  $('trProg').textContent = progressTxt(p, qs);
  $('trDash').innerHTML = (d.dashboard ? `<button class="p full" data-action="showDash" data-arg="${d.id}">Tableau de bord</button>` : '') +
    (d.table ? `<button class="p full" data-action="showTable" data-arg="${d.id}">Tableau des lettres</button>` : '');
  $('trSessions').innerHTML = app.cfg.sessions.map(s =>
    `<button class="${s.primary ? 'p' : 's'} full" data-action="startQuiz" data-deck="${d.id}" data-n="${s.n}">${s.primary ? ic('play', 16) + ' ' : ''}${esc(s.label.replace(/^▶\s*/, ''))}</button>`).join('');
  let html = '', last = null;
  (d.categories || []).forEach(c => {
    if (chs.length && c.ch !== last) {              // titre de chapitre : on retrouve tous les thèmes d'un coup d'œil
      const ch = chs.find(x => x.id === c.ch);
      if (ch) { const cq = d.categories.filter(x => x.ch === c.ch).flatMap(x => catQs(id, x.id)); html += `<h2 class="chhead">${ch.icon} ${kh(ch.name)} <small>${done(p, cq)} / ${cq.length}</small></h2>`; }
      last = c.ch;
    }
    const cq = catQs(id, c.id), cd = done(p, cq);
    html += `<div class="catcard"><b>${c.icon} ${kh(c.name)}</b><div class="prog"><div style="width:${cq.length ? Math.round(cd / cq.length * 100) : 0}%"></div></div><small class="sub flat">${cd} / ${cq.length} questions réussies</small>` +
      `<div class="row"><button class="p" data-action="startQuiz" data-deck="${d.id}" data-cat="${c.id}" data-n="${app.cfg.categorySize}">${ic('play', 16)} Jouer</button></div></div>`;
  });
  $('trCats').innerHTML = html || '<p class="sub">Pas de catégories pour ce cours.</p>';
  show('v-train');
}

/* ---------- quêtes (onglet du bas) et série / calendrier (flamme du haut) ---------- */
function reward(txt, before, again) {                // après un encaissement : sauvegarde, notification, puis on rafraîchit l'écran
  const p = me(); checkExtra(p); save();
  notify({ kind: 'reward', icon: 'gift', title: 'Récompense récupérée', text: txt });
  if (lvl(p) > before) audio.snd('badge');
  again(); updTopbar();
}
// Les deux écrans sont construits ici : « Quêtes » (semaine + mois) et « Série » (série de jours, objectifs, calendrier).
function buildQuestScreens() {
  const vq = $('v-quests'); if (!vq || $('v-streak')) return;
  vq.innerHTML = '<div class="card"><h1>Quêtes</h1><h2>De la semaine</h2><p class="sub small" id="qsInfo"></p><div id="qsList"></div><div id="qsBonus"></div></div>' +
    '<div class="card"><h2>Du mois</h2><p class="sub small" id="qsMInfo"></p><div id="qsMList"></div><div id="qsMBonus"></div></div>';
  const vs = document.createElement('div'); vs.id = 'v-streak'; vs.className = 'hidden'; vq.after(vs);
  vs.innerHTML = '<div class="card" id="qsStreak"></div>' +
    '<div class="card"><div class="calhead"><button class="backbtn" data-action="calPrev" aria-label="Mois précédent">‹</button><h2 id="calTitle"></h2><button class="backbtn" data-action="calNext" aria-label="Mois suivant">›</button></div><div class="calgrid" id="calGrid"></div><p class="sub small" id="calNote"></p></div>';
}
function showQuests() { renderQuests(); show('v-quests'); }
const ptsBtn = (n, action, attrs) => `<button class="p" data-action="${action}" ${attrs}>+${n} ${ic('star', 14)}</button>`;
function questRow(q, action) {
  return `<div class="qrow${q.claimed ? ' got' : ''}"><span class="qi">${q.icon}</span><div class="qt"><b>${esc(q.name)}</b><div class="prog"><div style="width:${Math.round(q.value / q.target * 100)}%"></div></div><small>${q.value} / ${q.target}</small></div>` +
    (q.claimed ? '<span class="qr">' + ic('check', 18) + '</span>' : q.done ? ptsBtn(q.pts, action, `data-id="${q.id}"`) : `<span class="qr">+${q.pts} ${ic('star', 14)}</span>`) + '</div>';
}
function renderQuests() {
  const p = me(), t = today();
  const list = Q.weeklyQuests(p, t), left = Q.daysLeftInWeek(t), w = Q.wk(p, t), allClaimed = list.every(q => q.claimed);
  $('qsInfo').textContent = 'Nouvelles quêtes dans ' + left + ' jour' + (left > 1 ? 's' : '') + ' (lundi). Chaque quête donne des points, donc des niveaux.';
  $('qsList').innerHTML = list.map(q => questRow(q, 'questClaim')).join('');
  $('qsBonus').innerHTML = w.bonus ? '<p class="sub center">' + ic('crown', 16) + ' Bonus de la semaine obtenu !</p>' :
    allClaimed ? `<button class="p full" data-action="bonusClaim">${ic('crown', 18)} Bonus de la semaine : +${Q.WEEK_BONUS} ${ic('star', 14)}</button>` :
    `<p class="sub small center">Encaisse les ${list.length} quêtes pour gagner un bonus de ${Q.WEEK_BONUS} points (${list.filter(q => q.claimed).length} / ${list.length}).</p>`;
  const ml = M.monthlyQuests(p, t), mleft = M.daysLeftInMonth(t), mAll = ml.every(q => q.claimed);
  $('qsMInfo').textContent = 'Nouvelles quêtes dans ' + mleft + ' jour' + (mleft > 1 ? 's' : '') + ' (1er du mois). Objectifs plus longs, récompenses plus grosses.';
  $('qsMList').innerHTML = ml.map(q => questRow(q, 'monthClaim')).join('');
  $('qsMBonus').innerHTML = M.monthBonusDone(p, t) ? '<p class="sub center">' + ic('crown', 16) + ' Bonus du mois obtenu !</p>' :
    mAll ? `<button class="p full" data-action="monthBonusClaim">${ic('crown', 18)} Bonus du mois : +${M.MONTH_BONUS} ${ic('star', 14)}</button>` :
    `<p class="sub small center">Encaisse les ${ml.length} quêtes pour gagner un bonus de ${M.MONTH_BONUS} points (${ml.filter(q => q.claimed).length} / ${ml.length}).</p>`;
}
function showStreak() { const d = new Date(); QM = { y: d.getFullYear(), m: d.getMonth() }; renderStreak(); show('v-streak'); }
function renderStreak() {
  const p = me(), t = today(), cur = Q.currentStreak(p, t), best = Math.max(p.bestStreak || 0, cur), days = Q.trainingDays(p).size;
  const goals = Q.goalsState(p, t), claimable = goals.filter(g => g.reached && !g.claimed), nextG = goals.filter(g => !g.reached).slice(0, 2), got = goals.filter(g => g.claimed).length;
  const goalRow = g => {
    const v = Math.min(cur, g.d);
    return `<div class="goal${g.reached ? ' ok' : ''}"><span class="gi">${ic(g.reached ? 'trophy' : 'target', 24)}</span><div class="gt"><b>${g.d} jours d'affilée</b>` +
      (g.reached ? '' : `<div class="prog"><div style="width:${Math.round(v / g.d * 100)}%"></div></div><small>${v} / ${g.d}</small>`) + `</div>` +
      (g.reached ? ptsBtn(g.pts, 'goalClaim', `data-d="${g.d}"`) : `<span class="gr">+${g.pts} ${ic('star', 14)}</span>`) + '</div>';
  };
  $('qsStreak').innerHTML = `<h1>Ma série</h1><div class="streakbig"><b>${cur}</b><span>jour${cur > 1 ? 's' : ''} d'affilée</span></div>` +
    `<p class="sub">Record : ${best} jour${best > 1 ? 's' : ''} · ${days} jour${days > 1 ? 's' : ''} d'entraînement en tout${cur === 0 ? ' · Joue aujourd\'hui pour relancer ta série !' : (p.lastDay === t ? '' : ' · Joue aujourd\'hui pour la garder !')}</p>` +
    '<h2>Objectifs de série</h2>' + claimable.map(goalRow).join('') + nextG.map(goalRow).join('') +
    `<p class="sub small">${got} objectif${got > 1 ? 's' : ''} déjà obtenu${got > 1 ? 's' : ''} sur ${goals.length}.</p>`;
  renderCal();
}
function renderCal() {
  const p = me(), t = today(), tr = Q.trainingDays(p), st = Q.streakDays(p, t), cells = Q.monthCells(QM.y, QM.m);
  const title = new Date(QM.y, QM.m, 1, 12).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  $('calTitle').textContent = title;
  $('calGrid').innerHTML = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(d => `<span class="calw">${d}</span>`).join('') +
    cells.map(c => c ? `<span class="cal${st.has(c) ? ' st' : tr.has(c) ? ' on' : ''}${c === t ? ' today' : ''}">${+c.slice(8)}</span>` : '<span class="cal e"></span>').join('');
  const n = cells.filter(c => c && tr.has(c)).length;
  $('calNote').innerHTML = `<b>${n}</b> jour${n > 1 ? 's' : ''} d'entraînement ce mois-ci · <i class="cdot on"></i> entraîné · <i class="cdot st"></i> série en cours`;
}
function calMove(delta) { const d = new Date(QM.y, QM.m + delta, 1); QM = { y: d.getFullYear(), m: d.getMonth() }; renderCal(); }
function questClaim(id) { const p = me(), b = lvl(p), n = Q.claimQuest(p, today(), id); if (n) { audio.snd('coin'); reward('Quête de la semaine : +' + n + ' points', b, renderQuests); } }
function bonusClaim() { const p = me(), b = lvl(p), n = Q.claimBonus(p, today()); if (n) { audio.snd('win'); reward('Bonus de la semaine : +' + n + ' points', b, renderQuests); } }
function monthClaim(id) { const p = me(), b = lvl(p), n = M.claimMonthly(p, today(), id); if (n) { audio.snd('coin'); reward('Quête du mois : +' + n + ' points', b, renderQuests); } }
function monthBonusClaim() { const p = me(), b = lvl(p), n = M.claimMonthBonus(p, today()); if (n) { audio.snd('win'); reward('Bonus du mois : +' + n + ' points', b, renderQuests); } }
function goalClaim(d) { const p = me(), b = lvl(p), n = Q.claimGoal(p, today(), d); if (n) { audio.snd('coin'); reward('Objectif de série ' + d + ' jours : +' + n + ' points', b, renderStreak); } }

/* ---------- tableau de bord ---------- */
function showDash(deckId) {
  const p = me(), dash = app.dashboards[deckId]; ctx.deck = deckId;
  $('dTitle').textContent = dash.title || 'Tableau de bord';
  const all = dash.groups.flatMap(g => groupLevels(p, deckId, g));
  $('dSub').textContent = all.filter(x => x.level === 4).length + ' / ' + all.length + ' éléments maîtrisés';
  $('dLegend').innerHTML = MASTERY.map(m => `<span><i class="mst${m.k}"></i>${m.label}</span>`).join('');
  $('dGroups').innerHTML = dash.groups.map(g => {
    const items = groupLevels(p, deckId, g);
    return `<div class="dgroup"><h2>${esc(g.title)} <small>${items.filter(x => x.level === 4).length} / ${items.length} maîtrisés</small></h2><div class="cells">` +
      items.map(it => `<button class="cell mst${it.level}" data-action="practiceSkill" data-deck="${deckId}" data-skill="${esc(it.g)}"><span class="g">${esc(it.g)}</span><span class="l">${esc(it.l || '')}</span></button>`).join('') + '</div></div>';
  }).join('');
  show('v-dash');
}

/* ---------- tableau des lettres (consonnes, voyelles, chiffres) : couleur = ce que l'enfant sait ---------- */
// Chaque case est reliée aux questions qui la concernent : consonne/chiffre = question dont le grand signe
// est cette lettre (ou dont la bonne réponse est cette lettre) ; voyelle = question dont le signe ou l'énoncé contient ce signe, limitée à la série A ou O de la case.
// Une case {"empty": true} dans le fichier du tableau laisse simplement un vide.
function itemQs(deckId, it, tb) {
  const all = subjectQs(deckId);
  if (!it.has) return all.filter(q => q.big === it.g || (q.kh && q.c && q.c[0] === it.g));
  return all.filter(q => {
    if (!((q.big && q.big.includes(it.has)) || (q.q && q.q.includes(it.has)))) return false;
    if (!it.ser) return true;
    const m = q.q && q.q.match(/série ([AO])/);
    if (m) return m[1] === it.ser;
    if (q.big && tb.series && tb.series[it.ser]) return tb.series[it.ser].includes(q.big[0]);
    return true;
  });
}
function itemLevel(p, qs) {                         // 0 pas vu · 1 à revoir · 2 en cours · 3 bien · 4 maîtrisé
  let ok = 0, ko = 0, good = 0;
  qs.forEach(q => { const s = p.st[q.id]; if (s) { ok += s.ok || 0; ko += s.ko || 0; if ((s.ok || 0) >= 1) good++; } });
  if (!ok && !ko) return 0;
  const rate = ok / (ok + ko), cover = qs.length ? good / qs.length : 0;
  if (rate < 0.5) return 1;
  if (rate < 0.75 || cover < 0.5) return 2;
  if (rate >= 0.85 && cover >= 0.85) return 4;
  return 3;
}
async function loadTable(d) {
  app.tables = app.tables || {};
  if (!app.tables[d.id]) {
    const url = d.table.includes('/') ? d.table : 'data/tables/' + d.table;      // « data/khmer/table.json » : chemin complet ; sinon dossier data/tables/
    try { app.tables[d.id] = await (await fetch(url, { cache: 'no-cache' })).json(); } catch (e) { return null; }
  }
  return app.tables[d.id];
}
async function showTable(deckId) {
  const d = deckOf(deckId), tb = d && d.table ? await loadTable(d) : null;
  if (!tb) return toast('Tableau indisponible pour le moment');
  const p = me(); ctx.deck = deckId;
  TBL = { deckId, groups: tb.groups.map(g => ({ ...g, items: g.items.map(it => { if (it.empty) return { ...it, qs: [], level: 0 }; const qs = itemQs(deckId, it, tb); return { ...it, qs, level: itemLevel(p, qs) }; }) })) };
  const all = TBL.groups.flatMap(g => g.items).filter(x => !x.empty);
  $('tblTitle').textContent = tb.title || 'Tableau';
  $('tblSub').textContent = all.filter(x => x.level === 4).length + ' / ' + all.length + ' maîtrisés · ' + all.filter(x => x.level > 0).length + ' déjà vus';
  $('tblLegend').innerHTML = MASTERY.map(m => `<span><i class="mst${m.k}"></i>${esc(m.label)}</span>`).join('');
  $('tblNote').textContent = 'Touche une case pour t\'entraîner. ' + (tb.note || '');
  $('tblGroups').innerHTML = TBL.groups.map((g, gi) => {
    const real = g.items.filter(x => !x.empty);
    return `<div class="dgroup"><h2${g.bar ? ' class="bar' + g.bar + '"' : ''}>${esc(g.title)} <small>${real.filter(x => x.level === 4).length} / ${real.length}</small></h2>` +
      `<div class="cells tcells" style="grid-template-columns:repeat(${g.cols || 5},minmax(0,1fr))">` +
      g.items.map((it, ii) => it.empty ? '<span class="tempty"></span>' :
        `<button class="cell mst${it.level}${it.s ? ' s' + it.s : ''}" data-action="practiceItem" data-g="${gi}" data-i="${ii}"><span class="g">${esc(it.g)}</span><span class="l">${esc(it.l || '')}</span></button>`).join('') + '</div></div>';
  }).join('');
  show('v-table');
}
function practiceItem(gi, ii) {
  const it = TBL && TBL.groups[gi] && TBL.groups[gi].items[ii]; if (!it || it.empty) return;
  if (!it.qs.length) return toast('Pas encore de question sur cet élément');
  startPool(TBL.deckId, it.qs, Math.min(10, it.qs.length), null, { origin: 'table' });
}
function startWeakTable() {
  if (!TBL) return;
  const seen = new Set(), pool = [];
  TBL.groups.forEach(g => g.items.forEach(it => { if (it.level === 1 || it.level === 2) it.qs.forEach(q => { if (!seen.has(q.id) && q.t !== 'w') { seen.add(q.id); pool.push(q); } }); }));
  if (pool.length < 3) return toast('Rien à revoir pour l\'instant, continue à apprendre !');
  startPool(TBL.deckId, pool, 10, null, { origin: 'table' });
}

/* ---------- quiz ---------- */
function startPool(deckId, pool, n, cat, meta) {
  meta = meta || {};
  audio.unlock(); audio.snd('click');
  const qs = pick(pool, me().st, n);
  S = { deck: deckId, cat: cat || null, req: n, qs, n: qs.length, pos: 0, score: 0, pts: 0, combo: 0, best: 0, answered: false, origin: meta.origin || 'train', lesson: meta.lesson || null };
  show('v-quiz'); render();
}
function startQuiz(deckId, n, catId) {
  startPool(deckId, catId ? catQs(deckId, catId) : noTrace(deckQs(deckId)), n, catId, { origin: 'train' });
}
function startWeak() {
  const p = me(), deckId = ctx.deck, dash = app.dashboards[deckId];
  const st = skillStats(p, deckId), weak = new Set();
  dash.groups.forEach(g => g.items.forEach(it => { if (masteryLevel(st[it.g]) < 3) weak.add(it.g); }));
  const pool = noTrace(deckQs(deckId)).filter(q => skillsOf(q).some(s => weak.has(s)));
  if (pool.length < 3) return toast('Bravo, tout est déjà bien maîtrisé !');
  startPool(deckId, pool, 10, null, { origin: 'dash' });
}
function practiceSkill(deckId, skill) {
  const pool = deckQs(deckId).filter(q => skillsOf(q).includes(skill));
  if (!pool.length) return toast('Pas encore de question sur cet élément');
  startPool(deckId, pool, Math.min(10, pool.length), null, { origin: 'dash' });
}
function leaveQuiz() {
  const o = S ? S.origin : 'train'; S = null;
  if (o === 'path') goPath(); else if (o === 'dash') showDash(ctx.deck); else if (o === 'table') showTable(ctx.deck); else goTrain();
}
function quitQuiz() { if (confirm('Quitter ? La partie ne sera pas comptée.')) leaveQuiz(); }
const curQ = () => S.qs[S.pos];
const typeLabel = t => t === 'm' ? 'Choix multiple' : t === 'w' ? 'À tracer' : 'À écrire';

function render() {
  S.answered = false;
  const q = curQ(), dk = deckOf(q.deck), cat = (dk.categories || []).find(c => c.id === S.cat);
  $('question').textContent = q.q;
  $('fill').style.width = (S.pos / S.n * 100) + '%';
  $('count').textContent = (S.pos + 1) + ' / ' + S.n;
  $('qPts').innerHTML = ic('star', 15) + ' ' + S.pts + '  ';
  $('qTag').innerHTML = esc(dk.icon) + ' ' + esc(themeName(dk)) + (cat ? ' · ' + kh(cat.name) : '') + ' · ' + typeLabel(q.t);
  $('combo').innerHTML = S.combo >= 2 ? ic('flame', 15) + ' Combo x' + S.combo : (q.t === 'm' ? 'Choisis la bonne réponse' : q.t === 'w' ? 'Trace avec ton doigt' : esc(dk.typedHint || 'Écris ta réponse'));
  say('profQuiz', 'think');
  const g = $('glyph');
  if (q.big && q.t !== 'w') { g.textContent = q.big; g.classList.remove('hidden'); } else g.classList.add('hidden');
  $('fb').style.display = 'none'; $('next').classList.add('hidden');
  const mc = $('mcq'); mc.innerHTML = '';
  if (q.t === 'm') {
    $('txt').classList.add('hidden'); $('check').classList.add('hidden'); $('skip').classList.add('hidden');
    shuffle(q.c.map((c, i) => ({ c, ok: i === 0 }))).forEach(o => {
      const b = document.createElement('button');
      b.className = 'choice' + (q.kh ? ' kh' : ''); b.textContent = o.c;
      b.dataset.ok = o.ok ? '1' : '0'; b.dataset.action = 'choose';
      mc.appendChild(b);
    });
  } else if (q.t === 'w') {
    renderTrace(q);
  } else {
    $('txt').classList.remove('hidden');
    const i = $('answer'); i.value = ''; i.disabled = false; i.className = 'answer';
    $('check').classList.remove('hidden'); $('skip').classList.remove('hidden');
    setTimeout(() => i.focus(), 50);
  }
  fitNow();
}
function stat(q, ok) { const s = me().st[q.id] || (me().st[q.id] = { ok: 0, ko: 0 }); ok ? s.ok++ : s.ko++; }
function award(q, good, kind) {
  let msg = '';
  if (good) {
    S.score++; S.combo++; S.best = Math.max(S.best, S.combo);
    const g = gain(app.cfg.scoring, q, S.combo); S.pts += g.total;
    msg = ic('check', 18) + ' Bravo ! +' + g.total + ' points' + (g.bonus ? ' (combo)' : '');
    audio.snd(g.bonus ? 'combo' : 'ok');
  } else { S.combo = 0; audio.snd(kind === 'accent' ? 'warn' : 'ko'); }
  $('qPts').innerHTML = ic('star', 15) + ' ' + S.pts + '  ';
  return msg;
}
function showFb(cls, html) {
  const f = $('fb'); f.className = 'fb ' + cls; f.style.display = 'block'; f.innerHTML = html;
  $('check').classList.add('hidden'); $('skip').classList.add('hidden'); $('next').classList.remove('hidden'); $('next').focus();
  fitNow();
}
function choose(b) {
  if (S.answered) return; S.answered = true;
  const q = curQ(), good = b.dataset.ok === '1';
  document.querySelectorAll('.choice').forEach(x => { x.disabled = true; if (x.dataset.ok === '1') x.classList.add('ok'); });
  if (!good) b.classList.add('ko');
  document.querySelectorAll('.choice').forEach(x => { if (x !== b && x.dataset.ok !== '1') x.classList.add('x'); });   // choix écartés : masqués en mode très serré
  stat(q, good); const m = award(q, good); reactAnswer(good, S.combo);
  showFb(good ? 'good' : 'bad', (good ? m : ic('x', 18) + ' Pas tout à fait. Bonne réponse : <strong class="' + (q.kh ? 'kh' : '') + '">' + esc(q.c[0]) + '</strong>') + '<div class="why">' + esc(q.why) + '</div>');
}
function check() {
  if (S.answered) return;
  const q = curQ(), i = $('answer');
  if (!i.value.trim()) return i.focus();
  const r = judge(i.value, q.a); S.answered = true; i.disabled = true;
  const good = r === 'ok'; i.className = 'answer ' + (good ? 'correct' : 'wrong');
  stat(q, good); const m = award(q, good, r);
  if (r === 'accent') say('profQuiz', 'sad', 'Presque ! Surveille les accents.'); else reactAnswer(good, S.combo);
  const why = '<div class="why">' + esc(q.why) + '</div>';
  if (good) showFb('good', m + why);
  else if (r === 'accent') showFb('warn', ic('info', 18) + ' Presque ! Attention aux accents : écris <strong>' + esc(q.show) + '</strong>' + why);
  else showFb('bad', ic('x', 18) + ' Pas tout à fait. Réponse attendue : <strong>' + esc(q.show) + '</strong>' + why);
}
function skip() {
  if (S.answered) return; S.answered = true;
  const q = curQ(); S.combo = 0; stat(q, false); say('profQuiz', 'sad');
  $('answer').disabled = true; $('answer').className = 'answer wrong'; audio.snd('ko');
  showFb('bad', ic('next', 18) + ' Question passée. Réponse attendue : <strong>' + esc(q.show || q.c[0]) + '</strong><div class="why">' + esc(q.why) + '</div>');
}
function next() { audio.snd('click'); S.pos++; S.pos >= S.n ? finish() : render(); }

/* ---------- exercice de tracé (type « w ») ---------- */
const KH_FONT = '"Khmer Sangam MN","Noto Sans Khmer","Leelawadee UI","Khmer UI",serif';
let T = null;
function renderTrace(q) {
  $('txt').classList.add('hidden'); $('check').classList.add('hidden'); $('skip').classList.add('hidden');
  const wrap = document.createElement('div'); wrap.className = 'trace';
  wrap.innerHTML = '<canvas id="tc" width="320" height="320"></canvas>' +
    `<div class="row center"><button class="s" data-action="traceClear">${ic('eraser', 16)} Effacer</button><button class="s" data-action="traceGuide">${ic('eye', 16)} Modèle</button></div>` +
    '<p class="sub small center">Trace avec ton doigt, puis dis honnêtement si c\'est réussi.</p>' +
    `<div class="row" id="traceBtns"><button class="p grow" data-action="traceOk">${ic('check', 16)} Je l'ai réussi</button><button class="s grow" data-action="traceKo">${ic('repeat', 16)} À revoir</button></div>`;
  $('mcq').appendChild(wrap);
  const cv = $('tc');
  T = { q, guide: true, strokes: [], cur: null, cv, c: cv.getContext('2d') };
  const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; };
  cv.addEventListener('pointerdown', e => { if (S.answered) return; e.preventDefault(); if (cv.setPointerCapture) cv.setPointerCapture(e.pointerId); T.cur = [pt(e)]; T.strokes.push(T.cur); paintTrace(); });
  cv.addEventListener('pointermove', e => { if (!T.cur) return; e.preventDefault(); T.cur.push(pt(e)); paintTrace(); });
  const end = () => { T.cur = null; };
  cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  paintTrace();
}
function paintTrace() {
  const { c, q, strokes, guide } = T, W = 320;
  c.clearRect(0, 0, W, W); c.fillStyle = '#ffffff'; c.fillRect(0, 0, W, W);
  c.strokeStyle = '#e3eaee'; c.lineWidth = 1; c.beginPath();
  c.moveTo(W / 2, 8); c.lineTo(W / 2, W - 8); c.moveTo(8, W / 2); c.lineTo(W - 8, W / 2); c.stroke();
  if (guide) {
    c.font = (q.big.length > 1 ? 150 : 220) + 'px ' + KH_FONT; c.fillStyle = 'rgba(0,0,0,0.13)';
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.big, W / 2, W / 2 + 10);
  }
  c.strokeStyle = '#1f7a8c'; c.fillStyle = '#1f7a8c'; c.lineWidth = 10; c.lineCap = 'round'; c.lineJoin = 'round';
  strokes.forEach(s => {
    if (s.length === 1) { c.beginPath(); c.arc(s[0].x, s[0].y, 5, 0, 7); c.fill(); return; }
    c.beginPath(); s.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke();
  });
}
function traceDone(ok) {
  if (S.answered) return;
  if (ok && !T.strokes.length) return toast('Trace d\'abord le caractère');
  S.answered = true; const q = curQ();
  stat(q, ok); const m = award(q, ok);
  if (ok) reactAnswer(true, S.combo); else say('profQuiz', 'sad');
  T.guide = true; paintTrace(); $('traceBtns').classList.add('hidden');
  showFb(ok ? 'good' : 'bad', (ok ? m : ic('repeat', 18) + ' On le refera plus tard. Modèle : <strong class="kh">' + esc(q.big) + '</strong>') + '<div class="why">' + esc(q.why) + '</div>');
}

function finish() {
  const p = me(), t = today(), sc = app.cfg.scoring, lvBefore = lvl(p);
  let bonus = 0;
  if (S.score === S.n) { bonus = sc.perfectPerQuestion * S.n; p.perfect++; if (S.n >= 8) p.perfectQ = (p.perfectQ || 0) + 1; }   // perfectQ : quiz sans faute d'au moins 8 questions (missions de personnages)
  const total = S.pts + bonus;
  p.points += total; p.sessions++; p.totalCorrect += S.score; p.bestCombo = Math.max(p.bestCombo, S.best);
  const marathon = app.cfg.sessions.find(s => s.marathon);
  if (marathon && S.req >= marathon.n) p.marathons++;
  if (p.lastDay !== t) { p.streak = (p.lastDay && dayDiff(p.lastDay, t) === 1) ? p.streak + 1 : 1; p.lastDay = t; }
  p.bestStreak = Math.max(p.bestStreak, p.streak);
  p.history.push({ date: t, score: S.score, total: S.n, pts: total, deck: S.deck, cat: S.cat });
  Q.track(p, t, { type: 'session', score: S.score, total: S.n, deck: S.deck, best: S.best });   // quêtes de la semaine + jours d'entraînement
  M.track(p, t, { type: 'session', score: S.score, total: S.n });                              // quêtes du mois
  const r = S.score / S.n;
  let lessonMsg = '';
  if (S.lesson) {                                   // validation d'un quiz du parcours
    const cfg = PC(), rec = pathRec(p, S.deck), key = S.lesson.cat + ':' + S.lesson.i;
    const was = unitComplete(p, S.deck, S.lesson.cat);
    const stars = r >= 1 ? 3 : r >= .8 ? 2 : r >= cfg.passScore ? 1 : 0, old = (rec.l[key] || {}).stars || 0;
    rec.l[key] = { stars: Math.max(stars, old), best: Math.max(S.score, (rec.l[key] || {}).best || 0) };
    lessonMsg = stars ? '<p>Quiz validé : <span class="stars">' + '★'.repeat(stars) + '☆'.repeat(3 - stars) + '</span></p>' : '<p>Il faut au moins ' + Math.round(cfg.passScore * 100) + ' % pour valider le quiz. Réessaie !</p>';
    if (!was && unitComplete(p, S.deck, S.lesson.cat)) lessonMsg += '<p>' + ic('gift', 16) + ' Unité terminée ! Un coffre t\'attend dans le parcours.</p>';
  }
  checkNew(p); checkExtra(p); save();
  $('eEmoji').innerHTML = ic(r === 1 ? 'trophy' : r >= .7 ? 'sparkle' : r >= .5 ? 'target' : 'book', 56);
  $('eTitle').textContent = r === 1 ? 'Sans faute !' : r >= .7 ? 'Bien joué !' : r >= .5 ? 'Pas mal !' : 'Continue, tu progresses !';
  $('eScore').textContent = 'Score : ' + S.score + ' / ' + S.n;
  $('ePts').innerHTML = ic('star', 16) + ' +' + total + ' points' + (bonus ? ' (dont +' + bonus + ' bonus sans faute)' : '') + '<br>' + ic('flame', 16) + ' Série : ' + p.streak + ' jour' + (p.streak > 1 ? 's' : '');
  $('eNew').innerHTML = lessonMsg;
  say('profEnd', r === 1 ? 'great' : r >= .7 ? 'good' : r >= .5 ? 'wow' : 'sad', r === 1 ? 'Sans faute, bravo !' : r >= .7 ? 'Très bien joué !' : r >= .5 ? 'Pas mal, on continue !' : 'On recommence, tu vas y arriver !');
  show('v-end'); audio.snd('win');
  checkAlerts(p);                                   // notifications : badge, personnage, quête accomplie, récompense accessible, niveau
}

/* ---------- badges, profil, récompenses ---------- */
function showBadges() {
  const p = me(), list = allBadges();
  p.bdgSeen = p.badges.length; save();
  $('bSub').textContent = p.badges.length + ' / ' + list.length + ' débloqués';
  $('bList').innerHTML = list.map(b => `<div class="badge${p.badges.includes(b.id) ? ' on' : ''}"><div class="ic">${b.icon}</div><b>${esc(b.name)}</b><small>${esc(b.desc)}</small></div>`).join('');
  show('v-badges');
}
function showProfile() {
  const p = me();
  $('pfAv').innerHTML = avHtml(p, 'full'); $('pfName').textContent = p.name; $('pfLvl').textContent = 'Niveau ' + lvl(p) + ' · ' + p.points + ' points';
  $('pfBar').style.width = (p.points % app.cfg.scoring.pointsPerLevel) + '%';
  const cell = (v, l) => `<div class="stat"><b>${v}</b><small>${l}</small></div>`;
  $('pfStats').innerHTML = cell(p.sessions, 'parties') + cell(p.totalCorrect, 'bonnes réponses') + cell(p.bestCombo, 'meilleur combo') +
    cell(Math.max(p.bestStreak, Q.currentStreak(p, today())), 'record de jours') + cell(p.perfect, 'sans faute') + cell(p.badges.length + '/' + allBadges().length, 'badges');
  const h = $('pfHist'); h.innerHTML = p.history.length ? '' : '<p class="sub">Pas encore de partie.</p>';
  p.history.slice(-8).reverse().forEach(x => {
    const dk = deckOf(x.deck || 'hist');
    h.insertAdjacentHTML('beforeend', `<div class="rw"><span>${x.date} · ${dk ? dk.icon + ' ' + esc(themeName(dk)) : ''} · ${x.score}/${x.total}</span><b>+${x.pts} pts</b></div>`);
  });
  updThemeBtn();
  show('v-profile');
}
function showRewards() {
  const p = me(), bal = p.points - p.spent;
  p.rwSeen = affordable(p).map(r => r.id); save();   // le point d'alerte du cadeau s'éteint
  $('rBal').textContent = 'Ton solde : ' + bal + ' points (tes points totaux et ton niveau ne baissent pas).';
  p.rewards.sort((a, b) => a.cost - b.cost);
  $('rList').innerHTML = p.rewards.map(r => `<div class="rw"><span>${ic('gift', 16)} ${esc(r.name)}<br><small>${r.cost} points</small></span><div class="row"><button class="p" data-action="claim" data-id="${esc(r.id)}" ${bal < r.cost ? 'disabled' : ''}>Échanger</button><button class="s" data-action="delReward" data-id="${esc(r.id)}" aria-label="Supprimer">${ic('trash', 16)}</button></div></div>`).join('');
  $('rHist').innerHTML = p.claimed.length ? p.claimed.slice().reverse().map(c => c.date + ' · ' + esc(c.name) + ' (−' + c.cost + ')').join('<br>') : 'Aucun échange pour l\'instant.';
  show('v-rewards');
}
function claim(id) {
  const p = me(), r = p.rewards.find(x => x.id === id);
  if (!r || p.points - p.spent < r.cost) return;
  if (!confirm('Échanger ' + r.cost + ' points contre « ' + r.name + ' » ?')) return;
  p.spent += r.cost; p.claimed.push({ name: r.name, cost: r.cost, date: today() }); save();
  audio.snd('coin'); notify({ kind: 'reward', icon: 'gift', title: 'Récompense obtenue', text: r.name }); showRewards();
}
function addReward() {
  const p = me(), n = $('rName').value.trim(), c = parseInt($('rCost').value, 10);
  if (!n || !c || c < 10) return toast('Nom et coût (≥ 10) requis');
  p.rewards.push({ id: 'r' + Date.now(), name: n, cost: c });
  $('rName').value = ''; $('rCost').value = ''; save(); showRewards();
}

/* ---------- sauvegarde ---------- */
async function exportFile() {
  const txt = store.payload(), name = 'revisions-anatole-profils-' + today() + '.json';
  try {
    const f = new File([txt], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Sauvegarde ' + app.cfg.name }); return toast('Sauvegarde partagée'); }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([txt], { type: 'application/json' })); a.download = name;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  toast('Fichier de sauvegarde créé');
}
async function exportCopy() {
  const txt = store.payload();
  try { await navigator.clipboard.writeText(txt); toast('Code copié (colle-le dans une note)'); }
  catch (e) { $('impBox').classList.remove('hidden'); $('impText').value = txt; toast('Copie manuelle : sélectionne le texte ci-dessous'); }
}
function importText(t) {
  const r = store.parseImport(t);
  if (r.error) return toast(r.error);
  if (!confirm('Importer ' + r.profiles.length + ' profil(s) ?')) return;
  const m = store.mergeProfiles(r.profiles);
  toast('Import terminé : ' + m.add + ' ajouté(s), ' + m.upd + ' mis à jour');
  $('impText').value = ''; $('impBox').classList.add('hidden'); goProfiles();
}

/* ---------- actions (data-action) ---------- */
const TAB_FN = { 'v-path': () => goPath(), 'v-train': () => goTrain(), 'v-quests': () => showQuests(), 'v-streak': () => showStreak(), 'v-badges': () => showBadges(), 'v-rewards': () => showRewards(), 'v-profile': () => showProfile() };
const actions = {
  toggleSound: () => { audio.toggle(); updSnd(); },
  goProfiles, goTrain, goPath, showBadges, showRewards, quitQuiz, leaveQuiz, createProfile, addReward, exportFile, exportCopy, startWeak, startWeakTable, leaveCourses, closeLesson, showNew, newRandom, avDone, avCancel, avRandom, toggleTheme,
  goTab: el => { audio.snd('click'); TAB_FN[el.dataset.arg](); },
  topCourses: () => { audio.snd('click'); showCourses($('v-train').classList.contains('hidden') ? 'path' : 'train'); },   // ancien accès au choix du cours (écran à niveaux)
  topQuests: () => { audio.snd('click'); showStreak(); },                                                                 // flamme : série, objectifs de série, calendrier
  avEdit: () => { NEWFLOW = false; openAvatar('profile'); },
  avPick: el => { avPick(el.dataset.arg); audio.snd('click'); },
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
  traceClear: () => { if (T && !S.answered) { T.strokes = []; paintTrace(); } },
  traceGuide: () => { if (T && !S.answered) { T.guide = !T.guide; paintTrace(); } },
  traceOk: () => traceDone(true),
  traceKo: () => traceDone(false),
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
  await loadCourses(app);                      // cours décrits dans un seul fichier (khmer) : ajoutés avant l'affichage
  lockZoom();
  buildQuestScreens();                         // écrans « Quêtes » et « Série »
  initChrome();                                // barre du bas, boutons du haut et menu du cours
  const st = document.createElement('style');   // styles des personnages, du tracé, du professeur (bulle de BD), du bouton retour, du tableau, du décor, des quêtes et de l'affichage sur une page
  st.textContent = AVATARS_CSS + 'html,body{touch-action:manipulation;-webkit-text-size-adjust:100%}.trace canvas{display:block;width:100%;max-width:320px;aspect-ratio:1/1;margin:8px auto;border:2px dashed #cfd8dc;border-radius:16px;background:#fff;touch-action:none}.trace .row.center{justify-content:center}.center{text-align:center}' +
    '.khs{line-height:0}button .ico,.fb .ico,.qr .ico{vertical-align:-.22em}.p .ico,.s .ico{margin-right:2px}' +
    '.av-ch.fresh .th{box-shadow:0 0 0 3px #ff7a1a;border-radius:16px}' +
    '.chhead{margin:22px 0 8px;font-size:17px;display:flex;justify-content:space-between;align-items:baseline;gap:8px;color:#1f7a8c}.chhead small{font-size:12px;font-weight:800;color:#7a8e96;white-space:nowrap}' +
    '.topbar{gap:6px!important}.topbar .tprof{min-width:0;flex:1 1 auto}.topbar .tlvl{min-width:0}.topbar .tlvl b{font-size:12px;white-space:nowrap}.topbar .tlvl .lvl{min-width:34px;max-width:64px}' +
    '.prof-box{display:flex;align-items:center;gap:12px;margin-bottom:12px}.prof-box.hidden{display:none}' +
    '.prof-box.profframe{box-sizing:border-box;height:76px;overflow:visible;gap:26px;background:none;border:0;box-shadow:none;padding:4px 4px 4px 2px;margin:0 0 10px}' +
    '.prof-img{flex:none;border:0;border-radius:0;background-color:transparent;background-repeat:no-repeat;overflow:hidden}' +
    '.prof-img.pop{animation:profpop .35s ease-out}@keyframes profpop{0%{transform:scale(.85)}60%{transform:scale(1.1)}100%{transform:scale(1)}}' +
    '.prof-msg:empty{display:none}' +
    '.prof-msg.bd{position:relative;flex:1;min-width:0;background:#fff;color:#1b1b1b;border:3px solid #1b1b1b;border-radius:22px 26px 22px 12px/20px 24px 20px 14px;padding:7px 12px;font-family:"Chalkboard SE","Marker Felt","Comic Sans MS","Bradley Hand",system-ui,sans-serif;font-weight:700;font-size:14px;line-height:1.2;box-shadow:3px 3px 0 rgba(0,0,0,.2);transform:rotate(-1deg);animation:bdpop .3s ease-out}' +
    '@keyframes bdpop{0%{transform:scale(.8) rotate(-4deg);opacity:0}100%{transform:rotate(-1deg);opacity:1}}' +
    '.prof-msg.bd:before,.prof-msg.bd:after{content:"";position:absolute;width:0;height:0}' +
    '.prof-msg.bd:before{left:-19px;bottom:6px;border-top:9px solid transparent;border-bottom:9px solid transparent;border-right:16px solid #1b1b1b}' +
    '.prof-msg.bd:after{left:-14px;bottom:8px;border-top:7px solid transparent;border-bottom:7px solid transparent;border-right:15px solid #fff}' +
    '.prof-msg.bd.shout{background:#fff4a8;border-width:3.5px;font-size:15px;border-radius:12px 26px 12px 26px;transform:rotate(1.5deg)}.prof-msg.bd.shout:after{border-right-color:#fff4a8}' +
    '.prof-msg.bd.think{border-radius:30px;background:#fff}.prof-msg.bd.think:before{left:-17px;bottom:2px;width:9px;height:9px;border:2.5px solid #1b1b1b;border-radius:50%;background:#fff}.prof-msg.bd.think:after{left:-26px;bottom:-5px;width:5px;height:5px;border:2px solid #1b1b1b;border-radius:50%;background:#fff}' +
    '.pagehead{display:flex;align-items:center;gap:12px;margin:0 0 12px}.pagehead h1{margin:0;flex:1;font-size:22px;line-height:1.2}' +
    '.backbtn{flex:none;width:42px;height:42px;min-width:0;padding:0 0 4px;border-radius:50%;border:2px solid #e5e5e5;background:#fff;box-shadow:0 3px 0 #e5e5e5;color:#1f7a8c;font-size:30px;font-weight:900;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
    '.backbtn:active{transform:translateY(2px);box-shadow:0 1px 0 #e5e5e5}' +
    '#pathBox{position:relative;overflow:hidden;isolation:isolate}#pathBox .node-row,#pathBox .unit-sep{position:relative;z-index:1}' +
    '.decor{position:absolute;width:min(34vw,150px);color:#1f7a8c;opacity:.16;pointer-events:none;z-index:0}.decor svg{display:block;width:100%;height:auto}.decor.l{left:0}.decor.r{right:0}' +
    '.tcells{display:grid;gap:6px}#tblGroups .cell{min-width:0;padding:8px 2px;display:flex;flex-direction:column;align-items:center;justify-content:center}#tblGroups .cell .g{font-size:26px;line-height:1.25}#tblGroups .cell .l{font-size:11px;font-weight:800}.tempty{display:block}' +
    '.cell.sA{box-shadow:inset 0 4px 0 #6fa3d8}.cell.sO{box-shadow:inset 0 4px 0 #e0877e}#tblGroups h2.barA{border-left:6px solid #6fa3d8;padding-left:8px}#tblGroups h2.barO{border-left:6px solid #e0877e;padding-left:8px}' +
    '.serkey{display:flex;gap:16px;justify-content:center;font-size:13px;font-weight:800;color:#5b7a83;margin:6px 0 10px}.serkey i{display:inline-block;width:16px;height:6px;border-radius:3px;margin-right:6px;vertical-align:middle}' +
    '.streakbig{display:flex;align-items:baseline;gap:10px;margin:2px 0 6px}.streakbig b{font-size:56px;line-height:1;color:#ff9600}.streakbig span{font-size:18px;font-weight:800;color:#5b7a83}' +
    '.goal,.qrow{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid #e5e5e5}.goal .gi,.qrow .qi{font-size:26px;flex:none;color:#1f7a8c}.goal .gt,.qrow .qt{flex:1;min-width:0}.goal .gt b,.qrow .qt b{display:block;font-size:15px}' +
    '.goal small,.qrow small{font-size:12px;color:#7a8e96;font-weight:700}.goal .gr,.qrow .qr{font-weight:900;white-space:nowrap;color:#5b7a83}.goal button,.qrow button{padding:8px 12px;min-width:0;white-space:nowrap}.qrow.got{opacity:.6}' +
    '.calhead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px}.calhead h2{margin:0;text-transform:capitalize;font-size:18px}.calhead .backbtn{width:36px;height:36px;font-size:26px}' +
    '.calgrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.calw{font-size:12px;font-weight:800;color:#8aa0a8;text-align:center}' +
    '.cal{display:flex;align-items:center;justify-content:center;aspect-ratio:1/1;border-radius:10px;background:#f1f5f7;color:#6b7f87;font-weight:800;font-size:14px}.cal.e{background:transparent}.cal.on{background:#58cc02;color:#fff}.cal.st{background:#ff9600;color:#fff}.cal.today{outline:3px solid #1f7a8c;outline-offset:1px}' +
    '.cdot{display:inline-block;width:10px;height:10px;border-radius:3px;margin:0 3px 0 8px;vertical-align:middle}.cdot.on{background:#58cc02}.cdot.st{background:#ff9600}' +
    'html.fit,html.fit body{overflow:hidden;overscroll-behavior:none}body.fit .foot{display:none}' +
    '.fit1 .card{padding-top:12px!important;padding-bottom:12px!important}.fit1 .choice{padding-top:10px!important;padding-bottom:10px!important;margin-top:5px!important;margin-bottom:5px!important}' +
    '.fit1 .glyph{font-size:56px!important;line-height:1.1!important;margin:0!important}.fit1 #combo{display:none!important}.fit1 .trace canvas{max-width:230px!important}' +
    '.fit2 .choice{padding-top:7px!important;padding-bottom:7px!important}.fit2 #qTag{display:none!important}.fit2 .fb{padding:8px 10px!important;margin:6px 0!important}.fit2 .why{margin-top:4px!important}.fit2 .lesson-ico{display:none!important}.fit2 .trace canvas{max-width:180px!important}.fit2 .trace .sub{display:none!important}' +
    '.fit3 .choice.x{display:none!important}.fit3 .card{padding-top:8px!important;padding-bottom:8px!important}.fit3 .prof-msg{display:none!important}.fit3 .trace canvas{max-width:140px!important}';
  (document.head || document.body).appendChild(st);
  applyTheme(isDark());
  avatarInit();
  initSober();                                 // emojis restants en tons de gris (les drapeaux gardent leurs couleurs)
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
  $('foot').textContent = app.cfg.name + ' · v' + app.cfg.version; $('foot').dataset.action = 'showRelease';   // toucher la version rouvre les nouveautés
  updSnd();
  loadAvatars().then(() => { repaintAvatars(); if (me()) { checkAlerts(me()); const v = TAB_VIEWS.find(i => !$(i).classList.contains('hidden')); if (v) updTopbar(); } });   // les images des personnages se préparent en arrière-plan
  if (DB.current && me()) goPath(); else goProfiles();
}
