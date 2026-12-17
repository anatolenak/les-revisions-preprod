// Tableau sonore khmer : présentation compacte, sans exercices par carte.
import { ctx, show, toast } from './ui.js';
import { playRecording, stopRecording } from './khmer-audio.js';

let installed = false;
let data = null;
let loading = null;
let request = 0;
let vowelSeries = 'â';

function element(tag, text, cls) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function card(item) {
  const color = item.series === 'â' ? ' blue' : item.series === 'ô' ? ' red' : ' neutral';
  const button = element('button', undefined, 'khmer-letter' + color);
  button.type = 'button';
  button.setAttribute('aria-pressed', 'false');
  button.setAttribute('aria-label', (item.audio ? 'Écouter ' : 'Audio indisponible pour ') + item.g);
  button.appendChild(element('span', item.g, 'khmer-glyph'));
  if (item.l) button.appendChild(element('span', item.l, 'khmer-label'));
  button.disabled = !item.audio;
  if (item.audio) button.addEventListener('click', () => {
    void playRecording(item.audio, { button, onError: toast });
  });
  return button;
}
function gridFor(items, five = false) {
  const grid = element('div', undefined, 'khmer-sound-grid');
  items.forEach(item => grid.appendChild(card(item)));
  if (five) for (let i = items.length; i < 5; i++) {
    const empty = element('span', undefined, 'khmer-empty');
    empty.setAttribute('aria-hidden', 'true'); grid.appendChild(empty);
  }
  return grid;
}
function section(root, title) {
  const node = element('section', undefined, 'khmer-section');
  node.appendChild(element('h2', title)); root.appendChild(node);
  return node;
}
function render() {
  const root = document.getElementById('tblGroups');
  root.replaceChildren();
  document.getElementById('v-table').classList.add('khmer-compact');
  document.getElementById('tblTitle').textContent = 'Alphabet khmer';
  ['tblSub', 'tblLegend', 'tblNote'].forEach(id => { document.getElementById(id).textContent = ''; });
  const consonants = section(root, 'Consonnes');
  const rows = [['Gutturales', 0, 5], ['Palatales', 5, 10], ['Rétroflexes', 10, 15], ['Dentales', 15, 20], ['Labiales', 20, 25], ['Semi-voyelles', 25, 29], ['Divers', 29, 33]];
  rows.forEach(([title, first, last]) => {
    consonants.appendChild(element('h3', title, 'khmer-row-title'));
    consonants.appendChild(gridFor(data.groups[0].items.slice(first, last), true));
  });
  const vowels = section(root, 'Voyelles');
  const tabs = element('div', undefined, 'khmer-color-tabs');
  tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', 'Choix des voyelles');
  const panel = element('div');
  const choices = [];
  const paint = () => {
    stopRecording(); panel.replaceChildren(gridFor(data.groups[vowelSeries === 'â' ? 1 : 2].items));
    choices.forEach(([button, series]) => button.setAttribute('aria-pressed', String(vowelSeries === series)));
  };
  [['â', 'blue', 'Voyelles bleues'], ['ô', 'red', 'Voyelles rouges']].forEach(([series, color, label]) => {
    const button = element('button', undefined, 'khmer-color-tab ' + color);
    button.type = 'button'; button.setAttribute('aria-label', label); button.title = label;
    const swatch = element('span', undefined, 'khmer-swatch'); swatch.setAttribute('aria-hidden', 'true');
    button.appendChild(swatch); button.addEventListener('click', () => { vowelSeries = series; paint(); });
    choices.push([button, series]); tabs.appendChild(button);
  });
  vowels.append(tabs, panel); paint();
  section(root, 'Voyelles indépendantes').appendChild(gridFor(data.groups[3].items));
  section(root, 'Chiffres et nombres').appendChild(gridFor(data.groups[4].items));
  ctx.deck = 'khmer'; show('v-table');
}
async function openTable() {
  const token = ++request; stopRecording();
  try {
    if (!data) {
      if (!loading) loading = fetch(new URL('../data/khmer/audio-table.json', import.meta.url), { cache: 'no-cache' })
        .then(response => { if (!response.ok) throw new Error('Tableau absent'); return response.json(); })
        .catch(error => { loading = null; throw error; });
      const raw = await loading;
      if (token !== request) return;
      data = { groups: raw.groups.map(group => ({ items: group.rows.map(row => ({
        g: row[0], l: row[1] || '', audio: row[2] ? group.audioDir + row[2] : null,
        series: row[4] || group.series || null
      })) })) };
    }
    if (token === request) render();
  } catch (error) {
    if (token === request) toast('Impossible de charger le tableau sonore.');
    console.error(error);
  }
}
export function initKhmerTable() {
  if (installed) return;
  installed = true;
  const style = element('style');
  style.textContent = `
#v-table.khmer-compact #tblSub,#v-table.khmer-compact #tblLegend,#v-table.khmer-compact #tblNote,#v-table.khmer-compact [data-action="startWeakTable"]{display:none}
.khmer-section{margin:24px 0}.khmer-row-title{font-size:13px;font-weight:500;opacity:.75;margin:16px 0 7px}
.khmer-sound-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.khmer-letter{box-sizing:border-box;min-width:0;width:100%;min-height:100px;border:1px solid #bdc5cc;border-radius:12px;padding:8px 3px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:6px;cursor:pointer;background:#edf0f3;color:#30303e;font:inherit}
.khmer-letter.blue{background:#d3e4f5;border-color:#94b4d2;color:#33304e}.khmer-letter.red{background:#f5d6da;border-color:#d6a0a9;color:#51303e}
.khmer-glyph{font-family:"Khmer Sangam MN","Noto Sans Khmer","Leelawadee UI",serif;font-size:clamp(25px,6vw,42px);line-height:1.75;max-width:100%;overflow-wrap:anywhere}
.khmer-label{font-size:14px;line-height:1.4;min-height:20px;max-width:100%;overflow-wrap:anywhere}
.khmer-letter:disabled{cursor:default;opacity:.65}.khmer-letter.audio-playing{outline:3px solid #168a75;outline-offset:1px}
.khmer-color-tabs{display:flex;gap:10px;margin:12px 0}.khmer-color-tab{border:2px solid transparent;border-radius:20px;padding:7px 18px;background:transparent;cursor:pointer}.khmer-color-tab[aria-pressed="true"]{border-color:currentColor}.khmer-color-tab.blue{color:#577fa5}.khmer-color-tab.red{color:#b26675}.khmer-swatch{display:block;width:28px;height:15px;border-radius:8px;background:currentColor}
.khmer-letter:focus-visible,.khmer-color-tab:focus-visible{outline:3px solid #168a75;outline-offset:3px}
@media(max-width:380px){.khmer-sound-grid{gap:5px}.khmer-letter{min-height:86px;padding:6px 2px}.khmer-label{font-size:12px}}
`;
  document.head.appendChild(style);
  document.addEventListener('click', event => {
    const button = event.target.closest?.('[data-action]');
    if (!button || button.disabled) return;
    if (button.dataset.action === 'showTable' && button.dataset.arg === 'khmer') {
      event.preventDefault(); event.stopImmediatePropagation(); void openTable(); return;
    }
    request++; stopRecording();
    if (button.dataset.action === 'showTable') document.getElementById('v-table')?.classList.remove('khmer-compact');
  }, true);
  const view = document.getElementById('v-table');
  if (view) new MutationObserver(() => {
    if (view.classList.contains('hidden')) stopRecording();
    else if (data && ctx.deck === 'khmer' && !document.querySelector('#tblGroups .khmer-sound-grid')) render();
    else if (ctx.deck !== 'khmer' && view.classList.contains('khmer-compact')) view.classList.remove('khmer-compact');
  }).observe(view, { attributes: true, attributeFilter: ['class'] });
}
