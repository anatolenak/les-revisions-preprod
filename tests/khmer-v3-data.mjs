import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const root = new URL('../', import.meta.url);
const chapters = [];
for (let n = 1; n <= 4; n++) chapters.push(JSON.parse(await readFile(new URL('data/decks/tous/khmer/v3/' + String(n).padStart(2, '0') + '.json', root), 'utf8')));
const questions = chapters.flatMap(c => c.questions);
assert.equal(questions.length, 96);
assert.equal(new Set(questions.map(q => q.id)).size, questions.length);
assert.equal(chapters.flatMap(c => c.categories).length, 4);
assert.equal(questions.filter(q => q.t === 'match').length, 8);
assert.equal(questions.filter(q => q.exerciseKind === 'locate').length, 8);
assert.equal(questions.filter(q => q.exerciseKind === 'gap').length, 11);
for (const chapter of chapters) {
  const category = chapter.categories[0];
  assert.ok(chapter.lessons[category.id]);
  assert.equal(category.review, false);
  const L = Math.max(1, Math.round(chapter.questions.length / 10));
  assert.equal(category.activities.length, L);
  for (let i = 0; i < L; i++) assert.equal(category.activities[i].count, Math.floor((i + 1) * chapter.questions.length / L) - Math.floor(i * chapter.questions.length / L));
  for (const q of chapter.questions) {
    assert.equal(q.cat, category.id);
    if (q.t === 'm') assert.equal(new Set(q.c).size, q.c.length);
    if (q.t === 'match') {
      assert.ok(q.pairs.length >= 3);
      assert.equal(new Set(q.pairs.map(p => p.right)).size, q.pairs.length);
      assert.ok(q.show);
      for (const p of q.pairs) assert.ok(p.audio || p.left);
    }
    if (q.exerciseKind === 'gap') {
      assert.equal(q.contextGap.replace('□', q.contextAnswer), q.contextModel);
      assert.ok(q.c[0] === q.contextAnswer || q.c[0] === '◌' + q.contextAnswer);
    }
    if (q.exerciseKind === 'locate') assert.ok(q.contextModel.includes(q.c[0]));
    if (q.t === 'order') for (const order of q.orders) {
      const available = q.tokens.slice();
      for (const token of order) { const i = available.indexOf(token); assert.ok(i >= 0); available.splice(i, 1); }
    }
  }
}
