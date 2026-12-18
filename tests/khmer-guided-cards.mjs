import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const url=s=>'data:text/javascript;base64,'+Buffer.from(s).toString('base64');
const card=await readFile(new URL('../js/khmer-letter-card.js',import.meta.url),'utf8');
const config=await readFile(new URL('../js/khmer-ui-config.js',import.meta.url),'utf8');
const source=(await readFile(new URL('../js/khmer-ui.js',import.meta.url),'utf8')).replace("'./khmer-ui-config.js'",JSON.stringify(url(config))).replace("'./khmer-letter-card.js'",JSON.stringify(url(card)));
const {mountKhmerOperands,decorateOperands}=await import(url(source));
const all=n=>n.children.flatMap(c=>[c,...all(c)]);
class Node {
 constructor(tag){this.tag=tag;this.className='';this.children=[];this.dataset={};this.attrs={};this.textContent='';this.replacements=0;}
 appendChild(n){this.children.push(n);n.parentNode=this;return n;}
 setAttribute(k,v){this.attrs[k]=v;}
 replaceChildren(...nodes){this.replacements++;this.children=[];nodes.forEach(n=>this.appendChild(n));}
 querySelectorAll(selector){return all(this).filter(n=>n.className.split(' ').includes(selector.slice(1)));}
 querySelector(s){return this.querySelectorAll(s)[0]||null;}
 remove(){this.parentNode.children=this.parentNode.children.filter(n=>n!==this);}
}
const heading=new Node('h1');heading.textContent='Consigne originale';
globalThis.document={createElement:t=>new Node(t),getElementById:id=>id==='question'?heading:null};
const table={groups:[{rows:[['ក','kâ','','','â']]},{series:'â',rows:[['◌ូ','o']]},{series:'ô',rows:[['◌ូ','u']]}]};
const root=new Node('div');
const widget=mountKhmerOperands(root,{q:'Écris avec ក et ◌ូ.',tokens:['ក','◌ូ'],show:'SECRET'});
const box=root.children[0];decorateOperands(box,table);
const operands=box.querySelectorAll('.khmer-ui-operand');assert.equal(operands.length,2);
for(const n of operands){assert.ok(n.className.includes('khmer-letter blue'));assert.ok(n.querySelector('.khmer-glyph'));assert.ok(n.querySelector('.khmer-label'));assert.equal(n.querySelector('.khmer-ui-marker'),null);assert.equal(n.tag,'div');}
assert.equal(operands[0].querySelector('.khmer-label').textContent,'kâ');assert.equal(operands[1].querySelector('.khmer-label').textContent,'o');
const counts=operands.map(n=>n.replacements);decorateOperands(box,table);assert.deepEqual(operands.map(n=>n.replacements),counts);
assert.ok(![root,...all(root)].some(n=>String(n.textContent).includes('SECRET')));
widget.dispose();assert.equal(root.children.length,0);assert.equal(heading.textContent,'Consigne originale');
mountKhmerOperands(root,{q:'Écris កូ.',tokens:['ក','◌ូ'],show:'SECRET'});
const combinedBox=root.children[0];decorateOperands(combinedBox,table);
const combined=combinedBox.querySelector('.khmer-ui-operand');assert.equal(combined.querySelector('.khmer-glyph').textContent,'កូ');assert.equal(combined.querySelector('.khmer-label').textContent.trim(),'');
const empty=new Node('div');mountKhmerOperands(empty,{audioOnly:true,q:'Écoute.',tokens:['ក','◌ូ'],show:'SECRET'});assert.equal(empty.children.length,0);
