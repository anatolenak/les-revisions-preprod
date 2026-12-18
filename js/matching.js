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
  const pairs = question.pairs, selection = pairs.map(() => null), heard = pairs.map(() => false);
  let active = null, wrong = [], mistakes = false, locked = false, disposed = false, generation = 0;
  if (!document.getElementById('matchingCss')) {
    const css = element('style'); css.id = 'matchingCss';
    css.textContent = '.matching{grid-column:1/-1;width:100%;min-width:0}.matching-columns{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(76px,auto);gap:12px;align-items:stretch}.matching-button{font:inherit;font-size:20px;line-height:1.7;min-width:0;min-height:76px;padding:10px;border:2px solid #8aadb7;border-radius:12px;background:var(--card,#edf5f6);color:inherit;overflow-wrap:anywhere;cursor:pointer;touch-action:manipulation}.matching-button[data-state="active"],.matching-button:focus-visible{outline:3px solid #168a75;outline-offset:2px}.matching-button[data-state="matched"]{background:#d7efe5;color:#14573f;border-color:#168a75;opacity:.7}.matching-button[data-state="wrong"]{background:#fbe2e4;color:#842336;border-color:#be3343}.matching-button:disabled{cursor:default}.matching-status{min-height:1.6em}';
    document.head.appendChild(css);
  }
  const wrap = element('div', undefined, 'matching');
  const help = element('p', 'Choisis à gauche, puis à droite. Chaque paire est corrigée immédiatement.');
  const columns = element('div', undefined, 'matching-columns');
  const status = element('p', '', 'matching-status'); status.setAttribute('role', 'status');
  const leftButtons = [], rightButtons = [];
  const complete = () => selection.every((value, i) => value === i);
  function progress(prefix = '') { status.textContent = prefix + selection.filter(value => value !== null).length + ' / ' + pairs.length + ' paires trouvées.'; }
  function paint() {
    for (const [side, buttons] of [['left',leftButtons],['right',rightButtons]]) buttons.forEach((button, i) => {
      button.disabled = locked || selection[i] === i;
      button.dataset.state = selection[i] === i ? 'matched' : wrong.includes(side + i) ? 'wrong' : side === 'left' && active === i ? 'active' : '';
      if (!pairs[i].audio || side === 'right') button.setAttribute('aria-pressed', String(side === 'left' && active === i));
    });
  }
  shuffle(pairs.map((_, i) => i)).forEach((i, row) => {
    const label = pairs[i].audio ? 'Son ' + (i + 1) + ' · écouter' : pairs[i].left;
    const button = element('button', label, 'matching-button'); button.type = 'button';
    button.dataset.side = 'left'; button.dataset.index = String(i); button.style.gridColumn = '1'; button.style.gridRow = String(row + 1);
    button.setAttribute('aria-label', label); button.setAttribute('aria-pressed', 'false');
    button.onclick = async () => {
      if (locked || disposed || selection[i] === i) return;
      const token = ++generation; stopRecording(); active = null; wrong = []; progress(); paint();
      if (pairs[i].audio) {
        const playing = await playRecording(pairs[i].audio, { button, onError: message => {
          if (disposed || locked || token !== generation) return;
          heard[i] = false; selection[i] = null; active = null;
          progress(message + ' Réessaie ou passe la question. '); paint(); onChange?.({complete:false});
        } });
        if (!playing || disposed || locked || token !== generation) return;
        heard[i] = true;
      }
      if (disposed || locked || token !== generation) return;
      active = i; paint();
    };
    leftButtons[i] = button; columns.appendChild(button);
  });
  shuffle(pairs.map((_, i) => i)).forEach((i, row) => {
    const button = element('button', pairs[i].right, 'matching-button'); button.type = 'button';
    button.dataset.side = 'right'; button.dataset.index = String(i); button.style.gridColumn = '2'; button.style.gridRow = String(row + 1);
    button.onclick = () => {
      if (locked || disposed || selection[i] === i) return;
      if (active === null) { progress('Choisis d’abord un élément à gauche. '); return; }
      const chosen = active; active = null;
      if (chosen !== i) { mistakes = true; wrong = ['left' + chosen,'right' + i]; progress('Ce n’est pas la bonne paire. Réessaie. '); }
      else { selection[i] = i; wrong = []; progress('Bonne association ! '); }
      paint();
      if (complete()) { locked = true; generation++; stopRecording(); paint(); }
      onChange?.({complete:complete(),good:!mistakes,kind:chosen === i ? 'correct' : 'wrong'});
      if (!locked) leftButtons.find(b => !b.disabled)?.focus();
    };
    rightButtons[i] = button; columns.appendChild(button);
  });
  wrap.append(help, columns, status); root.appendChild(wrap); progress(); paint();
  return {
    check: () => complete() ? !mistakes && judgeMatching(pairs, selection, heard) : null,
    lock() { locked = true; active = null; generation++; stopRecording(); paint(); },
    dispose() { disposed = true; locked = true; generation++; stopRecording(); wrap.remove(); }
  };
}
