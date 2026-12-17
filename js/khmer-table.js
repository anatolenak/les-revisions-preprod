// Tableau sonore khmer ; les autres tableaux restent geres par ui-screens.js.
import { app } from './config.js';
import { ctx, show, toast } from './ui.js';
import { startPool } from './ui-quiz.js';
import { me } from './store.js';
import { playRecording, stopRecording } from './khmer-audio.js';

let installed = false;
let data = null;
let loading = null;
let request = 0;
let items = [];

function questionsFor(item) {
  const glyph = item.g.replaceAll('◌', '');
  return app.questions.filter(q => {
    if (q.deck !== 'khmer' || q.t === 'w') return false;
    if (item.match) return false; // Pas de correspondance approximative entre voyelles et mots.
    return q.big === glyph || Boolean(q.kh && q.c && q.c[0] === glyph);
  });
}
function levelFor(pool) {
  const stats = me()?.st || {};
  let ok = 0, ko = 0, seen = 0;
  pool.forEach(q => { const s = stats[q.id] || {}; ok += s.ok || 0; ko += s.ko || 0; if (s.ok) seen++; });
  if (!ok && !ko) return 0;
  const rate = ok / (ok + ko), coverage = pool.length ? seen / pool.length : 0;
  return rate < .5 ? 1 : rate < .75 || coverage < .5 ? 2 : rate >= .85 && coverage >= .85 ? 4 : 3;
}
function element(tag, text, cls) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function practice(item) {
  stopRecording();
  const pool = questionsFor(item);
  if (!pool.length) return toast('Aucun exercice associé pour le moment.');
  startPool('khmer', pool, Math.min(10, pool.length), null, { origin: 'table' });
}
function render() {
  const root = document.getElementById('tblGroups');
  root.replaceChildren();
  items = data.groups.flatMap(g => g.items);
  document.getElementById('tblTitle').textContent = 'Tableau sonore du khmer';
  document.getElementById('tblSub').textContent = 'Clique sur un caractère pour écouter ; utilise le bouton distinct pour les exercices.';
  document.getElementById('tblLegend').textContent = 'Les couleurs indiquent les résultats aux exercices associés, pas une évaluation de la prononciation.';
  document.getElementById('tblNote').textContent = 'Romanisation : système ONU des noms géographiques. Les valeurs des nombres sont numériques. Les mentions « non fournie » signalent une limite du document, pas une lettre abandonnée. Les associations audio restent à valider à l’écoute.';
  const source = element('a', 'Consulter la référence ONU');
  source.href = data.source; source.target = '_blank'; source.rel = 'noopener noreferrer';
  root.appendChild(source);
  data.groups.forEach(group => {
    const section = element('div', undefined, 'dgroup');
    section.appendChild(element('h2', group.title));
    const grid = element('div', undefined, 'khmer-sound-grid');
    group.items.forEach(item => {
      const pool = questionsFor(item);
      const wrap = element('div', undefined, 'khmer-sound-item');
      const listen = element('button', undefined, 'cell mst' + levelFor(pool));
      listen.type = 'button'; listen.setAttribute('aria-pressed', 'false');
      listen.setAttribute('aria-label', 'Écouter ' + item.g + (item.series ? ', série ' + item.series : ''));
      listen.appendChild(element('span', item.g, 'g'));
      listen.appendChild(element('span', item.l, 'l'));
      if (item.series) listen.appendChild(element('small', 'Série ' + item.series));
      listen.appendChild(element('small', item.audio ? 'Écouter' : 'Audio indisponible'));
      listen.disabled = !item.audio;
      listen.addEventListener('click', () => { void playRecording(item.audio, { button: listen, onError: toast }); });
      wrap.appendChild(listen);
      const train = element('button', 'S’entraîner', 's');
      train.type = 'button'; train.disabled = !pool.length;
      train.setAttribute('aria-label', 'S’entraîner sur ' + item.g);
      if (!pool.length) train.title = 'Exercices à ajouter dans le nouveau parcours';
      train.addEventListener('click', () => practice(item));
      wrap.appendChild(train); grid.appendChild(wrap);
    });
    section.appendChild(grid); root.appendChild(section);
  });
  ctx.deck = 'khmer';
  show('v-table');
}
async function openTable() {
  const token = ++request;
  stopRecording();
  try {
    if (!data) {
      if (!loading) loading = fetch(new URL('../data/khmer/audio-table.json', import.meta.url), { cache: 'no-cache' })
        .then(res => { if (!res.ok) throw new Error('Tableau absent'); return res.json(); })
        .catch(error => { loading = null; throw error; });
      const raw = await loading;
      if (token !== request) return;
      data = { ...raw, groups: raw.groups.map(group => ({ title: group.title, items: group.rows.map(row => ({
        g: row[0], l: row[1] || 'Non fournie dans la référence ONU retenue',
        audio: row[2] ? group.audioDir + row[2] : null,
        match: row[3] || null, series: row[4] || group.series || null
      })) })) };
    }
    if (token !== request) return;
    render();
  } catch (error) {
    if (token === request) toast('Impossible de charger le tableau sonore. Vérifie la connexion.');
    console.error(error);
  }
}
export function initKhmerTable() {
  if (installed) return;
  installed = true;
  const style = element('style');
  style.textContent = '.khmer-sound-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:10px}.khmer-sound-item{display:flex;flex-direction:column;gap:5px;min-width:0}.khmer-sound-item>.cell{width:100%;height:auto;min-height:145px;padding:10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px}.khmer-sound-item .g{font-size:36px;line-height:1.6;overflow-wrap:anywhere}.khmer-sound-item .l{white-space:normal;overflow-wrap:anywhere}.khmer-sound-item small{font-size:11px}.khmer-sound-item .audio-playing{outline:3px solid #168a75;outline-offset:2px}.khmer-sound-item button:focus-visible{outline:3px solid #168a75;outline-offset:2px}';
  document.head.appendChild(style);
  document.addEventListener('click', event => {
    const button = event.target.closest?.('[data-action]');
    if (!button || button.disabled) return;
    if (button.dataset.action === 'showTable' && button.dataset.arg === 'khmer') {
      event.preventDefault(); event.stopImmediatePropagation(); void openTable(); return;
    }
    request++;
    if (button.dataset.action === 'startWeakTable' && ctx.deck === 'khmer' && data) {
      event.preventDefault(); event.stopImmediatePropagation(); stopRecording();
      const unique = new Map();
      items.forEach(item => { if ([1, 2].includes(levelFor(questionsFor(item)))) questionsFor(item).forEach(q => unique.set(q.id, q)); });
      const pool = [...unique.values()];
      if (!pool.length) return toast('Aucun exercice associé à revoir pour le moment.');
      startPool('khmer', pool, Math.min(10, pool.length), null, { origin: 'table' });
    } else stopRecording();
  }, true);
  const view = document.getElementById('v-table');
  if (view) new MutationObserver(() => {
    if (view.classList.contains('hidden')) stopRecording();
    else if (data && ctx.deck === 'khmer' && !document.querySelector('#tblGroups .khmer-sound-grid')) render();
  })
    .observe(view, { attributes: true, attributeFilter: ['class'] });
}
