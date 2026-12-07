// Parcours, leçons, choix du cours, apprendre, quêtes/série, tableaux, badges, profil, récompenses et sauvegarde.
import { app } from './config.js';
import * as store from './store.js';
import { me, save, today } from './store.js';
import { MASTERY, groupLevels } from './mastery.js';
import * as audio from './audio.js';
import { DECOR_SETS } from './decors.js';
import * as Q from './quests.js';
import * as M from './monthly.js';
import { checkExtra } from './extra-badges.js';
import { ic } from './icons.js';
import { notify } from './notify.js';
import { startPool } from './ui-quiz.js';
import {
  $, esc, kh, md, lvl, ctx, deckQs, catQs, deckOf, subjectQs, subjectOf, done, decksOfLevel,
  themeName, progressTxt, noTrace, PC, pathRec, lessonsOf, unitComplete, buildUnits,
  curDeckId, lessonDoc, say, show, toast, fitNow, updTopbar, card, allBadges,
  avHtml, maybeRelease, goProfiles, updThemeBtn, affordable
} from './ui.js';

let LS = null, TBL = null, QM = null;

/* ---------- onglet PARCOURS ---------- */
const XS = [0, 46, 70, 46, 0, -46, -70, -46];
function nodeHtml(kind, state, k, attrs, icon, label, stars, bubbleTxt) {
  const bubble = state === 'cur' ? `<div class="bubble">${bubbleTxt || 'COMMENCER'}</div>` : '';
  const st = stars != null ? `<div class="stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>` : '';
  return `<div class="node-row${state === 'cur' ? ' curRow' : ''}"><div class="node-wrap" style="transform:translateX(${XS[k % XS.length]}px)">${bubble}` +
    `<button class="node ${kind === 'read' ? 'read ' : ''}${state}" data-action="openNode" data-kind="${kind}" data-state="${state}" ${attrs} aria-label="${esc(label)}">${ic(icon, 30)}</button>` +
    `<div class="ncap">${esc(label)}</div>${st}</div></div>`;
}
function setBanner(unit, name) { $('banUnit').textContent = unit; $('banName').innerHTML = kh(name); }
function renderPath() {
  const p = me(), deckId = curDeckId(), d = deckOf(deckId), units = buildUnits(p, deckId), title = d.subject ? d.name + ' · ' + themeName(d) : d.name;
  const chs = d.chapters || [];
  let k = 0, html = '', firstLabel = '';
  units.forEach((u, n) => {
    const ci = chs.findIndex(c => c.id === u.cat.ch), ch = ci >= 0 ? chs[ci] : null;
    const label = ch ? 'CHAPITRE ' + (ci + 1) + ' · ' + ch.name : 'UNITÉ ' + (n + 1) + ' · ' + title;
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
export function updBanner() {
  const v = $('v-path'); if (!v || v.classList.contains('hidden')) return;
  const seps = Array.from(document.querySelectorAll('.unit-sep')); if (!seps.length) return;
  let a = seps[0];
  seps.forEach(s => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.5) a = s; });
  setBanner(a.dataset.unit, a.dataset.name);
}
export function goPath() {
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
export function openNode(el) {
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
export function lessonNext() {
  if (LS.i < LS.doc.slides.length - 1) { LS.i++; return renderSlide(); }
  const p = me(), rec = pathRec(p, LS.deck), first = !rec.r[LS.cat];
  rec.r[LS.cat] = 1; Q.track(p, today(), { type: 'lesson' }); M.track(p, today(), { type: 'lesson' }); checkExtra(p);
  if (first) { const b = PC().lessonPoints; p.points += b; audio.snd('badge'); toast('Leçon terminée : +' + b + ' points'); } else audio.snd('ok');
  save(); LS = null; goPath();
}
export function lessonPrev() { if (LS && LS.i > 0) { LS.i--; renderSlide(); } }
export function closeLesson() { LS = null; goPath(); }

/* ---------- choix du cours ---------- */
const sectionOfLevel = lid => app.cfg.sections.find(s => s.levels.includes(lid));
const curSectionId = () => { const d = deckOf(curDeckId()), s = d && sectionOfLevel(d.level); return s ? s.id : ''; };
function sectionEntries(sec) {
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
export function showCourses(from) {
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
export function showSection(secId) {
  const p = me(), sec = app.cfg.sections.find(s => s.id === secId), cur = curDeckId();
  if (!sec) return showCourses(ctx.from);
  const entries = sectionEntries(sec);
  if (entries.length === 1 && entries[0].type === 'deck') return pickCourse(entries[0].id);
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
export function showThemes(subjectId) {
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
export function pickCourse(id) { const p = me(); p.course = id; save(); ctx.deck = id; ctx.from === 'train' ? goTrain() : goPath(); }
export const leaveCourses = () => ctx.from === 'train' ? goTrain() : goPath();

/* ---------- onglet APPRENDRE ---------- */
export function goTrain() {
  const p = me(), id = curDeckId(), d = deckOf(id); ctx.deck = id; ctx.from = 'train';
  const qs = deckQs(id), dn = done(p, qs), chs = d.chapters || [];
  $('trCourse').textContent = d.icon + ' ' + themeName(d) + ' ▾'; $('trCourse').dataset.action = 'toggleCourseMenu';
  $('trBar').style.width = (qs.length ? Math.round(dn / qs.length * 100) : 0) + '%';
  $('trProg').textContent = progressTxt(p, qs);
  $('trDash').innerHTML = (d.dashboard ? `<button class="p full" data-action="showDash" data-arg="${d.id}">Tableau de bord</button>` : '') +
    (d.table ? `<button class="p full" data-action="showTable" data-arg="${d.id}">${d.id === 'khmer' ? 'Tableau des lettres' : 'Tableau des conversions'}</button>` : '');
  $('trSessions').innerHTML = app.cfg.sessions.map(s =>
    `<button class="${s.primary ? 'p' : 's'} full" data-action="startQuiz" data-deck="${d.id}" data-n="${s.n}">${s.primary ? ic('play', 16) + ' ' : ''}${esc(s.label.replace(/^▶\s*/, ''))}</button>`).join('');
  let html = '', last = null;
  (d.categories || []).forEach(c => {
    if (chs.length && c.ch !== last) {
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
function reward(txt, before, again) {
  const p = me(); checkExtra(p); save();
  notify({ kind: 'reward', icon: 'gift', title: 'Récompense récupérée', text: txt });
  if (lvl(p) > before) audio.snd('badge');
  again(); updTopbar();
}
export function buildQuestScreens() {
  const vq = $('v-quests'); if (!vq || $('v-streak')) return;
  vq.innerHTML = '<div class="card"><h1>Quêtes</h1><h2>De la semaine</h2><p class="sub small" id="qsInfo"></p><div id="qsList"></div><div id="qsBonus"></div></div>' +
    '<div class="card"><h2>Du mois</h2><p class="sub small" id="qsMInfo"></p><div id="qsMList"></div><div id="qsMBonus"></div></div>';
  const vs = document.createElement('div'); vs.id = 'v-streak'; vs.className = 'hidden'; vq.after(vs);
  vs.innerHTML = '<div class="card" id="qsStreak"></div>' +
    '<div class="card"><div class="calhead"><button class="backbtn" data-action="calPrev" aria-label="Mois précédent">‹</button><h2 id="calTitle"></h2><button class="backbtn" data-action="calNext" aria-label="Mois suivant">›</button></div><div class="calgrid" id="calGrid"></div><p class="sub small" id="calNote"></p></div>';
}
export function showQuests() { renderQuests(); show('v-quests'); }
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
export function showStreak() { const d = new Date(); QM = { y: d.getFullYear(), m: d.getMonth() }; renderStreak(); show('v-streak'); }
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
export function calMove(delta) { const d = new Date(QM.y, QM.m + delta, 1); QM = { y: d.getFullYear(), m: d.getMonth() }; renderCal(); }
export function questClaim(id) { const p = me(), b = lvl(p), n = Q.claimQuest(p, today(), id); if (n) { audio.snd('coin'); reward('Quête de la semaine : +' + n + ' points', b, renderQuests); } }
export function bonusClaim() { const p = me(), b = lvl(p), n = Q.claimBonus(p, today()); if (n) { audio.snd('win'); reward('Bonus de la semaine : +' + n + ' points', b, renderQuests); } }
export function monthClaim(id) { const p = me(), b = lvl(p), n = M.claimMonthly(p, today(), id); if (n) { audio.snd('coin'); reward('Quête du mois : +' + n + ' points', b, renderQuests); } }
export function monthBonusClaim() { const p = me(), b = lvl(p), n = M.claimMonthBonus(p, today()); if (n) { audio.snd('win'); reward('Bonus du mois : +' + n + ' points', b, renderQuests); } }
export function goalClaim(d) { const p = me(), b = lvl(p), n = Q.claimGoal(p, today(), d); if (n) { audio.snd('coin'); reward('Objectif de série ' + d + ' jours : +' + n + ' points', b, renderStreak); } }

/* ---------- tableau de bord ---------- */
export function showDash(deckId) {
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

/* ---------- tableau des lettres ---------- */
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
function itemLevel(p, qs) {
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
    let url = d.table.startsWith('data/')
      ? d.table
      : (d.table.includes('/') ? 'data/decks/' + d.table : 'data/tables/' + d.table);
    let res = await fetch(url, { cache: 'no-cache' });
    // Ancien chemin du khmer : data/decks/khmer/... → nouveau chemin data/decks/tous/khmer/...
    if (!res.ok && url.includes('data/decks/khmer/')) {
      url = url.replace('data/decks/khmer/', 'data/decks/tous/khmer/');
      res = await fetch(url, { cache: 'no-cache' });
    }
    if (!res.ok) return null;
    app.tables[d.id] = await res.json();
  }
  return app.tables[d.id];
}
export async function showTable(deckId) {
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
export function practiceItem(gi, ii) {
  const it = TBL && TBL.groups[gi] && TBL.groups[gi].items[ii]; if (!it || it.empty) return;
  if (!it.qs.length) return toast('Pas encore de question sur cet élément');
  startPool(TBL.deckId, it.qs, Math.min(10, it.qs.length), null, { origin: 'table' });
}
export function startWeakTable() {
  if (!TBL) return;
  const seen = new Set(), pool = [];
  TBL.groups.forEach(g => g.items.forEach(it => { if (it.level === 1 || it.level === 2) it.qs.forEach(q => { if (!seen.has(q.id) && q.t !== 'w') { seen.add(q.id); pool.push(q); } }); }));
  if (pool.length < 3) return toast('Rien à revoir pour l\'instant, continue à apprendre !');
  startPool(TBL.deckId, pool, 10, null, { origin: 'table' });
}

/* ---------- badges, profil, récompenses ---------- */
export function showBadges() {
  const p = me(), list = allBadges();
  p.bdgSeen = p.badges.length; save();
  $('bSub').textContent = p.badges.length + ' / ' + list.length + ' débloqués';
  $('bList').innerHTML = list.map(b =>
    `<div class="badge${p.badges.includes(b.id) ? ' on' : ''}">` +
    `<div class="ic">${b.icon}</div><b>${esc(b.name)}</b><small>${esc(b.desc)}</small></div>`).join('');
  show('v-badges');
}
export function showProfile() {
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
export function showRewards() {
  const p = me(), bal = p.points - p.spent;
  p.rwSeen = affordable(p).map(r => r.id); save();
  $('rBal').textContent = 'Ton solde : ' + bal + ' points (tes points totaux et ton niveau ne baissent pas).';
  p.rewards.sort((a, b) => a.cost - b.cost);
  $('rList').innerHTML = p.rewards.map(r => `<div class="rw"><span>${ic('gift', 16)} ${esc(r.name)}<br><small>${r.cost} points</small></span><div class="row"><button class="p" data-action="claim" data-id="${esc(r.id)}" ${bal < r.cost ? 'disabled' : ''}>Échanger</button><button class="s" data-action="delReward" data-id="${esc(r.id)}" aria-label="Supprimer">${ic('trash', 16)}</button></div></div>`).join('');
  $('rHist').innerHTML = p.claimed.length ? p.claimed.slice().reverse().map(c => c.date + ' · ' + esc(c.name) + ' (−' + c.cost + ')').join('<br>') : 'Aucun échange pour l\'instant.';
  show('v-rewards');
}
export function claim(id) {
  const p = me(), r = p.rewards.find(x => x.id === id);
  if (!r || p.points - p.spent < r.cost) return;
  if (!confirm('Échanger ' + r.cost + ' points contre « ' + r.name + ' » ?')) return;
  p.spent += r.cost; p.claimed.push({ name: r.name, cost: r.cost, date: today() }); save();
  audio.snd('coin'); notify({ kind: 'reward', icon: 'gift', title: 'Récompense obtenue', text: r.name }); showRewards();
}
export function addReward() {
  const p = me(), n = $('rName').value.trim(), c = parseInt($('rCost').value, 10);
  if (!n || !c || c < 10) return toast('Nom et coût (≥ 10) requis');
  p.rewards.push({ id: 'r' + Date.now(), name: n, cost: c });
  $('rName').value = ''; $('rCost').value = ''; save(); showRewards();
}

/* ---------- sauvegarde ---------- */
export async function exportFile() {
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
export async function exportCopy() {
  const txt = store.payload();
  try { await navigator.clipboard.writeText(txt); toast('Code copié (colle-le dans une note)'); }
  catch (e) { $('impBox').classList.remove('hidden'); $('impText').value = txt; toast('Copie manuelle : sélectionne le texte ci-dessous'); }
}
export function importText(t) {
  const r = store.parseImport(t);
  if (r.error) return toast(r.error);
  if (!confirm('Importer ' + r.profiles.length + ' profil(s) ?')) return;
  const m = store.mergeProfiles(r.profiles);
  toast('Import terminé : ' + m.add + ' ajouté(s), ' + m.upd + ' mis à jour');
  $('impText').value = ''; $('impBox').classList.add('hidden'); goProfiles();
}
