// Quiz : lancement, affichage, réponses, correction, tracé au doigt et écran de fin.
import { app } from './config.js';
import { me, save, today, dayDiff } from './store.js';
import { judge, pick, shuffle, gain } from './engine.js';
import { checkNew } from './badges.js';
import { skillsOf, skillStats, masteryLevel } from './mastery.js';
import * as audio from './audio.js';
import * as Q from './quests.js';
import * as M from './monthly.js';
import { checkExtra } from './extra-badges.js';
import { ic } from './icons.js';
import {
  $, esc, kh, lvl, ctx, deckQs, catQs, deckOf, themeName, noTrace,
  PC, pathRec, unitComplete, checkAlerts, say, reactAnswer,
  show, toast, fitNow
} from './ui.js';
import { goPath, goTrain, showDash, showTable } from './ui-screens.js';

export let S = null;
let T = null;

export function startPool(deckId, pool, n, cat, meta) {
  meta = meta || {};
  audio.unlock(); audio.snd('click');
  const qs = pick(pool, me().st, n);
  S = { deck: deckId, cat: cat || null, req: n, qs, n: qs.length, pos: 0, score: 0, pts: 0, combo: 0, best: 0, answered: false, origin: meta.origin || 'train', lesson: meta.lesson || null };
  show('v-quiz'); render();
}
export function startQuiz(deckId, n, catId) {
  startPool(deckId, catId ? catQs(deckId, catId) : noTrace(deckQs(deckId)), n, catId, { origin: 'train' });
}
export function startWeak() {
  const p = me(), deckId = ctx.deck, dash = app.dashboards[deckId];
  const st = skillStats(p, deckId), weak = new Set();
  dash.groups.forEach(g => g.items.forEach(it => { if (masteryLevel(st[it.g]) < 3) weak.add(it.g); }));
  const pool = noTrace(deckQs(deckId)).filter(q => skillsOf(q).some(s => weak.has(s)));
  if (pool.length < 3) return toast('Bravo, tout est déjà bien maîtrisé !');
  startPool(deckId, pool, 10, null, { origin: 'dash' });
}
export function practiceSkill(deckId, skill) {
  const pool = deckQs(deckId).filter(q => skillsOf(q).includes(skill));
  if (!pool.length) return toast('Pas encore de question sur cet élément');
  startPool(deckId, pool, Math.min(10, pool.length), null, { origin: 'dash' });
}
export function leaveQuiz() {
  const o = S ? S.origin : 'train'; S = null;
  if (o === 'path') goPath(); else if (o === 'dash') showDash(ctx.deck); else if (o === 'table') showTable(ctx.deck); else goTrain();
}
export function quitQuiz() { if (confirm('Quitter ? La partie ne sera pas comptée.')) leaveQuiz(); }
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
export function choose(b) {
  if (S.answered) return; S.answered = true;
  const q = curQ(), good = b.dataset.ok === '1';
  document.querySelectorAll('.choice').forEach(x => { x.disabled = true; if (x.dataset.ok === '1') x.classList.add('ok'); });
  if (!good) b.classList.add('ko');
  document.querySelectorAll('.choice').forEach(x => { if (x !== b && x.dataset.ok !== '1') x.classList.add('x'); });
  stat(q, good); const m = award(q, good); reactAnswer(good, S.combo);
  showFb(good ? 'good' : 'bad', (good ? m : ic('x', 18) + ' Pas tout à fait. Bonne réponse : <strong class="' + (q.kh ? 'kh' : '') + '">' + esc(q.c[0]) + '</strong>') + '<div class="why">' + esc(q.why) + '</div>');
}
export function check() {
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
export function skip() {
  if (S.answered) return; S.answered = true;
  const q = curQ(); S.combo = 0; stat(q, false); say('profQuiz', 'sad');
  $('answer').disabled = true; $('answer').className = 'answer wrong'; audio.snd('ko');
  showFb('bad', ic('next', 18) + ' Question passée. Réponse attendue : <strong>' + esc(q.show || q.c[0]) + '</strong><div class="why">' + esc(q.why) + '</div>');
}
export function next() { audio.snd('click'); S.pos++; S.pos >= S.n ? finish() : render(); }

/* ---------- exercice de tracé (type « w ») ---------- */
const KH_FONT = '"Khmer Sangam MN","Noto Sans Khmer","Leelawadee UI","Khmer UI",serif';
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
export const traceClear = () => { if (T && !S.answered) { T.strokes = []; paintTrace(); } };
export const traceGuide = () => { if (T && !S.answered) { T.guide = !T.guide; paintTrace(); } };
export const traceOk = () => traceDone(true);
export const traceKo = () => traceDone(false);

function finish() {
  const p = me(), t = today(), sc = app.cfg.scoring, lvBefore = lvl(p);
  let bonus = 0;
  if (S.score === S.n) { bonus = sc.perfectPerQuestion * S.n; p.perfect++; if (S.n >= 8) p.perfectQ = (p.perfectQ || 0) + 1; }
  const total = S.pts + bonus;
  p.points += total; p.sessions++; p.totalCorrect += S.score; p.bestCombo = Math.max(p.bestCombo, S.best);
  const marathon = app.cfg.sessions.find(s => s.marathon);
  if (marathon && S.req >= marathon.n) p.marathons++;
  if (p.lastDay !== t) { p.streak = (p.lastDay && dayDiff(p.lastDay, t) === 1) ? p.streak + 1 : 1; p.lastDay = t; }
  p.bestStreak = Math.max(p.bestStreak, p.streak);
  p.history.push({ date: t, score: S.score, total: S.n, pts: total, deck: S.deck, cat: S.cat });
  Q.track(p, t, { type: 'session', score: S.score, total: S.n, deck: S.deck, best: S.best });
  M.track(p, t, { type: 'session', score: S.score, total: S.n });
  const r = S.score / S.n;
  let lessonMsg = '';
  if (S.lesson) {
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
  checkAlerts(p);
}
