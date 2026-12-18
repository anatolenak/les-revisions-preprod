// Quiz : QCM, saisie, tracé, écoute et reconstruction par tuiles.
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
import { $, esc, kh, lvl, ctx, deckQs, catQs, deckOf, themeName, noTrace, PC, pathRec, unitComplete, checkAlerts, say, reactAnswer, show, toast, fitNow } from './ui.js';
import { goPath, goTrain, showDash, showTable } from './ui-screens.js';
import { mountOrder, mountQuestionAudio, installLessonAudio } from './question-widgets.js';
import { stopRecording } from './khmer-audio.js';
import { mountLocate } from './locate.js';
import { mountKhmerWriting } from './khmer-writing.js';
export let S = null;
let T = null, orderWidget = null, audioWidget = null, mediaReady = true;
function disposeWidgets() { orderWidget?.dispose(); audioWidget?.dispose(); orderWidget = null; audioWidget = null; stopRecording(); }
export function startPool(deckId, pool, n, cat, meta = {}) {
  const qs = pick(pool, me().st, n);
  if (!qs.length) return toast('Aucun exercice disponible.');
  disposeWidgets(); audio.unlock(); audio.snd('click');
  S = { deck: deckId, cat: cat || null, req: n, qs, n: qs.length, pos: 0, score: 0, pts: 0, combo: 0, best: 0, answered: false, origin: meta.origin || 'train', lesson: meta.lesson || null };
  show('v-quiz'); render();
}
export function startQuiz(deckId, n, catId) { startPool(deckId, catId ? catQs(deckId, catId) : noTrace(deckQs(deckId)), n, catId, { origin: 'train' }); }
export function startWeak() {
  const p = me(), deckId = ctx.deck, dash = app.dashboards[deckId];
  if (!dash) return toast('Tableau de bord indisponible.');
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
  disposeWidgets(); const o = S ? S.origin : 'train'; S = null;
  if (o === 'path') goPath(); else if (o === 'dash') showDash(ctx.deck); else if (o === 'table') showTable(ctx.deck); else goTrain();
}
export function quitQuiz() { if (confirm('Quitter ? La partie ne sera pas comptée.')) leaveQuiz(); }
const curQ = () => S.qs[S.pos];
const isKhmerCombination = q => q.deck === 'khmer' && q.t === 'order' && Array.isArray(q.tokens) && q.tokens.some(token => token.includes('◌'));
const isLocate = q => q.deck === 'khmer' && q.exerciseKind === 'locate';
const typeLabel = q => isKhmerCombination(q) ? 'Écriture au clavier khmer' : isLocate(q) ? 'Repérage dans le texte' : q.t === 'match' ? 'Associations' : q.t === 'order' ? 'À reconstruire' : q.audioOnly ? 'Écoute' : q.t === 'm' ? 'Choix multiple' : q.t === 'w' ? 'À tracer' : 'À écrire';
function render() {
  disposeWidgets(); S.answered = false;
  const q = curQ(), dk = deckOf(q.deck), cat = (dk.categories || []).find(c => c.id === S.cat);
  mediaReady = !q.audioOnly;
  $('question').textContent = isKhmerCombination(q) ? q.q.replace(/^Construis /, 'Écris ').replace(/^Reconstruis /, 'Écris ') : q.q;
  $('fill').style.width = (S.pos / S.n * 100) + '%'; $('count').textContent = (S.pos + 1) + ' / ' + S.n;
  $('qPts').innerHTML = ic('star', 15) + ' ' + S.pts;
  $('qTag').innerHTML = esc(dk.icon) + ' ' + esc(themeName(dk)) + (cat ? ' · ' + kh(cat.name) : '') + ' · ' + typeLabel(q);
  $('combo').textContent = isKhmerCombination(q) ? 'Écris la combinaison avec ton clavier khmer.' : isLocate(q) ? 'Clique sur la lettre directement dans le texte.' : q.t === 'match' ? 'Chaque association est corrigée dès que tu choisis la paire.' : q.t === 'order' ? 'Appuie sur les tuiles pour les ajouter ou les retirer.' : q.audioOnly ? 'Écoute avant de répondre.' : q.t === 'w' ? 'Trace avec ton doigt.' : q.t === 'm' ? 'Choisis la bonne réponse.' : (dk.typedHint || 'Écris ta réponse');
  say('profQuiz', 'think');
  const glyph = $('glyph');
  if (!isLocate(q) && q.big && q.t !== 'w' && !q.audioOnly) { glyph.textContent = q.big; glyph.classList.remove('hidden'); } else glyph.classList.add('hidden');
  $('fb').style.display = 'none'; $('next').classList.add('hidden');
  const mc = $('mcq'); mc.replaceChildren();
  $('txt').classList.add('hidden'); $('check').classList.add('hidden'); $('skip').classList.add('hidden');
  if (isKhmerCombination(q)) {
    orderWidget = mountKhmerWriting(mc, q, check, fitNow);
    $('check').classList.remove('hidden'); $('skip').classList.remove('hidden');
  } else if (isLocate(q)) {
    orderWidget = mountLocate(mc, q, good => finishLocate(q, good), fitNow);
    $('skip').classList.remove('hidden');
  } else if (q.t === 'm') {
    shuffle(q.c.map((c, i) => ({ c, ok: i === 0 }))).forEach(o => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'choice' + (q.kh ? ' kh' : ''); b.textContent = o.c;
      b.dataset.ok = o.ok ? '1' : '0'; b.dataset.action = 'choose'; b.disabled = !mediaReady; mc.appendChild(b);
    });
  } else if ((q.t === 'order' || q.t === 'match')) {
    orderWidget = mountOrder(mc, q, result => {
      fitNow();
      if (q.t === 'match' && result?.complete) finishMatching(q, result.good);
    });
    if (q.t !== 'match') $('check').classList.remove('hidden');
    $('skip').classList.remove('hidden');
  } else if (q.t === 'w') renderTrace(q);
  else {
    $('txt').classList.remove('hidden'); const input = $('answer'); input.value = ''; input.disabled = false; input.className = 'answer';
    $('check').classList.remove('hidden'); $('skip').classList.remove('hidden');
    setTimeout(() => { if (S && curQ() === q && !S.answered) input.focus(); }, 50);
  }
  if (q.audio) audioWidget = mountQuestionAudio(mc, q, {
    onReady: () => { if (!S || curQ() !== q || S.answered) return; mediaReady = true; mc.querySelectorAll('.choice').forEach(b => b.disabled = false); },
    onUnavailable: () => { if (!S || curQ() !== q || S.answered || !q.audioOnly) return; mediaReady = false; mc.querySelectorAll('.choice').forEach(b => b.disabled = true); }
  });
  fitNow();
}
function stat(q, ok) { const s = me().st[q.id] || (me().st[q.id] = { ok: 0, ko: 0 }); ok ? s.ok++ : s.ko++; }
function award(q, good, kind) {
  let msg = '';
  if (good) {
    S.score++; S.combo++; S.best = Math.max(S.best, S.combo);
    const g = gain(app.cfg.scoring, q, S.combo); S.pts += g.total;
    msg = ic('check', 18) + ' Bravo ! +' + g.total + ' points' + (g.bonus ? ' (combo)' : ''); audio.snd(g.bonus ? 'combo' : 'ok');
  } else { S.combo = 0; audio.snd(kind === 'accent' ? 'warn' : 'ko'); }
  $('qPts').innerHTML = ic('star', 15) + ' ' + S.pts; return msg;
}
function showFb(cls, html) {
  const f = $('fb'); f.className = 'fb ' + cls; f.style.display = 'block'; f.innerHTML = html;
  $('check').classList.add('hidden'); $('skip').classList.add('hidden'); $('next').classList.remove('hidden'); $('next').focus(); fitNow();
}
export function choose(b) {
  if (!S || S.answered || !mediaReady) return;
  S.answered = true; stopRecording(); const q = curQ(), good = b.dataset.ok === '1';
  document.querySelectorAll('.choice').forEach(x => { x.disabled = true; if (x.dataset.ok === '1') x.classList.add('ok'); else if (x !== b) x.classList.add('x'); });
  if (!good) b.classList.add('ko'); stat(q, good); const msg = award(q, good); reactAnswer(good, S.combo);
  showFb(good ? 'good' : 'bad', (good ? msg : 'Bonne réponse : <strong>' + esc(q.c[0]) + '</strong>') + '<div class="why">' + esc(explanation(q)) + '</div>');
}
function explanation(q) { return isKhmerCombination(q) ? 'La consonne et le signe vocalique s’écrivent ensemble : ' + q.show + '.' : q.why || ''; }
function finishMatching(q, good) {
  if (!S || curQ() !== q || S.answered) return;
  S.answered = true; orderWidget.lock(); stopRecording(); stat(q, good);
  const msg = award(q, good); reactAnswer(good, S.combo);
  showFb(good ? 'good' : 'bad', (good ? msg : 'Toutes les paires sont trouvées, après correction. Cette question est à revoir.') + '<div class="why">' + esc(explanation(q)) + '</div>');
}
function finishLocate(q, good) {
  if (!S || curQ() !== q || S.answered) return;
  S.answered = true; stopRecording(); stat(q, good);
  const msg = award(q, good); reactAnswer(good, S.combo);
  showFb(good ? 'good' : 'bad', (good ? msg : 'Toutes les occurrences sont trouvées, après correction. Cette question est à revoir.') + '<div class="why">' + esc(explanation(q)) + '</div>');
}
export function check() {
  if (!S || S.answered || !mediaReady) return;
  const q = curQ();
  if (isLocate(q)) return;
  if ((q.t === 'order' || q.t === 'match')) {
    const good = orderWidget?.check(); if (good == null) { orderWidget?.focus?.(); return toast(isKhmerCombination(q) ? 'Termine la saisie de la combinaison en khmer.' : q.t === 'match' ? 'Associe toutes les paires et écoute les sons proposés.' : 'Ajoute au moins une tuile.'); }
    S.answered = true; orderWidget.lock(); stopRecording(); stat(q, good); const msg = award(q, good); reactAnswer(good, S.combo);
    return showFb(good ? 'good' : 'bad', (good ? msg : 'Réponse attendue : <strong class="kh">' + esc(q.show || q.orders[0].join(q.joiner ?? '')) + '</strong>') + '<div class="why">' + esc(explanation(q)) + '</div>');
  }
  const input = $('answer'); if (!input.value.trim()) return input.focus();
  const r = judge(input.value, q.a); S.answered = true; input.disabled = true;
  const good = r === 'ok'; input.className = 'answer ' + (good ? 'correct' : 'wrong'); stat(q, good);
  const msg = award(q, good, r); reactAnswer(good, S.combo);
  showFb(good ? 'good' : r === 'accent' ? 'warn' : 'bad', (good ? msg : (r === 'accent' ? 'Attention aux accents : ' : 'Réponse attendue : ') + '<strong>' + esc(q.show) + '</strong>') + '<div class="why">' + esc(explanation(q)) + '</div>');
}
export function skip() {
  if (!S || S.answered) return;
  S.answered = true; stopRecording(); orderWidget?.lock(); const q = curQ(); S.combo = 0; stat(q, false);
  $('answer').disabled = true; audio.snd('ko');
  showFb('bad', 'Question passée. Réponse attendue : <strong>' + esc(q.show || q.c?.[0] || q.orders?.[0]?.join(q.joiner ?? '') || '') + '</strong><div class="why">' + esc(explanation(q)) + '</div>');
}
export function next() { if (!S || !S.answered) return; disposeWidgets(); audio.snd('click'); S.pos++; S.pos >= S.n ? finish() : render(); }
const KH_FONT = '"Khmer Sangam MN","Noto Sans Khmer","Leelawadee UI","Khmer UI",serif';
function renderTrace(q) {
  const wrap = document.createElement('div'); wrap.className = 'trace';
  wrap.innerHTML = '<canvas id="tc" width="320" height="320"></canvas><div class="row center"><button class="s" data-action="traceClear">Effacer</button><button class="s" data-action="traceGuide">Modèle</button></div><p class="sub small center">Entraînement au tracé : auto-évaluation, sans reconnaissance automatique.</p><div class="row" id="traceBtns"><button class="p grow" data-action="traceOk">Je l\'ai réussi</button><button class="s grow" data-action="traceKo">À revoir</button></div>';
  $('mcq').appendChild(wrap); const cv = $('tc'); cv.style.touchAction = 'none';
  T = { q, guide: true, strokes: [], cur: null, cv, c: cv.getContext('2d') };
  const point = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX-r.left)*320/r.width, y:(e.clientY-r.top)*320/r.height }; };
  cv.addEventListener('pointerdown', e => { if (S.answered) return; e.preventDefault(); cv.setPointerCapture?.(e.pointerId); T.cur = [point(e)]; T.strokes.push(T.cur); paintTrace(); });
  cv.addEventListener('pointermove', e => { if (!T.cur || S.answered) return; e.preventDefault(); T.cur.push(point(e)); paintTrace(); });
  ['pointerup','pointercancel','lostpointercapture'].forEach(name => cv.addEventListener(name, () => { T.cur = null; })); paintTrace();
}
function paintTrace() {
  const { c, q, strokes, guide } = T, W=320; c.clearRect(0,0,W,W); c.fillStyle='#fff'; c.fillRect(0,0,W,W);
  c.strokeStyle='#e3eaee'; c.lineWidth=1; c.beginPath(); c.moveTo(160,8); c.lineTo(160,312); c.moveTo(8,160); c.lineTo(312,160); c.stroke();
  if (guide) { c.font=(q.big.length>1?150:220)+'px '+KH_FONT; c.fillStyle='rgba(0,0,0,.13)'; c.textAlign='center'; c.textBaseline='middle'; c.fillText(q.big,160,170); }
  c.strokeStyle='#1f7a8c'; c.fillStyle='#1f7a8c'; c.lineWidth=10; c.lineCap='round'; c.lineJoin='round';
  strokes.forEach(s => { c.beginPath(); if(s.length===1){c.arc(s[0].x,s[0].y,5,0,7);c.fill();}else{s.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.stroke();} });
}
function traceDone(ok) {
  if (!S || S.answered || !T) return; if (ok && !T.strokes.length) return toast('Trace d’abord le caractère.');
  S.answered=true; T.cur=null; const q=curQ(); stat(q,ok); const msg=award(q,ok); reactAnswer(ok,S.combo);
  T.guide=true; paintTrace(); $('traceBtns').classList.add('hidden'); showFb(ok?'good':'bad',(ok?msg:'À revoir : '+esc(q.big))+'<div class="why">'+esc(explanation(q))+'</div>');
}
export const traceClear=()=>{if(T && S && !S.answered){T.strokes=[];paintTrace();}};
export const traceGuide=()=>{if(T && S && !S.answered){T.guide=!T.guide;paintTrace();}};
export const traceOk=()=>traceDone(true);
export const traceKo=()=>traceDone(false);
function finish() {
  disposeWidgets(); const p=me(), t=today(), sc=app.cfg.scoring;
  let bonus=0; if(S.score===S.n){bonus=sc.perfectPerQuestion*S.n;p.perfect++;if(S.n>=8)p.perfectQ=(p.perfectQ||0)+1;}
  const total=S.pts+bonus; p.points+=total;p.sessions++;p.totalCorrect+=S.score;p.bestCombo=Math.max(p.bestCombo,S.best);
  const marathon=app.cfg.sessions.find(s=>s.marathon);if(marathon && S.req>=marathon.n)p.marathons++;
  if(p.lastDay!==t){p.streak=(p.lastDay && dayDiff(p.lastDay,t)===1)?p.streak+1:1;p.lastDay=t;}p.bestStreak=Math.max(p.bestStreak,p.streak);
  p.history.push({date:t,score:S.score,total:S.n,pts:total,deck:S.deck,cat:S.cat});
  Q.track(p,t,{type:'session',score:S.score,total:S.n,deck:S.deck,best:S.best});M.track(p,t,{type:'session',score:S.score,total:S.n});
  const r=S.score/S.n;let lessonMsg='';
  if(S.lesson){
    const cfg=PC(),rec=pathRec(p,S.deck),key=S.lesson.cat+':'+S.lesson.i,was=unitComplete(p,S.deck,S.lesson.cat);
    const stars=r<cfg.passScore?0:r===1?3:r>=.8?2:1,old=(rec.l[key]||{}).stars||0;
    rec.l[key]={stars:Math.max(stars,old),best:Math.max(S.score,(rec.l[key]||{}).best||0)};
    lessonMsg=stars?'<p>Quiz validé : '+ '★'.repeat(stars)+'☆'.repeat(3-stars)+'</p>':'<p>Il faut au moins '+Math.round(cfg.passScore*100)+' % pour valider le quiz.</p>';
    if(!was && unitComplete(p,S.deck,S.lesson.cat))lessonMsg+='<p>Unité terminée ! Un coffre t’attend.</p>';
  }
  checkNew(p);checkExtra(p);save();
  $('eEmoji').innerHTML=ic(r===1?'trophy':r>=.7?'sparkle':r>=.5?'target':'book',56);
  $('eTitle').textContent=r===1?'Sans faute !':r>=.7?'Bien joué !':r>=.5?'Pas mal !':'Continue, tu progresses !';
  $('eScore').textContent='Score : '+S.score+' / '+S.n;
  $('ePts').innerHTML=ic('star',16)+' +'+total+' points'+(bonus?' (dont +'+bonus+' bonus sans faute)':'')+'<br>Série : '+p.streak+' jour'+(p.streak>1?'s':'');
  $('eNew').innerHTML=lessonMsg;show('v-end');audio.snd('win');checkAlerts(p);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installLessonAudio, { once: true });
else queueMicrotask(installLessonAudio);
