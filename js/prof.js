// Professeur flottant : une petite bulle ronde (son visage) qui flotte sur tous les écrans et se déplace avec le doigt.
// Un toucher fait apparaître son commentaire (message adapté à l'écran en cours) dans une bulle de BD ; un second toucher la ferme.
// Pendant les quiz il parle tout seul, commente les réponses et taquine un peu.
// Image : planche d'expressions config.json → avatar.sheet (3 colonnes × 2 lignes). Si elle est introuvable, une icône prend sa place.
// Réglages : config.json → professor { idleMin, idleMax (secondes entre deux remarques pendant un quiz), reactChance (0 à 1),
//   size (diamètre de la bulle ronde, px), zoom (cadrage du visage), faceY (hauteur du visage dans une case de la planche, 0 = haut, 1 = bas) }.
// Toutes les classes commencent par « tch » pour ne jamais être mélangées avec les styles du reste de l'application.
import { app } from './config.js';
import { me } from './store.js';
import { ic } from './icons.js';

const $ = id => document.getElementById(id);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const txt = id => { const e = $(id); return e ? e.textContent.trim() : ''; };
const S0 = { sheet: 'assets/prof-sheet.png', cols: 3, rows: 2, states: { think: [0, 0], good: [1, 0], great: [2, 0], bad: [0, 1], sad: [1, 1], wow: [2, 1] } };
const cfg = () => ({ ...S0, ...(app.cfg.avatar || {}), states: { ...S0.states, ...((app.cfg.avatar || {}).states || {}) } });
const opt = () => ({ idleMin: 15, idleMax: 28, reactChance: 0.7, size: 68, zoom: 1.7, faceY: 0.4, ...(app.cfg.professor || {}) });
const QUIZ_LIKE = ['v-quiz', 'v-lesson', 'v-end'];
let el, body, img, bub, IM = null, imgOk = false, view = '', lastQ = '', lastFb = '', hideT = null, taps = [], seen = new Set(), mood = 'think';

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
  'v-streak': () => { const b = document.querySelector('#qsStreak .streakbig b'), s = b ? b.textContent : ''; return [s && +s > 0 ? ['great', 'Série de ' + s + ' jour' + (+s > 1 ? 's' : '') + ' ! Ne la casse pas.'] : ['think', 'Joue aujourd\'hui pour lancer une série.'], ['good', 'Chaque jour compte, même 5 minutes.']]; },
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

/* ---------- affichage : visage rond + bulle de BD ---------- */
function paint(state) {
  mood = state || mood;
  if (!imgOk) return;
  const a = cfg(), o = opt(), [c, r] = a.states[mood] || a.states.think, H = o.size;
  const cw = IM.naturalWidth / a.cols, ch = IM.naturalHeight / a.rows, sc = H * o.zoom / ch;
  Object.assign(img.style, {
    backgroundImage: 'url("' + a.sheet + '")',
    backgroundSize: (IM.naturalWidth * sc) + 'px ' + (IM.naturalHeight * sc) + 'px',
    backgroundPosition: (H / 2 - (c + .5) * cw * sc) + 'px ' + (H / 2 - (r + o.faceY) * ch * sc) + 'px'
  });
}
function placeBubble() {
  const r = el.getBoundingClientRect();
  el.classList.toggle('tch-left', r.left + r.width / 2 < innerWidth / 2);   // près du bord gauche : la bulle s'ouvre vers la droite
}
function say(state, text, ms) {
  clearTimeout(hideT); paint(state);
  bub.textContent = text;
  bub.className = 'tch-bub ' + (state === 'think' ? 'think' : state === 'great' || state === 'wow' ? 'shout' : 'say');
  placeBubble();
  body.classList.remove('pop'); void body.offsetWidth; body.classList.add('pop');
  hideT = setTimeout(hide, ms || (view === 'v-quiz' ? 6500 : 9000));
}
function hide() { clearTimeout(hideT); bub.classList.add('tch-off'); }
const speaking = () => !bub.classList.contains('tch-off');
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
  const g = group(); el.className = 'tch tch-g-' + g + (el.dataset.ready ? ' tch-ready' : '');
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY(g)) || 'null'); } catch (e) { /* ignoré */ }
  if (s) {
    const w = el.offsetWidth || 68, h = el.offsetHeight || 68;
    el.style.left = Math.max(4, Math.min(innerWidth - w - 4, s.fx * (innerWidth - w))) + 'px'; el.style.top = Math.max(4, Math.min(innerHeight - h - 4, s.fy * (innerHeight - h))) + 'px';
    el.style.right = 'auto'; el.style.bottom = 'auto';
  } else { ['left', 'top', 'right', 'bottom'].forEach(k => el.style[k] = ''); }
  placeBubble();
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
    placeBubble();
  };
  body.addEventListener('pointerup', end); body.addEventListener('pointercancel', () => { st = null; });
  body.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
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
  setTimeout(() => { if (view === 'v-quiz' && !lastFb && !speaking() && !document.hidden) { const m = rnd(TEASE); say(m[0], m[1], 5500); } idle(); }, d);
}

export function initProf() {
  if ($('tch')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const o = opt();
  el = document.createElement('div'); el.id = 'tch'; el.className = 'tch tch-g-tab';
  el.style.setProperty('--tch', o.size + 'px');
  el.innerHTML = '<div class="tch-bub tch-off" role="status"></div><div class="tch-body" role="button" tabindex="0" aria-label="Le professeur : touche-moi"><div class="tch-img"></div></div>';
  document.body.appendChild(el);
  body = el.querySelector('.tch-body'); img = el.querySelector('.tch-img'); bub = el.querySelector('.tch-bub');
  bub.addEventListener('click', hide);                                        // toucher la bulle la ferme aussi
  const a = cfg(); IM = new Image();
  IM.onload = () => { imgOk = true; img.classList.remove('tch-fallback'); img.innerHTML = ''; paint('think'); el.dataset.ready = 1; el.classList.add('tch-ready'); };
  IM.onerror = () => { imgOk = false; img.classList.add('tch-fallback'); img.innerHTML = ic('user', 34); el.dataset.ready = 1; el.classList.add('tch-ready'); };   // image absente : icône de remplacement
  IM.src = a.sheet;
  drag();
  window.addEventListener('resize', () => { applyPos(); });
  setInterval(tick, 450); idle(); tick();
}

const CSS = `
.prof-box{display:none!important}
#tch,#tch *{box-sizing:border-box}
.tch{position:fixed;z-index:57;display:none;width:var(--tch,68px);height:var(--tch,68px);right:12px;bottom:calc(98px + env(safe-area-inset-bottom));margin:0;padding:0;background:none;border:0;box-shadow:none}
.tch.tch-ready{display:block}
.tch.tch-g-free{bottom:calc(18px + env(safe-area-inset-bottom))}
.tch.tch-g-quiz{bottom:auto;top:calc(64px + env(safe-area-inset-top));right:8px}
/* le professeur dans une bulle ronde qui flotte */
.tch-body{position:relative;display:block;width:100%;height:100%;margin:0;padding:0;border-radius:50%;overflow:hidden;background:#fff;border:3px solid #1f7a8c;box-shadow:0 8px 18px rgba(10,30,38,.32);cursor:pointer;touch-action:none;-webkit-tap-highlight-color:transparent;outline:none;animation:tchfloat 3.2s ease-in-out infinite}
.tch-body:focus-visible{box-shadow:0 0 0 4px rgba(31,122,140,.4),0 8px 18px rgba(10,30,38,.32)}
.tch-body.pop{animation:tchpop .35s ease-out}
@keyframes tchfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes tchpop{0%{transform:scale(.85)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
.tch-img{position:absolute;inset:0;background-repeat:no-repeat;background-color:#fff}
.tch-img.tch-fallback{display:flex;align-items:center;justify-content:center;color:#1f7a8c;background:#e8f3f6}
/* le commentaire : une petite bulle de BD au-dessus de lui (jamais un grand rectangle) */
.tch-bub{position:absolute;bottom:calc(100% + 12px);right:-4px;width:max-content;max-width:min(76vw,240px);margin:0;padding:8px 12px;background:#fff;color:#1b1b1b;border:3px solid #1b1b1b;border-radius:18px 22px 18px 12px/16px 20px 16px 12px;font-family:"Chalkboard SE","Marker Felt","Comic Sans MS","Bradley Hand",system-ui,sans-serif;font-weight:700;font-size:13.5px;line-height:1.25;text-align:left;box-shadow:3px 3px 0 rgba(0,0,0,.2);cursor:pointer;animation:tchbub .25s ease-out}
@keyframes tchbub{0%{opacity:0;transform:scale(.85) translateY(6px)}100%{opacity:1;transform:none}}
.tch-bub.tch-off{display:none}
.tch-bub:before,.tch-bub:after{content:"";position:absolute;top:calc(100% - 1px);width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent}
.tch-bub:before{right:22px;border-top:13px solid #1b1b1b}
.tch-bub:after{right:25px;border-top:10px solid #fff}
.tch.tch-left .tch-bub{right:auto;left:-4px}
.tch.tch-left .tch-bub:before{right:auto;left:22px}.tch.tch-left .tch-bub:after{right:auto;left:25px}
.tch-bub.shout{background:#fff4a8}.tch-bub.shout:after{border-top-color:#fff4a8}
.tch-bub.think{border-radius:26px}
html.dark .tch-body{background:#10222a;border-color:#8fd3e3}html.dark .tch-img{background-color:#10222a}
`;
