import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
let code = await readFile(new URL('../js/khmer-activities.js', import.meta.url), 'utf8');
code = code.replace(/^import .*;\n/gm, '');
code = 'const app = globalThis.__app; const ctx = globalThis.__ctx;\n' + code;
const categories = [{ id: 'a', review: false, chest: false, activities: [{title: 'Reconnaître'}] }, {id: 'b', review: false, activities: [{title: 'Écouter'}]}];
globalThis.__app = { cfg: { decks: [{id: 'khmer', categories}] } };
globalThis.__ctx = {deck: 'hist'};
const nodes = [];
for (const cat of categories) for (const kind of ['read','lesson','review','chest']) {
 const caption = { textContent: kind };
 const row = { style: {}, querySelector: () => caption };
 const button = { dataset: {cat: cat.id, kind, i: '0'}, closest: () => row, setAttribute(name, value) {this[name] = value;}, caption, row };
 nodes.push(button);
}
let update;
globalThis.document = {getElementById: () => ({ querySelectorAll: () => nodes })};
globalThis.MutationObserver = class {constructor(callback) {update = callback;} observe() {}};
const {installKhmerActivities} = await import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
installKhmerActivities();
assert.ok(nodes.every(n => n.row.style.display === undefined));
globalThis.__ctx.deck = 'khmer'; update();
assert.equal(nodes.find(n => n.dataset.cat === 'a' && n.dataset.kind === 'lesson').caption.textContent, 'Reconnaître');
assert.equal(nodes.find(n => n.dataset.cat === 'b' && n.dataset.kind === 'lesson').caption.textContent, 'Écouter');
assert.ok(nodes.filter(n => n.dataset.kind === 'review').every(n => n.row.style.display === 'none'));
assert.equal(nodes.find(n => n.dataset.cat === 'a' && n.dataset.kind === 'chest').row.style.display, 'none');
assert.equal(nodes.find(n => n.dataset.cat === 'b' && n.dataset.kind === 'chest').row.style.display, undefined);
assert.ok(nodes.filter(n => n.dataset.kind === 'read').every(n => n.row.style.display === undefined));
