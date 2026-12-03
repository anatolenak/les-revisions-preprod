// Professeur flottant : visible sur tous les écrans, on peut le déplacer avec le doigt. Un toucher le fait parler (message adapté à
// l'écran en cours) ; un second toucher ferme la bulle. Pendant les quiz il parle tout seul, commente les réponses et taquine un peu.
// Image : planche d'expressions config.json → avatar.sheet (3 colonnes × 2 lignes). Si elle est introuvable, une icône prend sa place.
// Réglages : config.json → professor { idleMin, idleMax (secondes entre deux remarques pendant un quiz), reactChance (0 à 1) }.
import { app } from './config.js';
import { me } from './store.js';
import { ic } from './icons.js';

const $ = id => document.getElementById(id);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const txt = id => { const e = $(id); return e ? e.textContent.trim() : ''; };
const S0 = { sheet: 'assets/prof-sheet.png', cols: 3, rows: 2, zoom: 1.08, shiftY: 0, size: 72, states: { think: [0, 0], good: [1, 0], great: [2, 0], bad: [0, 1], sad: [1, 1], wow: [2, 1] } };
const cfg = () => ({ ...S0, ...(app.cfg.avatar || {}), size: S0.size, states: { ...S0.states, ...((app.cfg.avatar || {}).states || {}) } });
const opt = () => ({ idleMin: 15, idleMax: 28, reactChance: 0.7, ...(app.cfg.professor || {}) });
const QUIZ_LIKE = ['v-quiz', 'v-lesson', 'v-end'];
let el, body, img, bub, IM = null, imgOk = false, view = '', lastQ = '', lastFb = '', hideT = null, idleT = null, taps = [], seen = new Set(), mood = 'think';

/* ---------- messages (état, texte) ---------- */
const who = () => { const p = me(); return p && p.name ? p.name : ''; };
const ratio = s => { const m = /(\d+)\s*\/\s*(\d+)/.exec(s || ''); return m ? [+m[1], +m[2]] : null; };
const TEASE = [
  ['think', 'Tic tac tic tac… tu réfléchis ou tu dors ?'], ['think', 'Je connais la réponse… mais je ne dirai rien !'],
  ['think', 'Tu es sûr de toi ? Moi, je douterais.'], ['wow', 'Allez, un peu de nerf !'],
  ['think', 'Ne regarde pas le plafond, la réponse n\'y est pas.'], ['think', 'Mon grand-père répondrait plus vite que toi !'],
  ['sad', 'Hmm, celle-là est vicieuse… ou pas.'], ['think', 'Tu hésites ? Moi aussi… Ah non, moi je sais.'], ['good', 'Respire, lis bien la question.']
];
const GOOD = [['good', 'Pff, chanceux !'], ['great', 'Bravo… j\'allais le dire !'], ['good', 'Pas mal du tout.'], ['wow', 'Tu as triché ? Non ? Alors bravo !'], ['great', 'Exact ! Tu me fais presque de la concurrence.']];
const BAD = [['bad', 'Aïe ! Même moi je l\'aurais su.'], ['sad', 'Raté ! Lis bien la correction.'], ['bad', 'Je ne dis rien… mais j\'ai tout vu.'], ['sad', 'Pas grave, on ne retient bien que ses erreurs.'], ['think', 'Tu l\'avais sur le bout de la langue, hein ?']];
const GRUMPY = [['bad', 'Aïe ! Arrête de me tapoter !'], ['sad', 'Je ne suis pas un bouton… doucement !'], ['wow', 'Encore ?! J\'ai le tournis !'], ['bad', 'Si tu continues, je me mets en grève.']];
const MSG = {
  'v-path': () => { const b = txt('banName'); return [b ? ['good', 'On continue avec « ' + b + ' » ' + (who() ? who() + ' ' : '') + '?'] : ['good', 'Prêt pour une leçon ?'], ['think', 'Une leçon par jour et ton cerveau dit merci.'], ['good', 'Touche le rond qui brille pour continuer.'], ['wow', 'Un coffre t\'attend à la fin de chaque unité…']]; },
  'v-train': () => [['good', 'Choisis une unité à jouer, ou tente un marathon… si tu l\'oses !'], ['think', 'Touche le nom du cours en haut pour en changer.'], ['wow', 'Plus tu t\'entraînes, plus les barres se remplissent.']],
  'v-feed': () => { const p = me(), h = p && p.history && p.history[p.history.length - 1]; const r = h ? h.score / h.total : null;
    return [h ? (r >= 1 ? ['great', 'Dernier quiz : sans faute ! Je suis fier de toi.'] : r >= .7 ? ['good', 'Dernier quiz : ' + h.score + ' sur ' + h.total + '. Bien joué.'] : ['think', 'Dernier quiz : ' + h.score + ' sur ' + h.total + '. On peut faire mieux !']) : ['good', 'Ici, tu retrouveras toute ton activité.'], ['wow', 'Tout est là : quiz, badges, niveaux… Tu as bien bossé.']]; },
  'v-quests': () => { const n = document.querySelectorAll('#v-quests button[data-action$=Claim]').length;
    return [n ? ['wow', 'Tu as ' + n + ' quête' + (n > 1 ? 's' : '') + ' à encaisser. Vas-y !'] : ['think', 'Pas de quête à encaisser… va jouer un peu !'], ['good', 'Les quêtes du mois rapportent gros.']]; },
  'v-streak': () => { const s = txt('qsStreak') ? (document.querySelector('#qsStreak .streakbig b') || {}).textContent : ''; return [s && +s > 0 ? ['great', 'Série de ' + s + ' jour' + (+s > 1 ? 's' : '') + ' ! Ne la casse pas.'] : ['think', 'Joue aujourd\'hui pour lancer une série.'], ['good', 'Chaque jour compte, même 5 minutes.']]; },
  'v-badges': () => [['good', 'Badges : ' + (txt('bSub') || 'regarde lesquels te manquent') + '.'], ['wow', 'Touche un badge grisé pour voir comment l\'obtenir.']],
  'v-rewards': () => [['good', txt('rBal') ? txt('rBal').split('(')[0] : 'Échange tes points contre des récompenses.'], ['wow', 'Tu peux ajouter tes propres récompenses en bas.']],
  'v-profile': () => [['good', (txt('pfLvl') || 'Voici ton profil') + '. Pas mal !'], ['think', 'Touche ton portrait pour changer de personnage.']],
  'v-lesson': () => { const h = txt('lsH'); return [h ? ['good', 'Retiens bien : « ' + h + ' ».'] : ['good', 'Lis tranquillement, le quiz vient après.'], ['think', 'Pas de panique, tu peux revenir en arrière.']]; },
  'v-end': () => { const r = ratio(txt('eScore')); return [!r ? ['good', 'Bien joué !'] : r[0] === r[1] ? ['great', 'Sans faute ! Je n\'ai rien à dire… c\'est rare.'] : r[0] / r[1] >= .7 ? ['good', r[0] + ' sur ' + r[1] + ' : très bien !'] : ['think', r[0] + ' sur ' + r[1] + '. On refait un tour ?']]; },
  'v-courses': () => [['think', 'Choisis ton niveau, puis ton cours.']],
  'v-avatar': () => [['wow', 'Choisis ton personnage ! Les cadenas se débloquent en progressant.']],
  'v-new': () => [['good', 'Un prénom, un personnage, et on y va !']],
  'v-profiles': () => [['good', 'Qui joue aujourd\'hui ?'], ['wow', 'Touche ton prénom pour commencer.']],
  'v-dash': () => [['think', 'Touche une case pour t\'entraîner sur ce point.']],
  'v-table': () => [['think', 'Touche une lettre pour t\'entraîner. Les couleurs montrent ce que tu sais.']],
  'v-quiz': () => TEASE
};
const pickFor = v => { const f = MSG[v]; const list = f ? f() : [['good', 'Je suis là si tu as besoin de moi !']]; return rnd(list); };

/* ---------- affichage ---------- */
function paint(state) {
  mood = state || mood;
  if (!imgOk) return;
  const a = cfg(), [c, r] = a.states[mood] || a.states.think, H = a.size;
  const cw = IM.naturalWidth / a.cols, ch = IM.naturalHeight / a.rows, sc = H * a.zoom / ch, W = Math.round(cw * H / ch);
  Object.assign(img.style, {
    width: W + 'px', height: H + 'px', backgroundImage: 'url("' + a.sheet + '")',
    backgroundSize: (IM.naturalWidth * sc) + 'px ' + (IM.naturalHeight * sc) + 'px',
    backgroundPosition: (W / 2 - (c + .5) * cw * sc) + 'px ' + (H / 2 - (r + .5) * ch * sc + (a.shiftY || 0)) + 'px'
  });
}
function placeBubble() {
  const r = el.getBoundingClientRect(), left = (r.left + r.width / 2) > innerWidth / 2;
  bub.classList.toggle('l', left); bub.classList.toggle('r', !left);
  bub.style.transform = 'translateY(-50%)';
  const b = bub.getBoundingClientRect(), top = b.top, bot = b.bottom; let dy = 0;
  if (top < 8) dy = 8 - top; else if (bot > innerHeight - 8) dy = innerHeight - 8 - bot;
  bub.style.transform = 'translateY(calc(-50% + ' + dy + 'px))';
}
function say(state, text, ms) {
  clearTimeout(hideT); paint(state);
  bub.textContent = text; bub.classList.remove('hidden');
  bub.className = 'pbub ' + (state === 'think' ? 'think' : state === 'great' || state === 'wow' ? 'shout' : 'say');
  placeBubble();
  body.classList.remove('pop'); void body.offsetWidth; body.classList.add('pop');
  hideT = setTimeout(hide, ms || (view === 'v-quiz' ? 6500 : 9000));
}
function hide() { clearTimeout(hideT); bub.classList.add('hidden'); }
const speaking = () => !bub.classList.contains('hidden');
function tap() {
  if (speaking()) { hide(); return; }                                        // bulle ouverte : un toucher la ferme
  const now = Date.now(); taps = taps.filter(t => now - t < 8000); taps.push(now);
  if (taps.length >= 4) { const g = rnd(GRUMPY); say(g[0], g[1], 4500); taps = []; return; }   // trop de chatouilles : il râle
  const m = pickFor(view); say(m[0], m[1]);
}

/* ---------- position ---------- */
const group = () => QUIZ_LIKE.includes(view) ? 'quiz' : ($('tabbar') && !$('tabbar').classList.contains('hidden') ? 'tab' : 'free');
const KEY = g => 'anatole-prof-' + g;
function applyPos() {
  const g = group(); el.className = 'prof g-' + g + (el.dataset.ready ? ' ready' : '');
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY(g)) || 'null'); } catch (e) { /* ignoré */ }
  if (s) {
    const w = el.offsetWidth || 60, h = el.offsetHeight || 72;
    el.style.left = Math.max(4, Math.min(innerWidth - w - 4, s.fx * (innerWidth - w))) + 'px'; el.style.top = Math.max(4, Math.min(innerHeight - h - 4, s.fy * (innerHeight - h))) + 'px';
    el.style.right = 'auto'; el.style.bottom = 'auto';
  } else { ['left', 'top', 'right', 'bottom'].forEach(k => el.style[k] = ''); }
}
function drag() {
  let st = null;
  body.addEventListener('pointerdown', e => { const r = el.getBoundingClientRect(); st = { x: e.clientX, y: e.clientY, ox: r.left, oy: r.top, moved: false }; try { body.setPointerCapture(e.pointerId); } catch (err) { /* pointeur simulé ou déjà relâché */ } });
  body.addEventListener('pointermove', e => {
    if (!st) return; const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!st.moved && Math.hypot(dx, dy) > 8) { st.moved = true; hide(); }
    if (st.moved) {
      const w = el.offsetWidth, h = el.offsetHeight;
      el.style.left = Math.max(4, Math.min(innerWidth - w - 4, st.ox + dx)) + 'px'; el.style.top = Math.max(4, Math.min(innerHeight - h - 4, st.oy + dy)) + 'px';
      el.style.right = 'auto'; el.style.bottom = 'auto';
    }
  });
  const end = () => {
    if (!st) return; const s = st; st = null;
    if (!s.moved) return tap();
    const r = el.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
    try { localStorage.setItem(KEY(group()), JSON.stringify({ fx: r.left / Math.max(1, innerWidth - w), fy: r.top / Math.max(1, innerHeight - h) })); } catch (e) { /* ignoré */ }
  };
  body.addEventListener('pointerup', end); body.addEventListener('pointercancel', () => { st = null; });
}

/* ---------- vie du professeur ---------- */
const curView = () => { const v = document.querySelector('.app>div[id^=v-]:not(.hidden)'); return v ? v.id : ''; };
const fbState = () => { const f = $('fb'); if (!f || f.style.display !== 'block') return ''; return f.classList.contains('good') ? 'good' : f.classList.contains('bad') ? 'bad' : 'warn'; };
function onView(v) {
  hide(); applyPos(); lastQ = ''; lastFb = '';
  if (v === 'v-quiz' || seen.has(v) || !MSG[v]) { if (v !== 'v-quiz') seen.add(v); return; }
  seen.add(v);
  setTimeout(() => { if (view === v && !speaking()) { const m = pickFor(v); say(m[0], m[1], 6500); } }, 1400);      // petit mot la première fois qu'on arrive sur un écran
}
function tick() {
  const v = curView(); if (v !== view) { view = v; onView(v); }
  if (view !== 'v-quiz') return;
  const q = txt('question');
  if (q !== lastQ) { const first = !lastQ; lastQ = q; if (first && Math.random() < 0.4) { const g = rnd([['good', 'C\'est parti ! Concentre-toi.'], ['think', 'Voyons si tu es aussi fort que tu le dis…'], ['wow', 'Allez, montre-moi ce que tu sais !']]); say(g[0], g[1], 4500); } else if (speaking()) hide(); }
  const f = fbState();
  if (f !== lastFb) { lastFb = f; if (f && Math.random() < opt().reactChance) { const m = f === 'good' ? rnd(GOOD) : f === 'bad' ? rnd(BAD) : ['think', 'Les accents, les accents !']; say(m[0], m[1], 5000); } }
}
function idle() {                                                              // il parle tout seul pendant les quiz
  const o = opt(), d = (o.idleMin + Math.random() * Math.max(0, o.idleMax - o.idleMin)) * 1000;
  idleT = setTimeout(() => { if (view === 'v-quiz' && !lastFb && !speaking() && !document.hidden) { const m = rnd(TEASE); say(m[0], m[1], 5500); } idle(); }, d);
}

export function initProf() {
  if ($('prof')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  el = document.createElement('div'); el.id = 'prof'; el.className = 'prof g-tab';
  el.innerHTML = '<div class="pbub hidden" role="status"></div><button class="pbody" aria-label="Le professeur : touche-moi"><span class="pimg"></span></button>';
  document.body.appendChild(el);
  body = el.querySelector('.pbody'); img = el.querySelector('.pimg'); bub = el.querySelector('.pbub');
  const a = cfg(); IM = new Image();
  IM.onload = () => { imgOk = true; img.classList.remove('fb'); img.innerHTML = ''; paint('think'); el.dataset.ready = 1; el.classList.add('ready'); };
  IM.onerror = () => { imgOk = false; img.classList.add('fb'); img.innerHTML = ic('user', 34); el.dataset.ready = 1; el.classList.add('ready'); };   // image absente : icône de remplacement
  IM.src = a.sheet;
  drag();
  window.addEventListener('resize', () => { applyPos(); if (speaking()) placeBubble(); });
  setInterval(tick, 450); idle(); tick();
}

const CSS = `
.prof-box{display:none!important}
.prof{position:fixed;z-index:57;display:none;right:10px;bottom:calc(98px + env(safe-area-inset-bottom))}
.prof.ready{display:block}
.prof.g-free{bottom:calc(18px + env(safe-area-inset-bottom))}
.prof.g-quiz{bottom:auto;top:calc(64px + env(safe-area-inset-top));right:6px}
.pbody{display:block;padding:0;border:0;background:none;cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent;animation:pfloat 3.2s ease-in-out infinite;filter:drop-shadow(0 6px 8px rgba(10,30,38,.28))}
.pbody.pop .pimg{animation:ppop .35s ease-out}
@keyframes pfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes ppop{0%{transform:scale(.85)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
.pimg{display:block;background-repeat:no-repeat;background-color:transparent;overflow:hidden}
.pimg.fb{width:62px;height:62px;border-radius:50%;background:#1f7a8c;color:#fff;display:flex;align-items:center;justify-content:center}
.pbub{position:absolute;top:50%;width:max-content;max-width:min(64vw,270px);box-sizing:border-box;background:#fff;color:#1b1b1b;border:3px solid #1b1b1b;border-radius:20px 24px 20px 12px/18px 22px 18px 12px;padding:8px 12px;font-family:"Chalkboard SE","Marker Felt","Comic Sans MS","Bradley Hand",system-ui,sans-serif;font-weight:700;font-size:14px;line-height:1.25;box-shadow:3px 3px 0 rgba(0,0,0,.2);animation:pbpop .25s ease-out;cursor:pointer}
@keyframes pbpop{0%{opacity:0;scale:.85}100%{opacity:1;scale:1}}
.pbub.hidden{display:none}
.pbub.l{right:calc(100% + 14px)}.pbub.r{left:calc(100% + 14px)}
.pbub:before,.pbub:after{content:"";position:absolute;top:calc(50% - 9px);width:0;height:0;border-top:9px solid transparent;border-bottom:9px solid transparent}
.pbub.l:before{right:-17px;border-left:16px solid #1b1b1b}.pbub.l:after{right:-12px;border-left:14px solid #fff}
.pbub.r:before{left:-17px;border-right:16px solid #1b1b1b}.pbub.r:after{left:-12px;border-right:14px solid #fff}
.pbub.shout{background:#fff4a8;border-radius:12px 24px 12px 24px}.pbub.shout.l:after{border-left-color:#fff4a8}.pbub.shout.r:after{border-right-color:#fff4a8}
.pbub.think{border-radius:28px}
`;
