import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

let source = await readFile(new URL('../js/matching.js', import.meta.url), 'utf8');
source = source.replace(/^import .*;\n/gm, '');
source = "const shuffle = a => a.slice().reverse(); const playRecording = (...args) => globalThis.__matchingPlay(...args); const stopRecording = () => {};\n" + source;
const { judgeMatching, mountMatching } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const pairs = [{ left: 'ក', right: 'kâ' }, { left: 'ខ', right: 'khâ' }, { left: 'គ', right: 'kô' }];
assert.equal(judgeMatching(pairs, [0, 1, 2]), true);
assert.equal(judgeMatching(pairs, [1, 0, 2]), false);
assert.equal(judgeMatching(pairs, [0, 0, 2]), false);
assert.equal(judgeMatching(pairs, [0, 1]), false);
assert.equal(judgeMatching(pairs, [null, 1, 2]), false);
assert.equal(judgeMatching([], []), false);
assert.equal(judgeMatching([{ left: 'ក', right: 'a' }, { left: 'ខ', right: 'a' }], [0, 1]), false);
const sounds = pairs.map((p, i) => ({ right: p.left, audio: 'sound-' + i + '.mp3' }));
assert.equal(judgeMatching(sounds, [0, 1, 2]), false);
assert.equal(judgeMatching(sounds, [0, 1, 2], [true, false, true]), false);
assert.equal(judgeMatching(sounds, [0, 1, 2], [true, true, true]), true);
class Node {
  constructor(tag) { this.tag = tag; this.children = []; this.dataset = {}; this.attributes = {}; this.className = ''; this.disabled = false; this.classList = { add: value => { this.className += ' ' + value; } }; }
  append(...nodes) { nodes.forEach(node => this.appendChild(node)); }
  appendChild(node) { node.parent = this; this.children.push(node); return node; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(node => node !== this); }
  setAttribute(name, value) { this.attributes[name] = value; }
}
const oldDocument = globalThis.document;
const oldPlay = globalThis.__matchingPlay;
globalThis.document = { createElement: tag => new Node(tag), getElementById: () => null, head: new Node('head') };
const descend = node => [node, ...node.children.flatMap(descend)];
const button = (root, side, index) => descend(root).find(node => node.dataset.side === side && node.dataset.index === String(index));
const reset = root => descend(root).find(node => node.textContent === 'Recommencer');
async function connect(root, left, right) { await button(root, 'left', left).onclick(); button(root, 'right', right).onclick(); }
try {
  const root = new Node('root');
  const widget = mountMatching(root, { pairs });
  assert.equal(widget.check(), null);
  assert.equal(descend(root).filter(node => node.dataset.side === 'left')[0].dataset.index, '2');
  button(root, 'right', 0).onclick(); assert.equal(widget.check(), null);
  await connect(root, 0, 1); await connect(root, 1, 0); await connect(root, 2, 2);
  assert.equal(widget.check(), false);
  await connect(root, 0, 0); assert.equal(widget.check(), null);
  await connect(root, 1, 1); assert.equal(widget.check(), true);
  reset(root).onclick(); assert.equal(widget.check(), null);
  for (let i = 0; i < 3; i++) await connect(root, i, i);
  widget.lock();
  assert.equal(descend(root).filter(node => node.tag === 'button').every(node => node.disabled), true);
  await connect(root, 0, 2); assert.equal(widget.check(), true);
  widget.dispose(); assert.equal(root.children.length, 0);
  const audioRoot = new Node('root');
  let onError;
  globalThis.__matchingPlay = async (_, options) => { onError = options.onError; return true; };
  const audioWidget = mountMatching(audioRoot, { pairs: sounds });
  for (let i = 0; i < 3; i++) await connect(audioRoot, i, i);
  assert.equal(audioWidget.check(), true);
  onError('Échec tardif'); assert.equal(audioWidget.check(), null);
  globalThis.__matchingPlay = async () => false;
  await connect(audioRoot, 2, 2); assert.equal(audioWidget.check(), null);
  let resolve;
  globalThis.__matchingPlay = () => new Promise(done => { resolve = done; });
  const pending = button(audioRoot, 'left', 2).onclick();
  audioWidget.dispose(); resolve(true); await pending;
  assert.equal(audioRoot.children.length, 0);
} finally {
  globalThis.document = oldDocument;
  globalThis.__matchingPlay = oldPlay;
}
