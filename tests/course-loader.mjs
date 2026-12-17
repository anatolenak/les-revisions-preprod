import assert from 'node:assert/strict';
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const source = await readFile(new URL('js/course-loader.js', root), 'utf8');
const paths = [1, 2, 3, 4].map(n => 'data/decks/tous/khmer/v2/' + String(n).padStart(2, '0') + '.json');
const fixtures = new Map();
for (const path of paths) fixtures.set(path, JSON.parse(await readFile(new URL(path, root), 'utf8')));
const directory = await mkdtemp(join(tmpdir(), 'khmer-loader-'));
const previousFetch = globalThis.fetch;
try {
  const modulePath = join(directory, 'loader.mjs');
  await writeFile(modulePath, source);
  const { loadCourses } = await import(pathToFileURL(modulePath).href);
  globalThis.fetch = async path => ({ ok: fixtures.has(path), status: fixtures.has(path) ? 200 : 404, json: async () => structuredClone(fixtures.get(path)) });
  const makeApp = files => ({ cfg: { courseFiles: files, decks: [{ id: 'hist', name: 'Histoire', categories: [] }] }, lessons: {}, questions: [{ id: 'other', deck: 'hist' }, { id: 'old', deck: 'khmer' }] });
  function verify(app) {
    const khmer = app.cfg.decks.find(d => d.id === 'khmer');
    assert.ok(khmer);
    assert.equal(khmer.chapters.length, 4);
    assert.equal(khmer.categories.length, 10);
    assert.equal(Object.keys(app.lessons.khmer).length, 10);
    assert.equal(app.questions.filter(q => q.deck === 'khmer').length, 69);
    assert.equal(app.questions.filter(q => q.id === 'old').length, 0);
    assert.equal(app.questions.filter(q => q.deck === 'hist').length, 1);
    assert.equal(app.cfg.decks.find(d => d.id === 'hist').name, 'Histoire');
  }
  const app = makeApp(paths);
  await loadCourses(app); verify(app);
  assert.deepEqual(app.cfg.decks.find(d => d.id === 'khmer').chapters.map(c => c.id), ['km2-ch01', 'km2-ch02', 'km2-ch03', 'km2-ch04']);
  await loadCourses(app); verify(app);
  const reversed = makeApp(paths.slice().reverse());
  await loadCourses(reversed); verify(reversed);
  const unresolved = makeApp(paths.slice(1));
  await loadCourses(unresolved);
  assert.equal(unresolved.cfg.decks.some(d => d.id === 'khmer'), false);
} finally {
  globalThis.fetch = previousFetch;
  await rm(directory, { recursive: true, force: true });
}
