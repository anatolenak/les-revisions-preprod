import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const configCode=await readFile(new URL('../js/khmer-ui-config.js',import.meta.url),'utf8');
const {KHMER_UI:C}=await import('data:text/javascript;base64,'+Buffer.from(configCode).toString('base64'));
const css=await readFile(new URL('../css/khmer.css',import.meta.url),'utf8');
for(const key of ['lesson-card-width','lesson-card-height','lesson-card-glyph','lesson-card-label','lesson-card-gap']){
 assert.ok(C.sizes[key]>0);assert.ok(css.includes('var(--khmer-ui-'+key+')'));
}
assert.equal(C.sizes['lesson-card-width'],64);assert.equal(C.sizes['lesson-card-height'],100);
for(const property of ['width','min-width','max-width'])assert.ok(css.includes(property+':var(--khmer-ui-lesson-card-width)'));
for(const property of ['height','min-height','max-height'])assert.ok(css.includes(property+':var(--khmer-ui-lesson-card-height)'));
assert.ok(css.includes('repeat(auto-fill,var(--khmer-ui-lesson-card-width))'));
assert.ok(css.includes('#v-lesson #lsBody.lesson-list.khmer-card-grid'));
assert.equal(css.slice(css.indexOf('/* Dimensions constantes')).includes('#v-table'),false);
