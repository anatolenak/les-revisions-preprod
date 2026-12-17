import { playRecording, stopRecording } from './khmer-audio.js';

// Une consonne conserve ses voyelles, diacritiques et souscrites dans le même bouton.
export function locateUnits(text) {
  const units = [];
  for (const char of String(text)) {
    const last = units[units.length - 1];
    const base = /[\u1780-\u17b3]/u.test(char);
    if (last?.base && (/[\u17b4-\u17d3\u17dd]/u.test(char) || (last.text.endsWith('\u17d2') && base))) last.text += char;
    else units.push({ text: char, base: base ? char : null });
  }
  return units;
}
export function locateState(text, target) {
  const units = locateUnits(text), found = new Set();
  const total = units.filter(unit => unit.base === target).length;
  if (!total) throw new Error('Lettre cible absente des bases du modèle');
  let mistakes = false;
  return {
    units, total, found,
    get complete() { return found.size === total; },
    get good() { return !mistakes; },
    select(index) {
      if (this.complete || !units[index]?.base || found.has(index)) return null;
      if (units[index].base !== target) { mistakes = true; return false; }
      found.add(index); return true;
    }
  };
}
const el = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
let manifestPromise;
async function letterAudio(letter) {
  if (!manifestPromise) manifestPromise = fetch(new URL('../data/khmer/audio-table.json', import.meta.url)).then(r => {
    if (!r.ok) throw new Error('Audio indisponible'); return r.json();
  }).catch(error => { manifestPromise = null; throw error; });
  const manifest = await manifestPromise, matches = [];
  for (const group of manifest.groups) for (const row of group.rows) if (row[0] === letter && row[2]) matches.push(group.audioDir + row[2]);
  return matches.length === 1 ? matches[0] : null;
}
export function mountLocate(root, question, onComplete, onChange) {
  const state = locateState(question.contextModel, question.contextAnswer);
  let locked = false, disposed = false, generation = 0;
  if (!document.getElementById('locateCss')) {
    const style = el('style'); style.id = 'locateCss';
    style.textContent = '.locate{grid-column:1/-1;width:100%;min-width:0}.locate-text{font-family:"Khmer Sangam MN","Noto Sans Khmer","Leelawadee UI","Khmer UI",serif;font-size:clamp(28px,6vw,38px);line-height:2.6;text-align:center;padding:12px 4px;letter-spacing:normal}.locate-letter{display:inline-block;vertical-align:baseline;font:inherit;line-height:1.9;letter-spacing:normal;white-space:nowrap;min-width:1.2em;min-height:64px;padding:.12em .06em;margin:2px 0;border:2px solid transparent;border-radius:10px;background:transparent;color:inherit;cursor:pointer;touch-action:manipulation}.locate-letter:focus-visible{outline:3px solid #168a75;outline-offset:2px}.locate-letter[data-found="true"]{background:#d7efe5;color:#14573f;border-color:#168a75}.locate-letter[data-wrong="true"]{background:#fbe2e4;color:#842336;border-color:#be3343}.locate-letter:disabled{opacity:1;cursor:default}.locate-status{min-height:1.6em}.locate-audio-status{font-size:13px;min-height:1.4em}';
    document.head.appendChild(style);
  }
  const wrap = el('div', undefined, 'locate');
  const help = el('p', state.total === 1 ? 'Clique directement sur la lettre demandée dans le texte.' : 'Clique sur toutes les occurrences de la lettre demandée dans le texte.');
  const phrase = el('div', undefined, 'locate-text'); phrase.lang = 'km'; phrase.setAttribute('role', 'group'); phrase.setAttribute('aria-label', 'Texte à explorer');
  const status = el('p', '', 'locate-status'); status.setAttribute('role', 'status');
  const audioStatus = el('p', '', 'locate-audio-status'); audioStatus.setAttribute('role', 'status');
  const buttons = new Map();
  function progress(prefix = '') { status.textContent = prefix + state.found.size + ' sur ' + state.total + (state.total > 1 ? ' occurrences trouvées.' : ' occurrence trouvée.'); }
  async function listen(letter) {
    const token = ++generation; audioStatus.textContent = ''; stopRecording();
    try {
      const path = await letterAudio(letter);
      if (!path || disposed || token !== generation) return;
      await playRecording(path, { onError: message => { if (!disposed && token === generation) audioStatus.textContent = message; } });
    } catch (_) { if (!disposed && token === generation) audioStatus.textContent = 'Son indisponible. Le repérage reste possible.'; }
  }
  function lock() { locked = true; for (const b of buttons.values()) b.disabled = true; }
  state.units.forEach((unit, index) => {
    if (!unit.base) { phrase.appendChild(document.createTextNode(unit.text)); return; }
    const button = el('button', unit.text, 'locate-letter'); button.type = 'button';
    button.dataset.index = String(index); button.setAttribute('aria-label', 'Lettre ' + unit.base + ', position ' + (index + 1)); button.setAttribute('aria-pressed', 'false');
    button.onclick = () => {
      if (locked || disposed) return;
      void listen(unit.base);
      for (const b of buttons.values()) b.dataset.wrong = 'false';
      const good = state.select(index);
      if (good === null) return;
      if (good) { button.dataset.found = 'true'; button.setAttribute('aria-pressed', 'true'); }
      else button.dataset.wrong = 'true';
      progress(good ? '' : 'Ce n’est pas la lettre demandée. Réessaie. '); onChange?.();
      if (state.complete) { lock(); onComplete(state.good); }
    };
    buttons.set(index, button); phrase.appendChild(button);
  });
  wrap.append(help, phrase, status, audioStatus); root.appendChild(wrap); progress();
  return {
    lock,
    check: () => state.complete ? state.good : null,
    dispose() { disposed = true; locked = true; generation++; stopRecording(); wrap.remove(); }
  };
}
