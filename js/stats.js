// Statistiques du joueur : mesure du temps de jeu et du temps de réponse, et calcul du résumé affiché dans le profil.
// Tout est enregistré dans le profil (p.stats) : playMs = temps de jeu actif, quizMs = dont temps passé dans les quiz,
// answers / ansMs = nombre de réponses mesurées et temps cumulé, fastest / slowest = réponses les plus rapide et lente.
// Les mesures démarrent avec la v0.1.25 : les parties plus anciennes n'ont pas de durée.
import { app } from './config.js';
import { me, save } from './store.js';

const $ = id => document.getElementById(id);
const BEAT = 5000, IDLE = 60000, MAXANS = 120000, MINANS = 250;
let lastInput = Date.now(), dirty = false, lastSave = 0, start = 0, lastFb = '', qVisible = false;
const S = p => p.stats || (p.stats = { playMs: 0, quizMs: 0, answers: 0, ansMs: 0, fastest: 0, slowest: 0 });
const inQuiz = () => { const v = $('v-quiz'); return !!v && !v.classList.contains('hidden'); };
const fbState = () => { const f = $('fb'); return f && f.style.display === 'block' ? 'on' : ''; };

function flush(force) { if (dirty && (force || Date.now() - lastSave > 15000)) { dirty = false; lastSave = Date.now(); save(); } }
function beat() {                                           // toutes les 5 s : temps de jeu actif (écran visible, doigt actif dans la dernière minute)
  const p = me(); if (!p || document.hidden || Date.now() - lastInput > IDLE) return;
  const s = S(p); s.playMs += BEAT; if (inQuiz()) s.quizMs += BEAT; dirty = true; flush();
}
function watch() {                                          // pendant un quiz : temps entre l'affichage de la question et la réponse
  const p = me();
  if (!inQuiz() || !p) { qVisible = false; lastFb = ''; return; }
  const fb = fbState();
  if (!qVisible) { qVisible = true; start = Date.now(); lastFb = fb; return; }
  if (fb === lastFb) return;
  lastFb = fb;
  if (!fb) { start = Date.now(); return; }                  // nouvelle question affichée
  const dt = Date.now() - start;
  if (dt >= MINANS && dt <= MAXANS) {
    const s = S(p); s.answers++; s.ansMs += dt; s.fastest = s.fastest ? Math.min(s.fastest, dt) : dt; s.slowest = Math.max(s.slowest, dt); dirty = true; flush();
  }
}
export function initStats() {
  ['pointerdown', 'keydown', 'touchstart', 'scroll'].forEach(e => window.addEventListener(e, () => { lastInput = Date.now(); }, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(true); else { lastInput = Date.now(); if (qVisible) start = Date.now(); } });
  window.addEventListener('pagehide', () => flush(true));
  setInterval(beat, BEAT); setInterval(watch, 300);
}

/* ---------- formats ---------- */
export function fmtDur(ms) {
  const s = Math.round(ms / 1000); if (s < 60) return s + ' s';
  const m = Math.floor(s / 60); if (m < 60) return m + ' min' + (s % 60 && m < 10 ? ' ' + String(s % 60).padStart(2, '0') + ' s' : '');
  const h = Math.floor(m / 60); return h + ' h ' + String(m % 60).padStart(2, '0') + ' min';
}
export const fmtSec = ms => (ms / 1000).toFixed(1).replace('.', ',') + ' s';

/* ---------- résumé ---------- */
export function summary(p) {
  const s = S(p), h = p.history || [], tot = h.reduce((a, x) => a + (x.total || 0), 0), good = h.reduce((a, x) => a + (x.score || 0), 0);
  const days = new Set(h.map(x => x.date).filter(Boolean)).size, decks = {};
  h.forEach(x => { if (x.deck) decks[x.deck] = (decks[x.deck] || 0) + 1; });
  const fav = Object.keys(decks).sort((a, b) => decks[b] - decks[a])[0], fd = fav && app.cfg.decks.find(d => d.id === fav);
  return {
    playMs: s.playMs, quizMs: s.quizMs, answers: s.answers, avgMs: s.answers ? s.ansMs / s.answers : 0, fastest: s.fastest,
    sessions: p.sessions || 0, totalQ: tot, rate: tot ? Math.round(good / tot * 100) : 0, correct: p.totalCorrect || good,
    perfect: p.perfect || 0, bestCombo: p.bestCombo || 0, streak: p.streak || 0, bestStreak: p.bestStreak || 0, days,
    avgQuizMs: s.quizMs && p.sessions ? s.quizMs / p.sessions : 0, fav: fd ? (fd.name === 'Histoire' || !fd.theme ? fd.name : fd.name) : '', favN: fav ? decks[fav] : 0
  };
}
