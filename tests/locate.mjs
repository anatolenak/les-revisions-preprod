import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('../js/locate.js', import.meta.url), 'utf8');
class Node {
  constructor(tag = '') { this.tag = tag; this.children = []; this.dataset = {}; this.style = {}; this.attrs = {}; this.textContent = ''; this.disabled = false; this.classList = { add() {}, remove() {} }; }
  appendChild(n) { this.children.push(n); n.parent = this; return n; }
  append(...nodes) { nodes.forEach(n => this.appendChild(n)); }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
  setAttribute(k,v) { this.attrs[k] = v; }
  focus() {}
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(n => n !== this); }
}
const nodes = new Map(), head = new Node('head');
globalThis.document = { head, readyState: 'loading', addEventListener() {}, createElement: tag => new Node(tag), createTextNode: text => ({textContent: text}), getElementById: id => nodes.get(id) || head.children.find(n => n.id === id) };
const all = n => [n, ...(n.children || []).flatMap(all)];
const buttons = n => all(n).filter(n => n.tag === 'button');
const moduleOf = code => import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
let plays = 0;
globalThis.__play = async () => { plays++; return true; };
globalThis.__stop = () => {};
const oldFetch = globalThis.fetch;
globalThis.fetch = async () => ({ok:true,json:async()=>({groups:[{audioDir:'audio/',rows:[['ក','', 'ka.mp3'],['ខ','','kha.mp3']]}]})});
try {
  const code = source.replace(/^import .*;\n/gm, '').replace("new URL('../data/khmer/audio-table.json', import.meta.url)", "'manifest'");
  const mod = await moduleOf('const playRecording=globalThis.__play,stopRecording=globalThis.__stop;\n' + code);
  assert.deepEqual(mod.locateUnits('ខ្ញុំ').map(u => u.text), ['ខ្ញុំ']);
  assert.deepEqual(mod.locateUnits('គ្រូបង្រៀន').map(u => u.text), ['គ្រូ','ប','ង្រៀ','ន']);
  const state = mod.locateState('កាខាកា។','ក');
  assert.equal(state.total,2); assert.equal(state.select(0),true); assert.equal(state.select(0),null);
  assert.equal(state.select(1),false); assert.equal(state.select(2),true); assert.equal(state.complete,true); assert.equal(state.good,false); assert.equal(state.select(1),null);
  assert.throws(() => mod.locateState('កា','ខ'));
  for (const n of [1,2,3,4]) {
    const chapter = JSON.parse(await readFile(new URL('../data/decks/tous/khmer/v3/' + String(n).padStart(2,'0') + '.json', import.meta.url),'utf8'));
    for (const q of chapter.questions.filter(q => q.exerciseKind === 'locate')) {
      const units = mod.locateUnits(q.contextModel);
      assert.equal(units.map(u => u.text).join(''),q.contextModel);
      assert.equal(units.filter(u => u.base === q.contextAnswer).length,Array.from(q.contextModel).filter(c => c === q.contextAnswer).length);
    }
  }
  const root = new Node(), results = [];
  const widget = mod.mountLocate(root,{contextModel:'កាខាកា។',contextAnswer:'ក'},good=>results.push(good));
  const bs = buttons(root); assert.deepEqual(bs.map(b=>b.textContent),['កា','ខា','កា']);
  bs[0].onclick(); bs[0].onclick(); bs[1].onclick(); assert.equal(results.length,0); assert.equal(bs[0].dataset.found,'true');
  bs[2].onclick(); assert.deepEqual(results,[false]); assert.ok(bs.every(b=>b.disabled)); assert.equal(widget.check(),false);
  bs[1].onclick(); assert.equal(results.length,1);
  await new Promise(resolve=>setTimeout(resolve,0)); assert.equal(plays,1);
  widget.dispose(); assert.equal(root.children.length,0);
  const clean = new Node(), goodResults = [];
  const w = mod.mountLocate(clean,{contextModel:'កាកា',contextAnswer:'ក'},good=>goodResults.push(good));
  buttons(clean).forEach(b=>b.onclick()); assert.deepEqual(goodResults,[true]); assert.equal(w.check(),true); w.dispose();
  const q = {id:'locate-test',deck:'khmer',t:'m',exerciseKind:'locate',contextModel:'កាខាកា',contextAnswer:'ក',c:['ក','ខ'],q:'Retrouve kâ',big:'កាខាកា'};
  const player = {st:{}};
  globalThis.__quiz = {app:{cfg:{scoring:{}}},me:()=>player,pick:(pool,st,n)=>pool.slice(0,n),audio:{unlock(){},snd(){}},stopRecording:globalThis.__stop,show(){},$:(id)=>{if(!nodes.has(id))nodes.set(id,new Node(id));return nodes.get(id);},deckOf:()=>({icon:'',categories:[]}),themeName:()=>'',esc:x=>x,kh:x=>x,ic:()=>'',say(){},fitNow(){},mountLocate:mod.mountLocate,gain:()=>({total:10,bonus:0}),reactAnswer(){},goTrain(){},installLessonAudio(){}};
  let quizSource = await readFile(new URL('../js/ui-quiz.js', import.meta.url),'utf8');
  quizSource = quizSource.replace(/^import .*;\n/gm,'');
  const quiz = await moduleOf('const {'+Object.keys(globalThis.__quiz).join(',')+'}=globalThis.__quiz;\n'+quizSource);
  quiz.startPool('khmer',[q],1);
  let current = buttons(nodes.get('mcq')); assert.equal(current.length,3);
  current[0].onclick(); assert.equal(quiz.S.answered,false); current[2].onclick(); assert.equal(quiz.S.score,1); assert.equal(player.st[q.id].ok,1);
  quiz.leaveQuiz(); assert.equal(quiz.S,null);
  quiz.startPool('khmer',[q],1); current=buttons(nodes.get('mcq')); current[1].onclick(); current[0].onclick(); current[2].onclick();
  assert.equal(quiz.S.score,0); assert.equal(player.st[q.id].ko,1);
  quiz.leaveQuiz(); quiz.startPool('khmer',[q],1); current=buttons(nodes.get('mcq')); quiz.skip(); assert.ok(current.every(b=>b.disabled)); assert.equal(player.st[q.id].ko,2); quiz.leaveQuiz();
} finally { globalThis.fetch = oldFetch; }
