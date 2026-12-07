// Profil du joueur : refonte de l'écran « profil » (v-profile). L'ancien contenu reste dans la page mais est masqué : ui.js continue de le
// remplir sans erreur, et ce module affiche à la place : avatar avec un petit bouton crayon en bas à droite, niveau, statistiques détaillées,
// et deux boutons en haut à droite : discuter avec le professeur et paramètres (petite fenêtre).
// Paramètres : son · professeur · mode nuit · changer de profil · exporter / importer · journal des mises à jour (data/changelog.json) · zone sensible.
import { app } from './config.js';
import { me } from './store.js';
import { levelOf, progress, threshold } from './levels.js';
import { isOn } from './audio.js';
import { EXTRA } from './extra-badges.js';
import { ic } from './icons.js';
import { initStats, summary, fmtDur, fmtSec } from './stats.js';
import { openChat } from './chat.js';

const $ = id => document.getElementById(id);
const esc = s => { const d = document.createElement('div'); d.textContent = s == null ? '' : s; return d.innerHTML; };
const sv = p => `<svg class="ico" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const L = {
  pencil: sv('<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m13.5 7.5 3 3"/>'),
  gear: sv('<path d="M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z"/><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1.03 1.56V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 8.98 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.56-1.03H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 8.98a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1.03-1.56V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1.03 1.56 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.56 1.03H21a2 2 0 1 1 0 4h-.09a1.7 1.7 0 0 0-1.51 1.03z"/>'),
  chat: sv('<path d="M5 5.5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4.5 3v-3H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"/><path d="M8 10h8M8 13.5h5"/>'),
  clock: sv('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  bolt: sv('<path d="M13 3.5 6 13h5l-1 7.5L18 11h-5z"/>'),
  down: sv('<path d="m6 9 6 6 6-6"/>'),
  swap: sv('<path d="M4 8h13l-3-3M20 16H7l3 3"/>'),
  up: sv('<path d="M12 4v11M7.5 8.5 12 4l4.5 4.5M5 19h14"/>'),
  vol: sv('<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>'),
  moon: sv('<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>'),
  doc: sv('<path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1z"/><path d="M14 3.5V8h4M9 12.5h6M9 16h6"/>')
};
const PROF_KEY = 'anatole-prof-off';
const profOff = () => { try { return localStorage.getItem(PROF_KEY) === '1'; } catch (e) { return false; } };
const setProf = off => { try { localStorage.setItem(PROF_KEY, off ? '1' : '0'); } catch (e) { /* ignoré */ } document.body.classList.toggle('no-prof', off); };
const isDark = () => document.documentElement.classList.contains('dark');
const allBadgesN = () => (app.badges || []).length + EXTRA.length;

/* ---------- écran du profil ---------- */
function build() {
  const v = $('v-profile'); if (!v || $('pfNew')) return;
  const n = document.createElement('div'); n.id = 'pfNew'; n.className = 'pn';
  n.innerHTML = `<div class="pn-head"><div class="pn-avwrap"><div class="pn-av" id="pnAv"></div><button class="pn-edit" data-action="avEdit" aria-label="Changer de personnage">${L.pencil}</button></div>` +
    `<div class="pn-id"><h1 id="pnName"></h1><div class="pn-lvlrow"><span class="pn-lv" id="pnLvlCur"></span><div class="pn-bar"><i id="pnBar"></i><span class="pn-bartxt" id="pnBarTxt"></span></div><span class="pn-lv" id="pnLvlNext"></span></div></div>` +
    `<div class="pn-tools"><button class="pn-ib" data-pn="chat" aria-label="Discuter avec le professeur">${L.chat}</button><button class="pn-ib" data-pn="settings" aria-label="Paramètres">${L.gear}</button></div></div>` +
    `<h2 class="pn-h">Statistiques</h2><div class="pn-grid" id="pnGrid"></div><button class="pn-toggle" id="pnToggle" aria-expanded="false">Voir plus</button><p class="pn-note" id="pnNote"></p>`;
  v.insertBefore(n, v.firstChild);
}
const card = (icon, label, value, sub) => `<div class="pn-st"><span class="pn-si">${icon}</span><div><small>${esc(label)}</small><b>${esc(value)}</b>${sub ? `<em>${esc(sub)}</em>` : ''}</div></div>`;
// copie la police, la taille, la graisse, la couleur et l'espacement du « Niv. » de la barre du haut vers les niveaux du profil
function copyLvlStyle() {
  const tl = $('tbLvl'); if (!tl) return;
  const cs = getComputedStyle(tl);
  ['fontFamily', 'fontSize', 'fontWeight', 'color', 'letterSpacing', 'lineHeight'].forEach(k => {
    const a = $('pnLvlCur'), b = $('pnLvlNext');
    if (a) a.style[k] = cs[k];
    if (b) b.style[k] = cs[k];
  });
}
// applique exactement les styles calculés du « Niv. » de la barre du haut à un clone (pour que la transition garde la même police et la même couleur)
function copyLvlToClone(c, src) {
  const cs = getComputedStyle(src);
  ['fontFamily', 'fontSize', 'fontWeight', 'color', 'letterSpacing', 'lineHeight', 'textTransform'].forEach(k => { c.style[k] = cs[k]; });
}
function render() {
  const p = me(); if (!p || !$('pfNew')) return;
  const pr = progress(p.points), s = summary(p);
  const av = $('tbAv'); if (av) $('pnAv').innerHTML = av.innerHTML;   // même image recadrée sur le visage que la barre du haut
  $('pnName').textContent = p.name || '';
  $('pnLvlCur').textContent = 'Niv. ' + pr.level;
  $('pnLvlNext').textContent = 'Niv. ' + (pr.level + 1);
  copyLvlStyle();
  $('pnBarTxt').textContent = p.points + ' / ' + threshold(pr.level + 1) + ' XP';
  $('pnBar').style.width = pr.pct + '%';
  const cards = [
    card(L.clock, 'Temps de jeu total', s.playMs ? fmtDur(s.playMs) : '—', s.quizMs ? 'dont ' + fmtDur(s.quizMs) + ' en quiz' : 'chronométré dès maintenant'),
    card(L.bolt, 'Temps moyen de réponse', s.answers ? fmtSec(s.avgMs) : '—', s.answers ? s.answers + ' réponses mesurées' : 'à mesurer au prochain quiz'),
    card(ic('book', 20), 'Quiz joués', String(s.sessions), s.avgQuizMs ? 'environ ' + fmtDur(s.avgQuizMs) + ' par quiz' : ''),
    card(ic('check', 20), 'Bonnes réponses', String(s.correct), s.totalQ ? s.rate + ' % de réussite' : ''),
    card(ic('flame', 20), 'Série en cours', s.streak + (s.streak > 1 ? ' jours' : ' jour'), 'record : ' + s.bestStreak),
    card(L.bolt, 'Réponse la plus rapide', s.fastest ? fmtSec(s.fastest) : '—', ''),
    card(ic('trophy', 20), 'Quiz sans faute', String(s.perfect), ''),
    card(ic('target', 20), 'Meilleur combo', String(s.bestCombo), ''),
    card(ic('calendar', 20), 'Jours d\'entraînement', String(s.days), ''),
    card(ic('badges', 20), 'Badges', (p.badges || []).length + ' / ' + allBadgesN(), ''),
    card(ic('book', 20), 'Cours préféré', s.fav || '—', s.favN ? s.favN + ' quiz' : '')
  ];
  $('pnGrid').innerHTML = cards.slice(0, 6).join('') + '<div id="pnMore" class="pn-more hidden">' + cards.slice(6).join('') + '</div>';
  const tg = $('pnToggle');
  if (tg) tg.onclick = () => {
    const m = $('pnMore'); if (!m) return;
    const open = m.classList.toggle('hidden') === false;
    tg.textContent = open ? 'Voir moins' : 'Voir plus';
    tg.setAttribute('aria-expanded', String(open));
  };
  $('pnNote').textContent = s.answers < 5 ? 'Le temps de jeu et le temps de réponse sont mesurés depuis la version 0.1.25 : ils se rempliront au fil de tes quiz.' : '';
}

// Effet d'agrandissement : l'élément du profil part de la place (et de la taille) de son équivalent dans la barre du haut puis glisse jusqu'à sa place.
function fly(from, to, corner) {
  if (!from || !to) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  if (!a.width || !b.width || !a.height || !b.height) return;
  const sx = a.width / b.width, sy = a.height / b.height;
  const dx = corner ? a.left - b.left : (a.left + a.width / 2) - (b.left + b.width / 2);
  const dy = corner ? a.top - b.top : (a.top + a.height / 2) - (b.top + b.height / 2);
  to.style.transition = 'none'; to.style.transformOrigin = corner ? '0 0' : '50% 50%'; to.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')';
  to.getBoundingClientRect();
  to.style.transition = 'transform .38s cubic-bezier(.2,.8,.2,1)'; to.style.transform = '';
  setTimeout(() => { to.style.transition = ''; to.style.transformOrigin = ''; }, 460);
}
const topBarTrack = () => { const t = $('tbBar'); return t && t.parentElement; };
const pnBarTrack = () => { const b = $('pnBar'); return b && b.parentElement; };
// le « Niv. » du profil est animé par une copie exacte de celui de la barre du haut : même police, même couleur, vrai mouvement.
function flyLvl(from, to) {
  if (!from || !to) return;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  if (!a.width || !b.width || !a.height || !b.height) return;
  const c = from.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
  c.style.cssText = 'position:fixed;left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px;margin:0;z-index:70;pointer-events:none;transition:none;transform-origin:50% 50%;display:flex;align-items:center;white-space:nowrap';
  copyLvlToClone(c, from);
  document.body.appendChild(c);
  to.style.visibility = 'hidden';
  const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
  const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
  const sx = b.width / a.width, sy = b.height / a.height;
  c.getBoundingClientRect();
  c.style.transition = 'transform .38s cubic-bezier(.2,.8,.2,1)';
  c.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')';
  setTimeout(() => { c.remove(); to.style.visibility = ''; }, 420);
}
function flyIn() {
  last = null;
  fly($('tbAv'), $('pnAv'), false);
  fly(topBarTrack(), pnBarTrack(), true);
  flyLvl($('tbLvl'), $('pnLvlCur'));
}

// Effet inverse : en quittant le profil, des copies de l'avatar, de la barre et du niveau glissent ensemble jusqu'à leur place dans la barre du haut.
// Le niveau du retour est un clone du « Niv. » de la barre du haut : même police et même couleur pendant tout le mouvement.
let last = null;
function grab() {
  const a = $('pnAv'), b = pnBarTrack(), l = $('pnLvlCur');
  if (a && b && a.offsetWidth) last = { av: a.getBoundingClientRect(), bar: b.getBoundingClientRect(), lv: l ? l.getBoundingClientRect() : null };
}
function flyOut() {
  const p = me();
  if (p) { const pr = progress(p.points); const lv = $('tbLvl'), bar = $('tbBar'); if (lv) lv.textContent = 'Niv. ' + pr.level; if (bar) bar.style.width = pr.pct + '%'; }
  if (!last) return;
  const from = last; last = null;
  const jobs = [[$('tbAv'), $('pnAv'), from.av, 'av'], [topBarTrack(), pnBarTrack(), from.bar, 'bar'], [$('tbLvl'), $('tbLvl'), from.lv, 'lv']];
  const clones = [];
  jobs.forEach(([top, src, r, kind]) => {
    if (!top || !src || !r) return;
    const t = top.getBoundingClientRect();
    if (!t.width || !t.height) return;
    const corner = kind !== 'av';
    const c = src.cloneNode(true); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(e => e.removeAttribute('id'));
    c.style.cssText = 'position:fixed;left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px;margin:0;z-index:70;pointer-events:none;transition:none;transform-origin:' + (corner ? '0 0' : '50% 50%') + (kind === 'lv' ? ';display:flex;align-items:center;white-space:nowrap' : '') + (kind === 'av' ? ';border-radius:50%;overflow:hidden' : '');
    if (kind === 'lv') copyLvlToClone(c, src);
    document.body.appendChild(c); clones.push(c);
    const tx = c.querySelector('.pn-bartxt');
    if (tx) { tx.style.transition = 'opacity .15s'; requestAnimationFrame(() => { tx.style.opacity = '0'; }); }
    const sy = t.height / r.height, sx = kind === 'lv' ? sy : t.width / r.width;
    const dx = corner ? t.left - r.left : (t.left + t.width / 2) - (r.left + r.width / 2);
    const dy = corner ? t.top - r.top : (t.top + t.height / 2) - (r.top + r.height / 2);
    c.getBoundingClientRect();
    c.style.transition = 'transform .38s cubic-bezier(.4,0,.2,1)';
    c.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(' + sx + ',' + sy + ')';
  });
  if (!clones.length) return;
  document.body.classList.add('pn-out');
  setTimeout(() => { clones.forEach(c => c.remove()); document.body.classList.remove('pn-out'); }, 420);
}

/* ---------- paramètres (petite fenêtre) ---------- */
let win = null, changelog = null;
const sw = (key, on, label, icon) => `<div class="pn-row"><span class="pn-ri">${icon}</span><span class="pn-rl">${label}</span><button class="pn-sw${on ? ' on' : ''}" role="switch" aria-checked="${on}" data-set="${key}" aria-label="${label}"><i></i></button></div>`;
const act = (action, label, icon, cls) => `<button class="pn-row pn-btn ${cls || ''}" data-action="${action}" data-close="1"><span class="pn-ri">${icon}</span><span class="pn-rl">${label}</span></button>`;
function settingsHtml() {
  return `<div class="pn-win" role="dialog" aria-label="Paramètres"><header><h2>Paramètres</h2><button class="pn-x" data-close="1" aria-label="Fermer">${ic('x', 18)}</button></header><div class="pn-rows">` +
    sw('sound', isOn(), 'Son', L.vol) + sw('prof', !profOff(), 'Professeur', ic('user', 20)) + sw('dark', isDark(), 'Mode nuit', L.moon) +
    '<div class="pn-sep"></div>' + act('goProfiles', 'Changer de profil', L.swap) + act('exportFile', 'Exporter mon profil', L.up) + act('pickFile', 'Importer un profil', L.down) +
    `<button class="pn-row pn-btn" data-pn="chat2"><span class="pn-ri">${L.chat}</span><span class="pn-rl">Discuter avec le professeur</span></button>` +
    `<button class="pn-row pn-btn" data-pn="log" aria-expanded="false"><span class="pn-ri">${L.doc}</span><span class="pn-rl">Journal des mises à jour</span><span class="pn-ch">${L.down}</span></button><div class="pn-log hidden" id="pnLog"></div>` +
    '<div class="pn-sep"></div>' + act('resetProfile', 'Remettre ce profil à zéro', ic('repeat', 20), 'pn-danger') + act('deleteProfile', 'Supprimer ce profil', ic('trash', 20), 'pn-danger') +
    `</div><p class="pn-ver">Version ${esc(app.cfg.version)}</p></div>`;
}
function openSettings() {
  closeSettings();
  win = document.createElement('div'); win.className = 'pn-ov'; win.innerHTML = settingsHtml(); document.body.appendChild(win);
  requestAnimationFrame(() => win.classList.add('open'));
  win.addEventListener('click', e => {
    if (e.target === win) return closeSettings();
    const t = e.target.closest('[data-set]');
    if (t) {
      const k = t.dataset.set;
      if (k === 'prof') setProf(!profOff());
      setTimeout(refreshSwitches, 40);
    }
    const lg = e.target.closest('[data-pn=log]'); if (lg) toggleLog(lg);
    if (e.target.closest('[data-pn=chat2]')) { closeSettings(); openChat(); return; }
    if (e.target.closest('[data-close]')) setTimeout(closeSettings, 0);
  });
  // les interrupteurs son / nuit déclenchent les actions de ui.js (toggleSound / toggleTheme)
  win.querySelectorAll('[data-set=sound]').forEach(b => b.dataset.action = 'toggleSound');
  win.querySelectorAll('[data-set=dark]').forEach(b => b.dataset.action = 'toggleTheme');
}
function refreshSwitches() {
  if (!win) return;
  const set = (k, on) => { const b = win.querySelector('[data-set=' + k + ']'); if (b) { b.classList.toggle('on', on); b.setAttribute('aria-checked', on); } };
  set('sound', isOn()); set('prof', !profOff()); set('dark', isDark());
}
function closeSettings() { if (!win) return; const w = win; win = null; w.classList.remove('open'); setTimeout(() => w.remove(), 200); }
async function toggleLog(btn) {
  const box = $('pnLog'), open = box.classList.contains('hidden');
  box.classList.toggle('hidden', !open); btn.setAttribute('aria-expanded', open); btn.classList.toggle('open', open);
  if (!open || box.dataset.ready) return;
  box.innerHTML = '<p class="pn-lg-e">Chargement…</p>';
  try { if (!changelog) changelog = await (await fetch('data/changelog.json', { cache: 'no-cache' })).json(); } catch (e) { box.innerHTML = '<p class="pn-lg-e">Journal indisponible pour le moment (hors connexion ?).</p>'; return; }
  box.dataset.ready = 1;
  box.innerHTML = changelog.map(v => `<div class="pn-v${v.version === app.cfg.version ? ' cur' : ''}"><div class="pn-vh"><b>v${esc(v.version)}</b>${v.version === app.cfg.version ? '<span>actuelle</span>' : ''}<time>${esc(v.date || 'date non retrouvée')}</time></div><ul>${(v.items || []).map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('');
}

export function initProfile() {
  if ($('pfNew')) return;
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  document.body.classList.toggle('no-prof', profOff());
  build(); initStats();
  const v = $('v-profile');
  let wasShown = false;
  if (v) new MutationObserver(() => {
    const vis = !v.classList.contains('hidden');
    document.body.classList.toggle('on-profile', vis);   // l'avatar et la barre de niveau de la barre du haut sont masqués pendant que le profil est ouvert
    if (vis) render();
    if (vis && !wasShown) flyIn();
    if (!vis && wasShown) flyOut();
    wasShown = vis;
  }).observe(v, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('click', grab, true);   // mémorise la place de l'avatar, de la barre et du niveau juste avant de quitter le profil
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-pn]'); if (!b || !b.closest('#pfNew')) return;
    if (b.dataset.pn === 'settings') openSettings(); else if (b.dataset.pn === 'chat') openChat();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSettings(); });
}

const CSS = `
html,body{overscroll-behavior:none}
.pn-rows,.pn-log,.pn-win,.cm{overscroll-behavior:none}
body.no-prof #tch{display:none!important}
body.on-profile #tbAv,body.on-profile .tlvl,body.pn-out #tbAv,body.pn-out .tlvl{visibility:hidden}
#v-profile>*:not(#pfNew){display:none!important}
#tbBar{background:#58cc02}
.tav{display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:50%;border:2px solid #1f7a8c;box-sizing:border-box}
.pn{padding:4px 2px 12px}
.pn-head{position:relative;display:flex;align-items:center;gap:16px;padding:6px 4px 14px}
.pn-avwrap{position:relative;flex:none;width:104px;height:104px}
.pn-av{width:100%;height:100%;border-radius:50%;overflow:hidden;background:#e8f3f6;border:3px solid #1f7a8c;box-sizing:border-box;display:flex;align-items:center;justify-content:center;will-change:transform}
.pn-av .avimg,.pn-av img{width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important}
.pn-av .avemoji{font-size:48px}
.pn-edit{position:absolute;right:-4px;bottom:-4px;width:36px;height:36px;min-width:0;padding:0;border:3px solid #fff;border-radius:50%;background:#1f7a8c;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 3px 8px rgba(10,30,38,.3);animation:pnfade .25s .3s both}
@keyframes pnfade{from{opacity:0}to{opacity:1}}
.pn-edit:active{transform:scale(.92)}
.pn-id{flex:1;min-width:0}.pn-id h1{margin:0 0 6px;font-size:24px;line-height:1.15;overflow:hidden;text-overflow:ellipsis}
.pn-lvlrow{display:flex;align-items:center;gap:8px;margin:0 0 8px}
.pn-lv{flex:none;white-space:nowrap}
.pn-bar{position:relative;flex:1;height:16px;border-radius:8px;background:#e3edf0;overflow:hidden;will-change:transform}
.pn-bar i{display:block;height:100%;border-radius:8px;background:#58cc02;transition:width .4s}
.pn-bartxt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:800;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35);pointer-events:none}
.pn-tools{position:absolute;top:-2px;right:0;display:flex;gap:8px}
.pn-ib{width:42px;height:42px;min-width:0;padding:0;border:0;border-radius:50%;background:rgba(31,122,140,.1);color:#1f7a8c;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:none}
.pn-ib:active{transform:scale(.93)}
.pn-id{padding-top:34px}
.pn-h{margin:6px 4px 10px;font-size:18px}
.pn-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pn-st{display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:18px;background:#f3f8fa;border:1px solid #e2edf0;min-width:0}
.pn-si{flex:none;width:34px;height:34px;border-radius:12px;background:rgba(31,122,140,.13);color:#1f7a8c;display:flex;align-items:center;justify-content:center}
.pn-st div{min-width:0}.pn-st small{display:block;font-size:11.5px;font-weight:700;color:#6b8790;line-height:1.2}.pn-st b{display:block;font-size:19px;line-height:1.25;margin-top:1px}.pn-st em{display:block;font-style:normal;font-size:11.5px;color:#7a8e96;margin-top:1px;line-height:1.2}
.pn-toggle{display:block;width:100%;margin:10px 0 0;padding:10px;border:0;border-radius:14px;background:rgba(31,122,140,.08);color:#1f7a8c;font:800 14px system-ui,sans-serif;cursor:pointer}
.pn-toggle:active{background:rgba(31,122,140,.14)}
.pn-more{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pn-more.hidden{display:none}
.pn-note{margin:12px 6px 0;font-size:12px;color:#7a8e96;line-height:1.35;text-align:center}
.pn-ov{position:fixed;inset:0;z-index:80;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,30,38,.45);opacity:0;transition:opacity .2s}
.pn-ov.open{opacity:1}
.pn-win{width:100%;max-width:370px;max-height:86vh;display:flex;flex-direction:column;background:#fff;color:#1b2b31;border-radius:28px;box-shadow:0 20px 60px rgba(0,0,0,.35);transform:scale(.94);transition:transform .2s}
.pn-ov.open .pn-win{transform:none}
.pn-win header{flex:none;display:flex;align-items:center;justify-content:space-between;padding:16px 14px 6px 20px}.pn-win h2{margin:0;font-size:20px}
.pn-x{width:38px;height:38px;min-width:0;padding:0;border:0;border-radius:50%;background:rgba(31,122,140,.1);color:#1f7a8c;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:none}
.pn-rows{flex:1;overflow-y:auto;padding:4px 12px 6px;-webkit-overflow-scrolling:touch}
.pn-row{display:flex;align-items:center;gap:12px;width:100%;min-height:50px;padding:6px 8px;border:0;border-radius:14px;background:none;color:inherit;font:inherit;text-align:left;box-shadow:none}
.pn-btn{cursor:pointer}.pn-btn:active{background:rgba(31,122,140,.08)}
.pn-ri{flex:none;width:34px;height:34px;border-radius:12px;background:rgba(31,122,140,.1);color:#1f7a8c;display:flex;align-items:center;justify-content:center}
.pn-rl{flex:1;font-size:15.5px;font-weight:700}
.pn-ch{flex:none;color:#8aa0a8;transition:transform .2s}.pn-btn.open .pn-ch{transform:rotate(180deg)}
.pn-sw{flex:none;position:relative;width:50px;height:30px;min-width:0;padding:0;border:0;border-radius:15px;background:#cfdadf;cursor:pointer;transition:background .2s;box-shadow:none}
.pn-sw i{position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}
.pn-sw.on{background:#58cc02}.pn-sw.on i{transform:translateX(20px)}
.pn-sep{height:1px;background:#e8eff2;margin:6px 8px}
.pn-danger .pn-rl{color:#d33f3f}.pn-danger .pn-ri{background:rgba(211,63,63,.1);color:#d33f3f}
.pn-log{margin:2px 6px 8px 46px;max-height:240px;overflow-y:auto;border-left:3px solid #dbe8ec;padding-left:12px}.pn-log.hidden{display:none}
.pn-v{margin:0 0 12px}.pn-vh{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.pn-vh b{font-size:14.5px}.pn-vh span{font-size:10.5px;font-weight:800;background:#58cc02;color:#fff;border-radius:8px;padding:2px 7px}
.pn-vh time{font-size:11.5px;color:#7a8e96;margin-left:auto}.pn-v ul{margin:4px 0 0;padding-left:16px;font-size:12.5px;line-height:1.35;color:#3d5861}.pn-v li{margin-bottom:2px}
.pn-lg-e{font-size:13px;color:#7a8e96;margin:6px 0}
.pn-ver{flex:none;margin:0;padding:6px 0 16px;text-align:center;font-size:12px;color:#8aa0a8}
html.dark .pn-av{background:#10222a;border-color:#8fd3e3}html.dark .pn-id p{color:#9fb8c0}html.dark .pn-bar{background:#1d3a45}
html.dark .pn-st{background:#10222a;border-color:#1d3a45}html.dark .pn-st small{color:#9fb8c0}html.dark .pn-edit{border-color:#0b1a20}
html.dark .pn-toggle{background:rgba(143,211,227,.08);color:#8fd3e3}
html.dark .pn-win{background:#10222a;color:#e8f1f4}html.dark .pn-sep{background:#1d3a45}html.dark .pn-sw{background:#34505a}html.dark .pn-log{border-color:#27424d}html.dark .pn-v ul{color:#b9cdd3}
`;
