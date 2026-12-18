import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source=await readFile(new URL('../js/khmer-letter-card.js',import.meta.url),'utf8');
const {decorateKhmerSeriesButton,mountKhmerSeriesHighlight,KHMER_SERIES_CSS}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
class Node {
 constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.dataset={};this.events=[];this.className='';}
 get childNodes(){return this.children;}
 get classList(){const n=this;return {contains:c=>n.className.split(' ').includes(c),add(c){if(!this.contains(c))n.className=(n.className+' '+c).trim();},remove(c){n.className=n.className.split(' ').filter(x=>x!==c).join(' ');},toggle(c,force){force?this.add(c):this.remove(c);}};}
 setAttribute(k,v){this.attrs[k]=v;}
 getAttribute(k){return this.attrs[k]??null;}
 removeAttribute(k){delete this.attrs[k];}
 replaceChildren(...nodes){this.children=nodes;}
 addEventListener(type,fn){this.events.push({type,fn});}
 click(){this.events.filter(e=>e.type==='click').forEach(e=>e.fn());}
}
globalThis.document={createElement:t=>new Node(t),createTextNode:text=>({textContent:text})};
const blue=new Node('button'),red=new Node('button');blue.className='khmer-letter blue';red.className='khmer-letter red';
let audio=0;blue.addEventListener('click',()=>audio++);
const group=new Node('div'),original=new Node('span');group.children=[original];
let cards=[blue,red];const state=mountKhmerSeriesHighlight(group,()=>cards);
const [a,o]=group.children;
assert.equal(a.children[1].textContent,'série â');assert.equal(o.children[1].textContent,'série ô');
a.click();assert.equal(a.attrs['aria-pressed'],'true');assert.ok(blue.classList.contains('khmer-series-highlight'));assert.ok(!red.classList.contains('khmer-series-highlight'));
state.paint();assert.equal(a.attrs['aria-pressed'],'true');
o.click();assert.ok(!blue.classList.contains('khmer-series-highlight'));assert.ok(red.classList.contains('khmer-series-highlight'));
o.click();assert.ok(!red.classList.contains('khmer-series-highlight'));
blue.click();assert.equal(audio,1);assert.equal(cards.length,2);
a.click();cards=[new Node('button')];state.paint();assert.equal(a.attrs['aria-pressed'],'false');
state.dispose();assert.equal(group.children[0],original);assert.equal(group.attrs.role,undefined);
const vowel=new Node('button');vowel.className='khmer-color-tab blue';vowel.setAttribute('aria-pressed','true');
let swaps=0;vowel.addEventListener('click',()=>swaps++);
decorateKhmerSeriesButton(vowel,'â');const swatch=vowel.children[0];decorateKhmerSeriesButton(vowel,'â');
assert.equal(vowel.children[0],swatch);assert.equal(vowel.attrs['aria-pressed'],'true');assert.equal(vowel.events.length,1);
vowel.click();assert.equal(swaps,1);
assert.ok(!KHMER_SERIES_CSS.includes('opacity:'));assert.ok(!KHMER_SERIES_CSS.includes('display:none'));assert.ok(!KHMER_SERIES_CSS.includes('filter:'));
