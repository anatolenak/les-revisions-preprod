import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import './locate.mjs';
const domProto=globalThis.__quiz.$('mcq').constructor.prototype;
domProto.querySelectorAll=function(selector){const nodes=n=>(n.children||[]).flatMap(c=>[c,...nodes(c)]);return nodes(this).filter(n=>selector.split(',').some(s=>s.trim().startsWith('.')?String(n.className||'').split(' ').includes(s.trim().slice(1)):n.tag===s.trim()));};
domProto.querySelector=function(selector){return this.querySelectorAll(selector)[0]||null;};

const moduleOf=code=>import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const configUrl='data:text/javascript;base64,'+Buffer.from(await readFile(new URL('../js/khmer-ui-config.js',import.meta.url),'utf8')).toString('base64');
const cardUrl='data:text/javascript;base64,'+Buffer.from(await readFile(new URL('../js/khmer-letter-card.js',import.meta.url),'utf8')).toString('base64');
const uiCode=(await readFile(new URL('../js/khmer-ui.js',import.meta.url),'utf8')).replace("'./khmer-ui-config.js'",JSON.stringify(configUrl)).replace("'./khmer-letter-card.js'",JSON.stringify(cardUrl));
const uiUrl='data:text/javascript;base64,'+Buffer.from(uiCode).toString('base64');
const writing=await moduleOf((await readFile(new URL('../js/khmer-writing.js',import.meta.url),'utf8')).replace("'./khmer-ui.js'",JSON.stringify(uiUrl))); 
const q={id:'writing-test',deck:'khmer',t:'order',q:'Construis la combinaison avec ក et ◌ា.',tokens:['ក','◌ា'],orders:[['ក','◌ា']],show:'កា',why:'Modèle'};
assert.equal(writing.judgeKhmerCombination('',q),null);
assert.equal(writing.judgeKhmerCombination(' កា ',q),true);
for(const value of ['kaa','ក','គា','កិ','ក ា','ក◌ា'])assert.equal(writing.judgeKhmerCombination(value,q),false);
let count=0;
for(let n=1;n<=4;n++){
  const chapter=JSON.parse(await readFile(new URL('../data/decks/tous/khmer/v3/'+String(n).padStart(2,'0')+'.json',import.meta.url),'utf8'));
  for(const item of chapter.questions.filter(q=>q.t==='order'&&q.tokens.some(t=>t.includes('◌')))){
    count++;assert.equal(writing.judgeKhmerCombination(item.show,item),true);
  }
}
assert.equal(count,7);
let matchingSource=await readFile(new URL('../js/matching.js',import.meta.url),'utf8');
matchingSource=matchingSource.replace(/^import .*;\n/gm,'');
globalThis.__uxPlay=async()=>true;
const matching=await moduleOf('const shuffle=a=>a.slice().reverse(),playRecording=(...a)=>globalThis.__uxPlay(...a),stopRecording=()=>{};\n'+matchingSource);
let orderCalls=0;
Object.assign(globalThis.__quiz,{mountKhmerWriting:writing.mountKhmerWriting,toast(){},mountOrder:(root,q,fn)=>{
  if(q.t==='match')return matching.mountMatching(root,q,fn);
  orderCalls++;return {check:()=>true,lock(){},dispose(){}};
}});
const quizSource=(await readFile(new URL('../js/ui-quiz.js',import.meta.url),'utf8')).replace(/^import .*;\n/gm,'');
const quiz=await moduleOf('const {'+Object.keys(globalThis.__quiz).join(',')+'}=globalThis.__quiz;\n'+quizSource);
const all=n=>[n,...(n.children||[]).flatMap(all)];
const root=()=>globalThis.__quiz.$('mcq');
quiz.startPool('khmer',[q],1);
let input=all(root()).find(n=>n.tag==='input');assert.ok(input);assert.equal(input.lang,'km');assert.equal(all(root()).filter(n=>n.tag==='button').length,0);
quiz.check();assert.equal(quiz.S.answered,false);input.value='កា';input.oncompositionstart();quiz.check();assert.equal(quiz.S.answered,false);input.oncompositionend();
input.onkeydown({key:'Enter',preventDefault(){},stopPropagation(){}});assert.equal(quiz.S.score,1);quiz.check();assert.equal(quiz.S.score,1);quiz.leaveQuiz();
quiz.startPool('khmer',[q],1);input=all(root()).find(n=>n.tag==='input');input.value='គា';quiz.check();assert.equal(quiz.S.score,0);assert.equal(input.disabled,true);quiz.leaveQuiz();
const m={id:'matching-test',deck:'khmer',t:'match',q:'Associe',pairs:[{left:'ក',right:'kâ'},{left:'ខ',right:'khâ'},{left:'គ',right:'kô'}]};
function b(side,index){return all(root()).find(n=>n.dataset?.side===side&&n.dataset.index===String(index));}
async function connect(l,r){await b('left',l).onclick();b('right',r).onclick();}
quiz.startPool('khmer',[m],1);await connect(0,0);assert.equal(quiz.S.answered,false);await connect(1,1);await connect(2,2);assert.equal(quiz.S.answered,true);assert.equal(quiz.S.score,1);quiz.leaveQuiz();
quiz.startPool('khmer',[m],1);await connect(0,1);await connect(0,0);await connect(1,1);await connect(2,2);assert.equal(quiz.S.score,0);quiz.leaveQuiz();
quiz.startPool('khmer',[m],1);quiz.skip();assert.ok(all(root()).filter(n=>n.tag==='button').every(n=>n.disabled));quiz.leaveQuiz();
const phrase={...q,id:'phrase-test',tokens:['ខ្ញុំ','ជា','គ្រូបង្រៀន'],orders:[['ខ្ញុំ','ជា','គ្រូបង្រៀន']]};
quiz.startPool('khmer',[phrase],1);assert.equal(orderCalls,1);quiz.leaveQuiz();
