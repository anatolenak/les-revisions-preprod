// Cartes et commandes de serie communes. Chaque ecran conserve la gestion audio.
export function renderKhmerCard(item, button = document.createElement('button')) {
  const extra = String(button.className || '').split(/\s+/).filter(c => c && !['lesson-letter','khmer-letter','blue','red','neutral'].includes(c));
  const color = item.series === 'â' ? 'blue' : item.series === 'ô' ? 'red' : 'neutral';
  button.className = ['khmer-letter',color,...extra].join(' '); button.type = 'button';
  const glyph = document.createElement('span'); glyph.className = 'khmer-glyph'; glyph.textContent = item.g;
  const contents = [glyph];
  if (item.l) { const label = document.createElement('span'); label.className = 'khmer-label'; label.textContent = item.l; contents.push(label); }
  button.replaceChildren(...contents);
  return button;
}
export function lessonCardItem(manifest, glyph, series) {
  const matches = [];
  for (const group of manifest?.groups || []) for (const row of group.rows || []) {
    const actual = row[4] || group.series || null;
    if (row[0] === glyph && actual === series) matches.push({g:glyph,l:row[1] || '',series:actual});
  }
  return matches.length === 1 ? matches[0] : null;
}
export function lessonCardTail(text, label) {
  const clean = text.replace(/\s*·\s*série\s+[âô](?=\s|$|[.,;:])/giu,'').trim();
  return ['',label,'· ' + label,'— ' + label,'- ' + label].includes(clean) ? '' : text;
}

// Commandes de serie communes ; les cartes et leurs commandes audio restent intactes.
export function decorateKhmerSeriesButton(button, series) {
  if (button.dataset.khmerSeriesButton === series) return button;
  button.type = 'button'; button.classList.add('khmer-series-button');
  button.dataset.khmerSeriesButton = series;
  const swatch = document.createElement('i'); swatch.className = 'khmer-series-swatch';
  swatch.setAttribute('aria-hidden','true');
  button.replaceChildren(swatch,document.createTextNode('série ' + series));
  button.setAttribute('aria-label','série ' + series); button.title = 'série ' + series;
  return button;
}
export function mountKhmerSeriesHighlight(group, getCards) {
  const original = [...group.childNodes];
  const attributes = ['role','aria-label'].map(name => [name,group.getAttribute(name)]);
  let selected = null, previous = [];
  const buttons = ['â','ô'].map(series => {
    const button = decorateKhmerSeriesButton(document.createElement('button'),series);
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click',() => { selected = selected === series ? null : series; paint(); });
    return button;
  });
  function paint() {
    const cards = getCards();
    if (cards.length !== previous.length || cards.some((card,i) => card !== previous[i])) selected = null;
    previous = cards;
    buttons.forEach(button => button.setAttribute('aria-pressed',String(selected === button.dataset.khmerSeriesButton)));
    cards.forEach(card => {
      const active = selected !== null && card.classList.contains(selected === 'â' ? 'blue' : 'red');
      if (card.classList.contains('khmer-series-highlight') !== active) card.classList.toggle('khmer-series-highlight',active);
    });
  }
  group.classList.add('khmer-series-controls'); group.setAttribute('role','group');
  group.setAttribute('aria-label','Mettre une série en évidence'); group.replaceChildren(...buttons); paint();
  return { paint, dispose() {
    previous.forEach(card => card.classList.remove('khmer-series-highlight'));
    group.replaceChildren(...original); group.classList.remove('khmer-series-controls');
    attributes.forEach(([name,value]) => value === null ? group.removeAttribute(name) : group.setAttribute(name,value));
  } };
}
export const KHMER_SERIES_CSS = `
:is(#v-table,#v-lesson) .khmer-series-controls{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin:12px 0}
:is(#v-table,#v-lesson) .khmer-series-button{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:6px 8px;border:2px solid transparent;border-radius:10px;background:transparent;color:var(--muted,#607781);font:inherit;font-size:14px;font-weight:600;cursor:pointer;box-shadow:none}
:is(#v-table,#v-lesson) .khmer-series-button[aria-pressed="true"]{border-color:currentColor}
:is(#v-table,#v-lesson) .khmer-series-button:focus-visible{outline:3px solid #168a75;outline-offset:2px}
:is(#v-table,#v-lesson) .khmer-series-button .khmer-series-swatch{display:inline-block;flex:0 0 16px;width:16px;height:6px;margin:0;border-radius:4px;background:#6fa3d8}
:is(#v-table,#v-lesson) .khmer-series-button[data-khmer-series-button="ô"] .khmer-series-swatch{background:#e0877e}
:is(#v-table,#v-lesson) .khmer-letter.blue.khmer-series-highlight{box-shadow:inset 0 0 0 2px #245a88}
:is(#v-table,#v-lesson) .khmer-letter.red.khmer-series-highlight{box-shadow:inset 0 0 0 2px #8a354e}
`;
let seriesObserver;
export function installKhmerSeriesControls() {
  if (seriesObserver) return;
  const style = document.createElement('style'); style.id = 'khmerSeriesControlsCss';
  style.textContent = KHMER_SERIES_CSS; document.head.appendChild(style);
  const groups = new WeakMap();
  const mount = (node,getCards) => {
    if (!node) return;
    let state = groups.get(node);
    if (!state) { state = mountKhmerSeriesHighlight(node,getCards); groups.set(node,state); }
    else state.paint();
  };
  const update = () => {
    const table = document.getElementById('v-table'), key = table?.querySelector('.serkey');
    if (table?.classList.contains('khmer-compact')) {
      mount(key,() => [...table.querySelectorAll('#tblGroups > .khmer-section:first-child .khmer-letter')]);
      table.querySelectorAll('.khmer-color-tab').forEach(button => {
        const series = button.classList.contains('blue') ? 'â' : 'ô';
        decorateKhmerSeriesButton(button,series);
      });
    } else if (key && groups.has(key)) { groups.get(key).dispose(); groups.delete(key); }
    const lesson = document.getElementById('v-lesson');
    mount(lesson?.querySelector('.khmer-ui-legend'),() => [...lesson.querySelectorAll('#lsBody .khmer-letter')]);
  };
  seriesObserver = new MutationObserver(update);
  for (const id of ['v-table','v-lesson']) {
    const view = document.getElementById(id);
    if (view) seriesObserver.observe(view,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  }
  update();
}
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',installKhmerSeriesControls,{once:true});
  else queueMicrotask(installKhmerSeriesControls);
}
