import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const moduleOf=s=>import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'));
const shared=await moduleOf(await readFile(new URL('../js/khmer-letter-card.js',import.meta.url),'utf8'));
class Node {
 constructor(tag){this.tag=tag;this.className='';this.children=[];this.attrs={};this.events=[];this.textContent='';}
 appendChild(n){this.children.push(n);return n;}
 replaceChildren(...n){this.children=n;}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(type,fn){this.events.push({type,fn});}
}
globalThis.document={createElement:t=>new Node(t)};
function element(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
let plays=0;const playRecording=()=>plays++,toast=()=>{};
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

globalThis.__renderCard=shared.renderKhmerCard;globalThis.__playCard=playRecording;
const tableCode=(await readFile(new URL('../js/khmer-table.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
const table=await moduleOf('const renderKhmerCard=globalThis.__renderCard,playRecording=globalThis.__playCard,toast=()=>{};\n'+tableCode+'\nexport const cardForTest=card;');
const shape=n=>({tag:n.tag,cls:n.className,text:n.textContent,attrs:n.attrs,type:n.type,disabled:n.disabled,children:n.children.map(shape)});
for(const item of [{g:'ក',l:'kâ',series:'â',audio:'ka.mp3'},{g:'គ',l:'kô',series:'ô',audio:'ko.mp3'},{g:'◌ិ',l:'ĕ',series:'â',audio:'e.mp3'},{g:'ឥ',l:'ĕ',series:null,audio:null}]){
 const before=card(item),after=table.cardForTest(item);assert.deepEqual(shape(after),shape(before));
 assert.equal(after.events.length,item.audio?1:0);
 if(item.audio)after.events[0].fn();
}
assert.equal(plays,3);
const original=new Node('button'),click=()=>{};original.onclick=click;original.className='lesson-letter audio-playing';original.setAttribute('aria-describedby','status-1');
shared.renderKhmerCard({g:'◌ិ',l:'ĕ',series:'â'},original);
assert.equal(original.onclick,click);assert.equal(original.attrs['aria-describedby'],'status-1');assert.equal(original.className,'khmer-letter blue audio-playing');
assert.deepEqual(original.children.map(n=>n.className),['khmer-glyph','khmer-label']);
assert.equal(shared.lessonCardTail(' · ĕ · série â','ĕ'),'');
assert.equal(shared.lessonCardTail(' · ĕ','ĕ'),'');
assert.equal(shared.lessonCardTail(' · autre explication','ĕ'),' · autre explication');
const manifest={groups:[{series:'â',rows:[['◌ិ','ĕ']]},{series:'ô',rows:[['◌ិ','ĭ']]}]};
assert.equal(shared.lessonCardItem(manifest,'◌ិ','ô').l,'ĭ');
assert.equal(shared.lessonCardItem(manifest,'◌ិ',null),null);
