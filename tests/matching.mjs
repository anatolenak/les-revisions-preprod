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
  constructor(tag) { this.tag = tag; this.children = []; this.dataset = {}; this.style = {}; this.attributes = {}; this.disabled = false; }
  append(...nodes) { nodes.forEach(node => this.appendChild(node)); }
  appendChild(node) { node.parent = this; this.children.push(node); return node; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(node => node !== this); }
  setAttribute(name, value) { this.attributes[name] = value; }
  focus() {}
}
const oldDocument = globalThis.document, oldPlay = globalThis.__matchingPlay;
globalThis.document = { createElement: tag => new Node(tag), getElementById: () => null, head: new Node('head') };
const descend = node => [node, ...node.children.flatMap(descend)];
const button = (root, side, index) => descend(root).find(node => node.dataset.side === side && node.dataset.index === String(index));
async function connect(root, left, right) { await button(root, 'left', left).onclick(); button(root, 'right', right).onclick(); }
try {
  const root = new Node('root'), events = [];
  const widget = mountMatching(root, { pairs }, result => events.push(result));
  assert.equal(widget.check(), null);
  assert.equal(descend(root).filter(node => node.dataset.side === 'left')[0].dataset.index, '2');
  for (const side of ['left','right']) assert.deepEqual(descend(root).filter(n=>n.dataset.side===side).map(n=>n.style.gridRow),['1','2','3']);
  button(root,'right',0).onclick(); assert.equal(widget.check(),null);
  await connect(root,0,1); assert.equal(widget.check(),null); assert.equal(button(root,'left',0).dataset.state,'wrong');
  await connect(root,0,0); assert.equal(button(root,'left',0).disabled,true); assert.equal(button(root,'right',0).disabled,true);
  await connect(root,1,1); await connect(root,2,2);
  assert.equal(widget.check(),false); assert.equal(events.at(-1).complete,true); assert.equal(events.at(-1).good,false);
  assert.ok(descend(root).filter(n=>n.tag==='button').every(n=>n.disabled));
  await connect(root,0,2); assert.equal(widget.check(),false);widget.dispose();assert.equal(root.children.length,0);
  const goodRoot=new Node('root'),good=mountMatching(goodRoot,{pairs});
  for(let i=0;i<3;i++)await connect(goodRoot,i,i);
  assert.equal(good.check(),true);good.dispose();
  const audioRoot=new Node('root');let onError;
  globalThis.__matchingPlay=async(_,options)=>{onError=options.onError;return true;};
  const audioWidget=mountMatching(audioRoot,{pairs:sounds});
  assert.equal(button(audioRoot,'left',0).textContent,'Son 1 · écouter');
  await connect(audioRoot,0,0);onError('Échec tardif');assert.equal(button(audioRoot,'left',0).disabled,false);assert.equal(audioWidget.check(),null);
  globalThis.__matchingPlay=async()=>false;
  await connect(audioRoot,0,0);assert.equal(audioWidget.check(),null);
  let resolve;globalThis.__matchingPlay=()=>new Promise(done=>{resolve=done;});
  const pending=button(audioRoot,'left',0).onclick();audioWidget.dispose();resolve(true);await pending;assert.equal(audioRoot.children.length,0);
  const finalRoot=new Node('root');globalThis.__matchingPlay=async()=>true;
  const final=mountMatching(finalRoot,{pairs:sounds});
  for(let i=0;i<3;i++)await connect(finalRoot,i,i);
  assert.equal(final.check(),true);final.lock();final.dispose();
} finally { globalThis.document=oldDocument;globalThis.__matchingPlay=oldPlay; }
