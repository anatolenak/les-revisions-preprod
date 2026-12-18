import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
class Node {
 constructor(tag,cls=''){this.tag=tag;this.className=cls;this.children=[];this.parentNode=null;this.attrs={};this.events={};this.textContent='';}
 get classList(){const n=this;return {add(c){n.className=(n.className+' '+c).trim();}};}
 appendChild(n){if(n.parentNode)n.parentNode.children=n.parentNode.children.filter(c=>c!==n);n.parentNode=this;this.children.push(n);return n;}
 append(...nodes){nodes.forEach(n=>this.appendChild(n));}
 replaceChildren(...nodes){this.children.forEach(n=>n.parentNode=null);this.children=[];this.append(...nodes);}
 before(n){const p=this.parentNode;if(n.parentNode)n.parentNode.children=n.parentNode.children.filter(c=>c!==n);n.parentNode=p;p.children.splice(p.children.indexOf(this),0,n);}
 contains(n){return this===n||this.children.some(c=>c.contains(n));}
 setAttribute(k,v){this.attrs[k]=v;}
 addEventListener(type,fn){(this.events[type]??=[]).push(fn);}
 querySelector(selector){return all(this).find(n=>n.className.split(' ').includes(selector.slice(1)))||null;}
}
const all=n=>n.children.flatMap(c=>[c,...all(c)]);
const view=new Node('div'),frame=new Node('div'),key=new Node('div','serkey'),root=new Node('div');view.append(frame);frame.append(key,root);
const nodes={'v-table':view,tblGroups:root,tblTitle:new Node('h1'),tblSub:new Node('p'),tblLegend:new Node('div'),tblNote:new Node('p')};
globalThis.document={createElement:t=>new Node(t),getElementById:id=>nodes[id]};
globalThis.__layoutCard=item=>{const b=new Node('button','khmer-letter');b.textContent=item.g;return b;};
let code=(await readFile(new URL('../js/khmer-table.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
code='const ctx={},show=()=>{},toast=()=>{},stopRecording=()=>{},playRecording=()=>{},renderKhmerCard=globalThis.__layoutCard;\n'+code+'\nexport const restoreForTest=restoreSeriesKey;export function renderForTest(groups){data={groups};render();}';
const mod=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const groups=[{items:Array.from({length:33},(_,i)=>({g:'c'+i}))},...['a','o','independent','number'].map(g=>({items:[{g}]}))];
mod.renderForTest(groups);
const con=root.children[0],vowels=root.children[1];
assert.equal(con.children[0].textContent,'Consonnes');assert.equal(con.children[1],key);
assert.equal(con.children[2].children.length,33);assert.deepEqual(con.children[2].children.map(b=>b.textContent),groups[0].items.map(i=>i.g));
assert.equal(all(root).filter(n=>n.tag==='h3').length,0);
assert.equal(vowels.children[0].textContent,'Voyelles');
const tabs=vowels.children[1],panel=vowels.children[2];assert.equal(panel.children[0].children[0].textContent,'a');
tabs.children[1].events.click[0]();assert.equal(panel.children[0].children[0].textContent,'o');assert.equal(con.children[2].children.length,33);
mod.renderForTest(groups);assert.equal(root.children[0].children[1],key);assert.equal(all(view).filter(n=>n.className==='serkey').length,1);
mod.restoreForTest();assert.equal(key.parentNode,frame);assert.ok(frame.children.indexOf(key)<frame.children.indexOf(root));
