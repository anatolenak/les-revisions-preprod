import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const url=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const card=await readFile(new URL('../js/khmer-letter-card.js',import.meta.url),'utf8');
const config=await readFile(new URL('../js/khmer-ui-config.js',import.meta.url),'utf8');
const all=n=>n.children.flatMap(c=>[c,...all(c)]);
class Node {
 constructor(tag){this.tag=tag;this.className='';this.children=[];this.dataset={};this.attrs={};this.style={};this.replacements=0;this.value='';}
 get textContent(){return this.value+this.children.map(n=>n.textContent).join('');}
 set textContent(v){this.value=String(v);this.children=[];}
 get classList(){return {contains:c=>this.className.split(' ').includes(c),add:(...cs)=>{this.className=[...new Set([...this.className.split(' ').filter(Boolean),...cs])].join(' ');}};}
 appendChild(n){this.children.push(n);n.parentNode=this;return n;}
 append(...nodes){nodes.forEach(n=>this.appendChild(n));}
 setAttribute(k,v){this.attrs[k]=String(v);}
 replaceChildren(...nodes){this.replacements++;this.value='';this.children=[];this.append(...nodes);}
 querySelectorAll(selector){return all(this).filter(n=>selector.split(',').some(s=>n.className.split(' ').includes(s.trim().slice(1))));}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
 focus(){}
 remove(){this.parentNode.children=this.parentNode.children.filter(n=>n!==this);}
}
const root=new Node('div'), head=new Node('head');
globalThis.document={createElement:t=>new Node(t),getElementById:id=>id==='v-quiz'?root:null,head};
globalThis.__answerManifest={groups:[{rows:[['ក','kâ','','','â']]}]};
let source=await readFile(new URL('../js/khmer-ui.js',import.meta.url),'utf8');
source=source.replace("'./khmer-ui-config.js'",JSON.stringify(url(config))).replace("'./khmer-letter-card.js'",JSON.stringify(url(card))).replace('let manifest = null, observer;','let manifest = globalThis.__answerManifest, observer;');
const {decorateQuiz,isKhmerLetterAnswer}=await import(url(source));
for(const text of ['◌ា','◌ិ','◌ុ','េ◌','េ◌ា','ា','ឥ','ក'])assert.equal(isKhmerLetterAnswer(text),true,text);
for(const text of ['កូ','ខ្មែរ','ខ្ញុំ ជា សិស្ស','a','Son 1 · écouter','១',''])assert.equal(isKhmerLetterAnswer(text),false,text);
const make=(text,cls)=>{const b=new Node('button');b.textContent=text;b.className=cls;root.appendChild(b);return b;};
const vowels=['◌ា','◌ិ','◌ុ','េ◌','េ◌ា'].map(v=>make(v,'choice kh'));
const handler=()=>true;vowels[0].onclick=handler;vowels[0].dataset.ok='1';vowels[0].dataset.action='choose';vowels[0].disabled=true;
const matching=make('◌ូ','matching-button');matching.dataset.state='wrong';matching.dataset.side='right';matching.dataset.index='2';
const word=make('ខ្មែរ','choice kh'), phrase=make('ខ្ញុំ ជា សិស្ស','choice kh'), audio=make('Son 1 · écouter','matching-button');
const legacy=make('','choice kh'), span=new Node('span');span.className='khmer-ui-glyph';span.textContent='◌ី';legacy.appendChild(span);
const guided=new Node('div');guided.className='khmer-ui-operands';const operand=new Node('div');operand.className='khmer-ui-operand';operand.dataset.khmerSource='ក';guided.appendChild(operand);root.appendChild(guided);
decorateQuiz(root);
const cards=[...vowels,matching,legacy];
for(const b of cards){assert.ok(b.classList.contains('khmer-answer-card'));assert.ok(b.classList.contains('neutral'));assert.ok(!b.classList.contains('blue'));assert.ok(!b.classList.contains('red'));assert.equal(b.querySelector('.khmer-label').textContent.trim(),'');assert.equal(b.querySelector('.khmer-glyph').lang,'km');}
assert.equal(vowels[0].onclick,handler);assert.equal(vowels[0].dataset.ok,'1');assert.equal(vowels[0].dataset.action,'choose');assert.equal(vowels[0].disabled,true);assert.equal(matching.dataset.state,'wrong');assert.equal(matching.dataset.index,'2');
for(const b of [word,phrase,audio])assert.ok(!b.classList.contains('khmer-answer-card'));
assert.equal(word.textContent,'ខ្មែរ');assert.equal(phrase.textContent,'ខ្ញុំ ជា សិស្ស');assert.equal(audio.textContent,'Son 1 · écouter');
assert.ok(operand.classList.contains('blue'));assert.equal(operand.querySelector('.khmer-label').textContent,'kâ');
const counts=[...cards,operand].map(b=>b.replacements);decorateQuiz(root);assert.deepEqual([...cards,operand].map(b=>b.replacements),counts);
const matchingSource=(await readFile(new URL('../js/matching.js',import.meta.url),'utf8')).replace("'./engine.js'",JSON.stringify(url('export const shuffle=a=>a;'))).replace("'./khmer-audio.js'",JSON.stringify(url('export const playRecording=async()=>true;export const stopRecording=()=>{};')));
const {mountMatching}=await import(url(matchingSource));
for(const mistake of [false,true]){
 const host=new Node('div'), changes=[];
 const widget=mountMatching(host,{pairs:[{audio:'test.mp3',right:'◌ា'},{left:'i',right:'◌ិ'},{left:'o',right:'◌ូ'}]},r=>changes.push(r));
 decorateQuiz(host);
 const buttons=host.querySelectorAll('.matching-button');const left=buttons.filter(b=>b.dataset.side==='left'),right=buttons.filter(b=>b.dataset.side==='right');
 assert.ok(left.every(b=>!b.classList.contains('khmer-answer-card')));assert.ok(right.every(b=>b.classList.contains('khmer-answer-card')));assert.equal(widget.check(),null);
 if(mistake){await left[0].onclick();right[1].onclick();decorateQuiz(host);assert.equal(right[1].dataset.state,'wrong');}
 for(let i=0;i<3;i++){await left[i].onclick();right[i].onclick();decorateQuiz(host);assert.equal(right[i].dataset.state,'matched');assert.equal(right[i].disabled,true);}
 assert.equal(widget.check(),!mistake);assert.equal(changes.at(-1).complete,true);assert.equal(changes.at(-1).good,!mistake);widget.dispose();assert.equal(host.children.length,0);
}
