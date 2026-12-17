import { shuffle } from './engine.js';
import { playRecording, stopRecording } from './khmer-audio.js';

export function judgeMatching(pairs, selection, heard = []) {
  if (!Array.isArray(pairs) || pairs.length < 2 || !Array.isArray(selection) || selection.length !== pairs.length) return false;
  if (new Set(pairs.map(p => String(p.right).normalize('NFC').trim())).size !== pairs.length) return false;
  return pairs.every((pair, i) => selection[i] === i && (!pair.audio || heard[i] === true));
}
const element = (tag, text, cls) => {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
};
export function mountMatching(root, question, onChange) {
  const pairs = question.pairs;
  let selection = pairs.map(() => null), heard = pairs.map(() => false);
  let active = null, locked = false, disposed = false, generation = 0;
  if (!document.getElementById('matchingCss')) {
    const css = element('style'); css.id = 'matchingCss';
    css.textContent = '.matching{grid-column:1/-1;width:100%}.matching-columns{display:grid;grid-template-columns:1fr 1fr;gap:14px}.matching-column{display:flex;flex-direction:column;gap:10px;min-width:0}.matching-button{font:inherit;font-size:20px;min-height:54px;padding:10px;border:2px solid #8aadb7;border-radius:10px;background:#edf5f6;color:#18323a;overflow-wrap:anywhere;cursor:pointer}.matching-button[data-active="true"]{outline:3px solid #168a75}.matching-button[data-linked="true"]{border-style:dashed}.matching-button:focus-visible{outline:3px solid #168a75}.matching-status{min-height:1.5em}.matching-good{border-color:#168a75}.matching-bad{border-color:#be3343}';
    document.head.appendChild(css);
  }
  const wrap = element('div', undefined, 'matching');
  const help = element('p', 'Choisis un élément à gauche, puis sa correspondance à droite. Tu peux modifier tes paires avant de valider.');
  const columns = element('div', undefined, 'matching-columns');
  const left = element('div', undefined, 'matching-column');
  const right = element('div', undefined, 'matching-column');
  const status = element('p', '', 'matching-status'); status.setAttribute('role', 'status');
  const reset = element('button', 'Recommencer', 's'); reset.type = 'button';
  const leftButtons = [], rightButtons = [];
  function paint() {
    leftButtons.forEach((button, i) => {
      const label = pairs[i].audio ? 'Son ' + (i + 1) + ' · écouter' : pairs[i].left;
      button.textContent = label + (selection[i] === null ? '' : ' → ' + pairs[selection[i]].right);
      button.dataset.active = String(active === i);
      button.dataset.linked = String(selection[i] !== null);
      button.disabled = locked;
      button.setAttribute('aria-label', label + (selection[i] === null ? '' : ', associé à ' + pairs[selection[i]].right));
    });
    rightButtons.forEach((button, i) => {
      const linked = selection.indexOf(i);
      button.textContent = pairs[i].right + (linked < 0 ? '' : ' ← ' + (linked + 1));
      button.dataset.linked = String(linked >= 0); button.disabled = locked;
    });
    reset.disabled = locked;
  }
  shuffle(pairs.map((_, i) => i)).forEach(i => {
    const button = element('button', '', 'matching-button'); button.type = 'button';
    button.dataset.side = 'left'; button.dataset.index = String(i);
    if (pairs[i].audio) button.setAttribute('aria-pressed', 'false');
    button.onclick = async () => {
      if (locked || disposed) return;
      const token = ++generation;
      active = null; status.textContent = ''; paint();
      if (pairs[i].audio) {
        const playing = await playRecording(pairs[i].audio, { button, onError: message => {
          if (disposed || locked || token !== generation) return;
          heard[i] = false; selection[i] = null; active = null;
          status.textContent = message + ' Réessaie ou quitte la session.'; paint();
        } });
        if (!playing || disposed || locked || token !== generation) return;
        heard[i] = true;
      }
      if (disposed || locked || token !== generation) return;
      active = i; paint();
    };
    leftButtons[i] = button; left.appendChild(button);
  });
  shuffle(pairs.map((_, i) => i)).forEach(i => {
    const button = element('button', '', 'matching-button'); button.type = 'button';
    button.dataset.side = 'right'; button.dataset.index = String(i);
    button.onclick = () => {
      if (locked || disposed) return;
      if (active === null) { status.textContent = 'Choisis d’abord un élément à gauche.'; return; }
      const previous = selection.indexOf(i);
      if (previous >= 0) selection[previous] = null;
      selection[active] = i; active = null;
      status.textContent = selection.filter(value => value !== null).length + ' / ' + pairs.length + ' paires préparées';
      paint(); onChange?.();
    };
    rightButtons[i] = button; right.appendChild(button);
  });
  reset.onclick = () => {
    if (locked || disposed) return;
    generation++; stopRecording(); selection = pairs.map(() => null); heard = pairs.map(() => false); active = null;
    status.textContent = ''; paint(); onChange?.();
  };
  columns.append(left, right); wrap.append(help, columns, status, reset); root.appendChild(wrap); paint();
  return {
    check: () => selection.some(value => value === null) || pairs.some((pair, i) => pair.audio && !heard[i]) ? null : judgeMatching(pairs, selection, heard),
    lock: () => {
      locked = true; active = null; generation++; stopRecording(); paint();
      leftButtons.forEach((button, i) => button.classList.add(selection[i] === i ? 'matching-good' : 'matching-bad'));
    },
    dispose: () => { disposed = true; locked = true; generation++; stopRecording(); wrap.remove(); }
  };
}
