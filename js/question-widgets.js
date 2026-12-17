import { mountMatching } from './matching.js';
import { installKhmerActivities } from './khmer-activities.js';
import { shuffle } from './engine.js';
import { playRecording, stopRecording } from './khmer-audio.js';
import { judgeOrder } from './word-order.js';

const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined) n.textContent = text; if (cls) n.className = cls; return n; };
function css() {
  if (document.getElementById('questionWidgetsCss')) return;
  const style = el('style'); style.id = 'questionWidgetsCss';
  style.textContent = '.word-order{grid-column:1/-1;width:100%}.word-bank,.word-answer{display:flex;flex-wrap:wrap;gap:8px;padding:12px;min-height:60px}.word-answer{border:2px dashed #7b9da7;border-radius:12px;margin-bottom:12px}.word-tile{font:inherit;font-size:22px;border:1px solid #8aadb7;border-radius:10px;padding:9px 14px;background:#e8f2f5;color:#18323a;cursor:pointer}.word-tile:focus-visible{outline:3px solid #168a75}.question-audio{grid-column:1/-1;margin-bottom:10px}.widget-status{font-size:13px;margin:6px 0}.word-answer:empty:before{content:"Ta réponse";opacity:.65}.lesson-letter{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;min-width:64px;min-height:64px;margin:6px 12px 6px 0;padding:6px 12px;border:1px solid #8aadb7;border-radius:12px;background:var(--card,#edf5f6);color:inherit;cursor:pointer;touch-action:manipulation}.lesson-letter-glyph{font-family:"Khmer Sangam MN","Noto Sans Khmer","Leelawadee UI","Khmer UI",serif;font-size:34px;line-height:1.6;letter-spacing:normal}.lesson-letter:focus-visible,.lesson-letter.audio-playing{outline:3px solid #168a75;outline-offset:2px}.lesson-audio-status{display:block;font-size:13px;line-height:1.5}';
  document.head.appendChild(style);
}
export function mountOrder(root, question, onChange) {
  if (question.t === 'match') return mountMatching(root, question, onChange);
  css(); const selected = []; let locked = false;
  const wrap = el('div', undefined, 'word-order');
  const answer = el('div', undefined, 'word-answer'); answer.setAttribute('aria-label', 'Phrase construite'); answer.setAttribute('aria-live', 'polite');
  const bank = el('div', undefined, 'word-bank'); bank.setAttribute('aria-label', 'Mots proposés');
  const reset = el('button', 'Recommencer', 's'); reset.type = 'button';
  const tokens = question.tokens; const order = shuffle(tokens.map((_, i) => i));
  function tile(index, remove) {
    const b = el('button', tokens[index], 'word-tile'); b.type = 'button'; b.disabled = locked;
    b.setAttribute('aria-label', (remove ? 'Retirer ' : 'Ajouter ') + tokens[index]);
    b.onclick = () => { if (locked) return; if (remove) selected.splice(selected.indexOf(index), 1); else selected.push(index); paint(); onChange?.(); };
    return b;
  }
  function paint() {
    answer.replaceChildren(...selected.map(i => tile(i, true)));
    bank.replaceChildren(...order.filter(i => !selected.includes(i)).map(i => tile(i, false)));
    reset.disabled = locked;
  }
  reset.onclick = () => { if (!locked) { selected.length = 0; paint(); onChange?.(); } };
  wrap.append(answer, bank, reset); root.appendChild(wrap); paint();
  return {
    check: () => selected.length ? judgeOrder(tokens, selected, question.orders) : null,
    lock: () => { locked = true; paint(); },
    dispose: () => { locked = true; wrap.remove(); }
  };
}
export function mountQuestionAudio(root, question, options = {}) {
  css(); const wrap = el('div', undefined, 'question-audio');
  const b = el('button', 'Écouter', 's'); b.type = 'button'; b.setAttribute('aria-pressed', 'false');
  const status = el('p', '', 'widget-status'); status.setAttribute('role', 'status');
  let disposed = false;
  b.onclick = async () => {
    status.textContent = '';
    const playing = await playRecording(question.audio, { button: b, onError: message => { if (!disposed) { status.textContent = message + ' Tu peux réessayer ou quitter sans terminer la session.'; options.onUnavailable?.(); } } });
    if (playing && !disposed) options.onReady?.();
  };
  wrap.append(b, status); root.prepend(wrap);
  return { dispose() { disposed = true; stopRecording(); wrap.remove(); } };
}
export function lessonRecording(manifest, glyph, series) {
  const matches = [];
  for (const group of manifest.groups || []) for (const row of group.rows || []) {
    if (row[0] === glyph && row[2] && (!group.series || series === group.series)) matches.push(group.audioDir + row[2]);
  }
  return matches.length === 1 ? matches[0] : null;
}
let lessonInstalled = false;
export function installLessonAudio() {
  installKhmerActivities();
  if (lessonInstalled) return;
  const body = document.getElementById('lsBody'); if (!body) return;
  lessonInstalled = true; css();
  const view = document.getElementById('v-lesson');
  let manifest = null, pending = null, generation = 0, statusId = 0;
  const visible = () => !view?.classList.contains('hidden');
  async function enhance() {
    if (!document.getElementById('lsUnit')?.textContent || !visible()) return;
    const token = ++generation; stopRecording();
    try {
      if (!manifest) {
        if (!pending) pending = fetch(new URL('../data/khmer/audio-table.json', import.meta.url)).then(r => { if (!r.ok) throw new Error('Audio absent'); return r.json(); }).catch(e => { pending = null; throw e; });
        manifest = await pending;
      }
      if (token !== generation || !visible()) return;
      body.querySelectorAll('li').forEach(li => {
        const series = li.textContent.match(/série\s+([âô])/i)?.[1]?.toLowerCase();
        li.querySelectorAll('b').forEach(glyph => {
          const letter = glyph.textContent.trim(), path = lessonRecording(manifest, letter, series);
          if (!path) return;
          if (glyph.nextElementSibling?.classList.contains('lesson-recording')) glyph.nextElementSibling.remove();
          const button = el('button', undefined, 'lesson-letter'); button.type = 'button';
          button.setAttribute('aria-pressed', 'false');
          button.setAttribute('aria-label', 'Écouter ' + letter + (series ? ', série ' + series : ''));
          const face = el('span', letter, 'lesson-letter-glyph'); face.lang = 'km'; button.appendChild(face);
          const status = el('span', '', 'lesson-audio-status'); status.id = 'lessonAudioStatus' + (++statusId); status.setAttribute('role', 'status');
          button.setAttribute('aria-describedby', status.id);
          let attempt = 0;
          button.onclick = () => {
            if (!visible() || !button.isConnected) return;
            const started = generation, click = ++attempt; status.textContent = ''; button.removeAttribute('title');
            void playRecording(path, { button, onError: message => {
              if (started !== generation || click !== attempt || !visible() || !button.isConnected) return;
              status.textContent = message + ' Clique à nouveau sur la lettre pour réessayer.'; button.title = message;
            } });
          };
          glyph.replaceWith(button); button.after(status);
        });
      });
    } catch (error) { console.warn('Sons de leçon indisponibles', error); }
  }
  new MutationObserver(() => { void enhance(); }).observe(body, { childList: true });
  if (view) new MutationObserver(() => {
    if (!visible()) { generation++; stopRecording(); }
    else void enhance();
  }).observe(view, { attributes: true, attributeFilter: ['class'] });
  void enhance();
}
