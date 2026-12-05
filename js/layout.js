// Boutons toujours au même endroit : les boutons d'action (Passer / Vérifier / Continuer, Précédent / Suivant, boutons de fin de quiz)
// sont rangés dans une barre fixe en bas de l'écran ; la zone de réponses est calée en bas de la carte et la place du message de
// correction est réservée. Ainsi, la longueur d'une question, d'une leçon ou d'une correction ne déplace plus rien.
// Pour revenir à l'ancien comportement : config.json → layout.fixedActions = false.
import { app } from './config.js';

const $ = id => document.getElementById(id);
const VIEWS = ['v-quiz', 'v-lesson', 'v-end'];

function bar(viewId, barId, buttons) {
  const v = $(viewId); if (!v || $(barId)) return;
  const b = document.createElement('div'); b.id = barId; b.className = 'act-bar empty';
  buttons.forEach(x => { if (x) b.appendChild(x); });                     // les boutons gardent leurs écouteurs : on ne fait que les déplacer
  v.appendChild(b); v.classList.add('has-bar');
  v.querySelectorAll('.row').forEach(r => { if (!r.children.length) r.style.display = 'none'; });   // rangée vidée : on la masque
}
const visible = el => !el.classList.contains('hidden') && el.style.visibility !== 'hidden' && getComputedStyle(el).display !== 'none';
const viewH = () => (window.visualViewport ? window.visualViewport.height : window.innerHeight);
function tick() {
  VIEWS.forEach(id => {
    const v = $(id); if (!v || v.classList.contains('hidden')) return;
    const b = v.querySelector('.act-bar'); if (b) b.classList.toggle('empty', ![...b.children].some(visible));
    if (id === 'v-quiz') {
      const card = v.querySelector('.card'); if (!card) return;
      card.style.minHeight = '';   // la carte prend seulement la place nécessaire
    }
  });
}
function keepQuestionVisible() {
  const v = $('v-quiz'); if (!v || v.classList.contains('hidden')) return;
  // On remonte au début de l'écran du quiz (barre du haut incluse),
  // pas seulement à la question : ainsi le compteur, le son et la fermeture restent visibles.
  const top = v.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
}
export function initLayout() {
  if (((app.cfg || {}).layout || {}).fixedActions === false || $('actQuiz')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  bar('v-quiz', 'actQuiz', [$('skip'), $('check'), $('next')]);
  bar('v-lesson', 'actLesson', [$('lsPrev'), $('lsNext')]);
  const end = $('v-end'); bar('v-end', 'actEnd', end ? [...end.querySelectorAll('button')].filter(b => !b.classList.contains('snd')) : []);
  setInterval(tick, 350); window.addEventListener('resize', tick);
let lastVV = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      const h = window.visualViewport.height;
      tick();
      // Clavier qui se ferme : la hauteur augmente → on remonte au début du quiz.
      if (h > lastVV + 1) keepQuestionVisible();
      lastVV = h;
    });
    window.visualViewport.addEventListener('scroll', () => { tick(); });
  }
}

const CSS = `
.act-bar{position:fixed;left:0;right:0;bottom:0;z-index:45;display:flex;gap:10px;align-items:stretch;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #e5edf0;box-shadow:0 -6px 18px rgba(31,122,140,.08);box-sizing:border-box}
.act-bar.empty{background:none;border-top-color:transparent;box-shadow:none;pointer-events:none}
.act-bar>button{flex:1 1 0;min-width:0;width:auto!important;margin:0!important;min-height:52px}
.act-bar>button.hidden{display:none!important}
#v-quiz.has-bar .card,#v-lesson.has-bar .card,#v-end.has-bar .card{padding-bottom:calc(92px + env(safe-area-inset-bottom))!important}
#v-quiz .card{display:flex;flex-direction:column}
#v-quiz #mcq:not(:empty){margin-top:auto}
#v-quiz #txt:not(.hidden){margin-top:14px}
#v-quiz #fb{display:block!important;min-height:84px;box-sizing:border-box}
#v-quiz #fb[style*="none"]{visibility:hidden}
html.dark .act-bar{background:#10222a;border-top-color:#1d3a45}html.dark .act-bar.empty{background:none}
`;
