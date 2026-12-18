import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const url=code=>'data:text/javascript;base64,'+Buffer.from(code).toString('base64');
const configCode=await readFile(new URL('../js/khmer-ui-config.js',import.meta.url),'utf8');
const {KHMER_UI:C}=await import(url(configCode));
const cardUrl='data:text/javascript;base64,'+Buffer.from(await readFile(new URL('../js/khmer-letter-card.js',import.meta.url),'utf8')).toString('base64');
const source=(await readFile(new URL('../js/khmer-ui.js',import.meta.url),'utf8')).replace("'./khmer-ui-config.js'",JSON.stringify(url(configCode))).replace("'./khmer-letter-card.js'",JSON.stringify(cardUrl));
const {glyphSeries,visibleOperands,presentationCss}=await import(url(source));
const table=JSON.parse(await readFile(new URL('../data/khmer/audio-table.json',import.meta.url),'utf8'));
for(const group of table.groups)for(const row of group.rows)if(row[4])assert.equal(glyphSeries(table,row[0]),row[4]);
assert.equal(glyphSeries(table,'◌ា'),null);
assert.equal(glyphSeries(table,'◌ា','ô'),'ô');
assert.equal(glyphSeries(table,'កា','ô'),'â');
for(const s of ['ខ្ញុំ','ប៉','អ៊ា','ក្ក'])assert.equal(glyphSeries(table,s),null);
assert.equal(C.contexts.assessment,false);
assert.equal(C.contexts.guided,true);
let count=0;
for(let n=1;n<=4;n++){
 const chapter=JSON.parse(await readFile(new URL('../data/decks/tous/khmer/v3/'+String(n).padStart(2,'0')+'.json',import.meta.url),'utf8'));
 for(const q of chapter.questions.filter(q=>q.t==='order'&&q.tokens.some(t=>t.includes('◌')))){
  const parts=visibleOperands(q);assert.ok(parts.length);assert.equal(parts.join('').replaceAll('◌',''),q.show);count++;
 }
}
assert.equal(count,7);
assert.deepEqual(visibleOperands({audioOnly:true,q:'Écoute',tokens:['ក','◌ា']}),[]);
assert.deepEqual(visibleOperands({q:'Écris de mémoire.',tokens:['ក','◌ា']}),[]);
const css=presentationCss();assert.ok(css.includes('--khmer-ui-prompt:48px'));assert.ok(!css.includes('#v-table'));
assert.equal(css.includes('#v-quiz .matching-button[data-khmer-series'),false);
