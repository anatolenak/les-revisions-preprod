// Discuter avec le professeur : un petit chatbot qui répond tout seul, sans internet ni service extérieur
// (réponses prévues d'avance, avec ton profil : stats, série, points…). Il comprend des mots-clés : essaie « mes stats », « une blague »,
// « un mot de khmer », « motivation » ou « aide ». La conversation (30 derniers messages) est gardée dans le profil.
import { app } from './config.js';
import { me, save } from './store.js';
import { ic } from './icons.js';
import { summary, fmtDur, fmtSec } from './stats.js';

const $ = id => document.getElementById(id);
const esc = s => { const d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; };
const rnd = a => a[Math.floor(Math.random() * a.length)];
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const has = (t, ...w) => w.some(x => t.includes(x));
const JOKES = [
  'Pourquoi les mathématiciens aiment la forêt ? Parce qu\'il y a plein de racines !',
  'Que dit un 0 à un 8 ? « Sympa, ta ceinture ! »',
  'Pourquoi le livre de maths est triste ? Il a trop de problèmes.',
  'Quel est le comble pour un électricien ? De ne pas être au courant.',
  'Que fait une fraction quand elle a froid ? Elle se met au numérateur… c\'est plus haut, donc plus chaud !',
  'Pourquoi les poissons détestent les ordinateurs ? À cause du net !',
  'Comment appelle-t-on un chat tombé dans un pot de peinture le jour de Noël ? Un chat-peint de Noël.'
];
const CHEER = [
  'Une petite leçon par jour, c\'est comme une graine : on ne la voit pas pousser, mais un jour, tout est là.',
  'Se tromper, c\'est normal : c\'est comme ça qu\'on retient le mieux !',
  'Respire, lis bien la question, et fais confiance à ce que tu as appris.',
  'Même cinq minutes d\'entraînement comptent. L\'important, c\'est de revenir demain.',
  'Tu as déjà fait beaucoup de chemin. Regarde ton fil d\'actualité !'
];
const HELP = 'Je peux te parler de tes statistiques (« mes stats », « mon temps de jeu », « ma série », « mes points », « mes badges »), te raconter une blague, te donner un mot de khmer, te motiver, ou te dire la date. Essaie !';

function khmerWord() {
  const qs = (app.questions || []).filter(q => q.deck === 'khmer' && q.big && /Que signifie ce/.test(q.q) && /se lit/.test(q.why || ''));
  return qs.length ? rnd(qs).why : 'Je n\'ai pas encore de mot de khmer sous la main.';
}
function reply(raw) {
  const p = me(), t = norm(raw), s = p ? summary(p) : null, name = p && p.name ? p.name : '';
  if (!t.trim()) return 'Je t\'écoute !';
  if (has(t, 'merci')) return rnd(['Avec plaisir !', 'De rien, c\'est mon métier !', 'Mais je t\'en prie !']);
  if (has(t, 'salut', 'bonjour', 'coucou', 'hello', 'bonsoir', 'hey')) return rnd(['Bonjour ' + name + ' ! Prêt à apprendre ?', 'Salut ' + name + ' ! Que veux-tu savoir ?', 'Coucou ! Alors, on révise ?']);
  if (has(t, 'ca va', 'comment vas', 'comment allez', 'la forme')) return 'Je flotte, donc tout va bien ! Et toi, ' + name + ' ?';
  if (has(t, 'blague', 'drole', 'rire', 'humour')) return rnd(JOKES);
  if (has(t, 'khmer', 'mot de', 'vocabulaire', 'apprends moi', 'apprendre un mot')) return khmerWord();
  if (has(t, 'temps de jeu', 'temps passe', 'combien de temps', 'temps total')) return s ? (s.playMs ? 'Tu as joué ' + fmtDur(s.playMs) + ' au total' + (s.quizMs ? ', dont ' + fmtDur(s.quizMs) + ' en quiz.' : '.') : 'Je commence tout juste à chronométrer ton temps de jeu : reviens après quelques quiz !') : '';
  if (has(t, 'reponse', 'rapide', 'vitesse', 'lent')) return s && s.answers ? 'Tu réponds en moyenne en ' + fmtSec(s.avgMs) + ' (record : ' + fmtSec(s.fastest) + ').' : 'Je n\'ai pas encore assez de réponses chronométrées. Fais un quiz et je te dirai !';
  if (has(t, 'serie', 'flamme', 'jours')) return s ? 'Ta série est de ' + s.streak + ' jour' + (s.streak > 1 ? 's' : '') + ' (record : ' + s.bestStreak + '). ' + (s.streak ? 'Ne la casse pas !' : 'Joue aujourd\'hui pour la lancer.') : '';
  if (has(t, 'point', 'niveau', 'xp')) return p ? 'Tu as ' + p.points + ' points au total, soit le niveau ' + (Math.floor(p.points / app.cfg.scoring.pointsPerLevel) + 1) + '.' : '';
  if (has(t, 'badge')) return p ? 'Tu as ' + (p.badges || []).length + ' badge' + ((p.badges || []).length > 1 ? 's' : '') + '. Va voir l\'onglet Badges pour savoir comment obtenir les autres !' : '';
  if (has(t, 'stat', 'score', 'progress', 'bilan', 'resultat')) return s ? (s.sessions ? 'Tu as joué ' + s.sessions + ' quiz, avec ' + s.rate + ' % de bonnes réponses, ' + s.perfect + ' sans faute et un meilleur combo de ' + s.bestCombo + '. Temps de jeu : ' + (s.playMs ? fmtDur(s.playMs) : 'pas encore mesuré') + '.' : 'Tu n\'as pas encore joué de quiz : lance-toi, je compterai tout !') : '';
  if (has(t, 'quete', 'mission')) return 'Les quêtes de la semaine et du mois se trouvent dans l\'onglet Quêtes. Un point orange te prévient quand une récompense t\'attend.';
  if (has(t, 'motiv', 'courage', 'conseil', 'decourage', 'fatigue', 'difficile', 'nul', 'peur')) return rnd(CHEER);
  if (has(t, 'aide', 'help', 'que sais', 'que peux', 'quoi faire')) return HELP;
  if (has(t, 'qui es', 'ton nom', 'tu es qui', 'tu t appelle', 'tu t\'appelle')) return 'Je suis le professeur des « Révisions d\'Anatole ». Je flotte, je taquine, et je suis là pour t\'aider à réviser.';
  if (has(t, 'heure', 'date', 'quel jour', 'on est le')) return 'Nous sommes le ' + new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + ', il est ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '.';
  if (has(t, 'au revoir', 'a bientot', 'bye', 'salut a')) return 'À bientôt ' + name + ' ! Reviens demain pour garder ta série.';
  if (has(t, 'je t aime', 'tu es genial', 'tu es super', 'bravo')) return 'Oh, merci ! Tu vas me faire rougir.';
  return rnd(['Hmm, je ne suis pas sûr de comprendre. ' + HELP, 'Je suis un petit professeur : je comprends surtout les mots-clés. Écris « aide » pour voir ce que je sais faire.', 'Question intéressante… mais je préfère les quiz ! Écris « aide » pour mes talents.']);
}

let box, list, input;
const CHIPS = ['Mes stats', 'Une blague', 'Un mot de khmer', 'Motivation', 'Aide'];
function add(who, text, keep) {
  const d = document.createElement('div'); d.className = 'cb-m ' + who; d.innerHTML = '<span>' + esc(text) + '</span>';
  list.appendChild(d); list.scrollTop = list.scrollHeight;
  if (keep !== false) { const p = me(); if (p) { p.chat = (p.chat || []).concat({ r: who, t: text }).slice(-30); save(); } }
}
function ask(text) {
  text = text.trim(); if (!text) return;
  add('u', text);
  const typing = document.createElement('div'); typing.className = 'cb-m b'; typing.innerHTML = '<span class="cb-t"><i></i><i></i><i></i></span>'; list.appendChild(typing); list.scrollTop = list.scrollHeight;
  setTimeout(() => { typing.remove(); add('b', reply(text)); }, 450 + Math.random() * 450);
}
export function openChat() {
  if (!box) build();
  const p = me(); list.innerHTML = '';
  const h = (p && p.chat) || [];
  if (h.length) h.forEach(m => add(m.r, m.t, false)); else add('b', 'Bonjour' + (p && p.name ? ' ' + p.name : '') + ' ! Je suis le professeur. Pose-moi une question, ou touche une des idées ci-dessous.', false);
  box.classList.add('open'); setTimeout(() => input.focus(), 250);
}
export function closeChat() { if (box) box.classList.remove('open'); }
function build() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  box = document.createElement('div'); box.className = 'cb-ov';
  box.innerHTML = `<div class="cb-win" role="dialog" aria-label="Discuter avec le professeur"><header><span class="cb-face">${ic('user', 22)}</span><div><b>Le professeur</b><small>Discussion · réponses prévues d'avance</small></div><button class="cb-x" aria-label="Fermer">${ic('x', 18)}</button></header>` +
    `<div class="cb-list" id="cbList"></div><div class="cb-chips">${CHIPS.map(c => `<button type="button" data-q="${esc(c)}">${esc(c)}</button>`).join('')}</div>` +
    `<form class="cb-form"><input id="cbIn" type="text" autocomplete="off" placeholder="Écris ton message…" maxlength="200"><button type="submit" aria-label="Envoyer">${ic('next', 20)}</button></form></div>`;
  document.body.appendChild(box);
  list = box.querySelector('#cbList'); input = box.querySelector('#cbIn');
  box.addEventListener('click', e => { if (e.target === box || e.target.closest('.cb-x')) closeChat(); const c = e.target.closest('[data-q]'); if (c) ask(c.dataset.q); });
  box.querySelector('form').addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });
}
const CSS = `
.cb-ov{position:fixed;inset:0;z-index:82;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,30,38,.45);opacity:0;pointer-events:none;transition:opacity .2s}
.cb-ov.open{opacity:1;pointer-events:auto}
.cb-win{width:100%;max-width:460px;height:min(82vh,600px);display:flex;flex-direction:column;background:#fff;color:#1b2b31;border-radius:28px 28px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.3);transform:translateY(30px);transition:transform .25s;padding-bottom:env(safe-area-inset-bottom)}
.cb-ov.open .cb-win{transform:none}
.cb-win header{flex:none;display:flex;align-items:center;gap:12px;padding:14px 14px 10px 18px;border-bottom:1px solid #edf2f4}
.cb-win header div{flex:1;min-width:0;display:flex;flex-direction:column}.cb-win header b{font-size:16px}.cb-win header small{font-size:12px;color:#7a8e96}
.cb-face{flex:none;width:40px;height:40px;border-radius:50%;background:rgba(31,122,140,.13);color:#1f7a8c;display:flex;align-items:center;justify-content:center}
.cb-x{flex:none;width:38px;height:38px;border:0;border-radius:50%;background:rgba(31,122,140,.1);color:#1f7a8c;display:flex;align-items:center;justify-content:center;cursor:pointer}
.cb-list{flex:1;overflow-y:auto;padding:14px 14px 6px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}
.cb-m{display:flex}.cb-m.u{justify-content:flex-end}
.cb-m span{max-width:82%;padding:9px 13px;border-radius:18px;font-size:14.5px;line-height:1.35;white-space:pre-wrap;word-break:break-word}
.cb-m.b span{background:#eef4f6;color:#1b2b31;border-bottom-left-radius:6px}.cb-m.u span{background:#1f7a8c;color:#fff;border-bottom-right-radius:6px}
.cb-t{display:inline-flex;gap:4px;align-items:center}.cb-t i{width:7px;height:7px;border-radius:50%;background:#8aa0a8;animation:cbd 1s infinite}.cb-t i:nth-child(2){animation-delay:.15s}.cb-t i:nth-child(3){animation-delay:.3s}
@keyframes cbd{0%,60%,100%{opacity:.3;transform:none}30%{opacity:1;transform:translateY(-3px)}}
.cb-chips{flex:none;display:flex;gap:6px;overflow-x:auto;padding:6px 14px}
.cb-chips button{flex:none;width:auto;padding:7px 12px;border:1.5px solid #cfe0e5;border-radius:16px;background:#fff;color:#1f7a8c;font:700 13px system-ui,sans-serif;cursor:pointer;box-shadow:none}
.cb-form{flex:none;display:flex;gap:8px;padding:8px 14px 12px}
.cb-form input{flex:1;min-width:0;height:44px;padding:0 14px;border:2px solid #dbe6ea;border-radius:22px;font-size:16px;color:#1b2b31;background:#fff;outline:none}
.cb-form input:focus{border-color:#1f7a8c}
.cb-form button{flex:none;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:#1f7a8c;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:none}
html.dark .cb-win{background:#10222a;color:#e8f1f4}html.dark .cb-win header{border-color:#1d3a45}html.dark .cb-m.b span{background:#1a323c;color:#e8f1f4}
html.dark .cb-form input{background:#0b1a20;border-color:#27424d;color:#e8f1f4}html.dark .cb-chips button{background:#10222a;border-color:#27424d;color:#8fd3e3}
`;
