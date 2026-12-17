import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const source = await readFile(new URL('../js/question-widgets.js', import.meta.url),'utf8');
class Node {
  constructor(tag='',text='') { this.tag=tag;this.text=text;this.children=[];this.attrs={};this.classes=new Set();this.classList={contains:c=>this.classes.has(c),add:c=>this.classes.add(c),remove:c=>this.classes.delete(c)}; }
  get textContent() {return this.text+this.children.map(n=>n.textContent).join('');}
  set textContent(value) {this.text=value;this.children=[];}
  get isConnected() {return this.connected===true || Boolean(this.parent?.isConnected);}
  appendChild(n) {this.children.push(n);n.parent=this;return n;}
  setAttribute(k,v) {this.attrs[k]=v;}
  removeAttribute(k) {delete this.attrs[k];}
  replaceWith(n) {const i=this.parent.children.indexOf(this);this.parent.children.splice(i,1,n);n.parent=this.parent;this.parent=null;}
  remove() {const i=this.parent.children.indexOf(this);this.parent.children.splice(i,1);this.parent=null;}
  after(n) {const i=this.parent.children.indexOf(this);this.parent.children.splice(i+1,0,n);n.parent=this.parent;}
  querySelectorAll(tag) {return this.children.flatMap(n=>[...(n.tag===tag?[n]:[]),...n.querySelectorAll(tag)]);}
}
const body=new Node('body');body.connected=true;
const view=new Node('view'),unit=new Node('unit','Leçon'),head=new Node('head');
function row(letter,series) {const li=new Node('li',' · série '+series),b=new Node('b',letter);li.appendChild(b);body.appendChild(li);return li;}
const a=row('◌ា','â'),o=row('◌ា','ô'),c=row('ក','â'),word=row('ខ្ញុំ','â');
const manifest={groups:[{audioDir:'consonnes/',rows:[['ក','kâ','ka.mp3']]},{audioDir:'light/',series:'â',rows:[['◌ា','a','a.mp3']]},{audioDir:'heavy/',series:'ô',rows:[['◌ា','éa','ea.mp3']]}]};
let plays=[],stops=0,fail=false,requested=0;
globalThis.document={head,getElementById:id=>({lsBody:body,lsUnit:unit,'v-lesson':view}[id]||head.children.find(n=>n.id===id)),createElement:tag=>new Node(tag)};
const observers=[];
globalThis.MutationObserver=class {constructor(fn){this.fn=fn;observers.push(this);}observe(target){this.target=target;}};
globalThis.fetch=async()=>{requested++;return {ok:true,json:async()=>manifest};};
globalThis.__lessonPlay=(path,options)=>{plays.push(path);if(fail)options.onError('Erreur audio.');return Promise.resolve(!fail);};
globalThis.__lessonStop=()=>{stops++;};
const code=source.replace(/^import .*;\n/gm,'').replace("new URL('../data/khmer/audio-table.json', import.meta.url)","'manifest'");
const mod=await import('data:text/javascript;base64,'+Buffer.from('const playRecording=globalThis.__lessonPlay,stopRecording=globalThis.__lessonStop,installKhmerActivities=()=>{};\n'+code).toString('base64'));
assert.equal(mod.lessonRecording(manifest,'◌ា','â'),'light/a.mp3');
assert.equal(mod.lessonRecording(manifest,'◌ា','ô'),'heavy/ea.mp3');
assert.equal(mod.lessonRecording(manifest,'◌ា',undefined),null);
assert.equal(mod.lessonRecording(manifest,'ខ្ញុំ','â'),null);
assert.equal(mod.lessonRecording({groups:[...manifest.groups,manifest.groups[0]]},'ក','â'),null);
mod.installLessonAudio();await new Promise(r=>setTimeout(r,0));
assert.equal(requested,1);assert.equal(body.querySelectorAll('button').length,3);assert.equal(word.querySelectorAll('b').length,1);
const ba=a.querySelectorAll('button')[0],bo=o.querySelectorAll('button')[0],bc=c.querySelectorAll('button')[0];
assert.equal(ba.textContent,'◌ា');assert.equal(bc.textContent,'ក');assert.ok(ba.attrs['aria-label'].includes('série â'));
ba.onclick();ba.onclick();bo.onclick();assert.deepEqual(plays,['light/a.mp3','light/a.mp3','heavy/ea.mp3']);
fail=true;bc.onclick();assert.equal(bc.textContent,'ក');assert.ok(c.querySelectorAll('span').some(n=>n.textContent.includes('réessayer')));
fail=false;bc.onclick();assert.equal(bc.textContent,'ក');assert.equal(c.querySelectorAll('span').at(-1).textContent,'');
const count=plays.length;view.classes.add('hidden');observers.find(o=>o.target===view).fn();bc.onclick();assert.equal(plays.length,count);assert.ok(stops>0);
view.classes.delete('hidden');const fresh=row('ក','â');observers.find(o=>o.target===body).fn();await new Promise(r=>setTimeout(r,0));
assert.equal(body.querySelectorAll('button').length,4);fresh.querySelectorAll('button')[0].onclick();assert.equal(plays.length,count+1);bc.onclick();assert.equal(plays.length,count+2);
const detached=fresh.querySelectorAll('button')[0];fresh.remove();detached.onclick();assert.equal(plays.length,count+2);
mod.installLessonAudio();assert.equal(observers.length,2);
