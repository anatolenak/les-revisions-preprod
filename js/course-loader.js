// Les fragments sans fiche deck héritent du cours déclaré dans leur dossier.
// La résolution se fait en deux passes : elle ne dépend pas du premier fichier reçu.
export async function loadCourses(app) {
  app.lessons = app.lessons || {};
  const base = new URL('../', import.meta.url);
  const sources = (await Promise.all((app.cfg.courseFiles || []).map(async path => {
    try {
      const response = await fetch(path, { cache: 'no-cache' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const course = await response.json();
      return { path, course, directory: new URL('.', new URL(path, base)).href };
    } catch (error) { console.warn('Cours non chargé : ' + path, error); return null; }
  }))).filter(Boolean);
  const owners = new Map();
  for (const { course, directory } of sources) {
    const id = course.deck?.id || course.deckId;
    if (!id) continue;
    if (!owners.has(directory)) owners.set(directory, id);
    else if (owners.get(directory) !== id) owners.set(directory, null);
  }
  const byDeck = new Map();
  for (const { path, course: c, directory } of sources) {
    const legacy = c.categories?.[0]?.ch;
    const id = c.deck?.id || c.deckId || owners.get(directory) ||
      (app.cfg.decks.some(deck => deck.id === legacy) ? legacy : null);
    if (!id) { console.warn('Cours non rattaché : ' + path); continue; }
    if (!byDeck.has(id)) byDeck.set(id, { deck: null, chapters: [], categories: [], lessons: {}, questions: [] });
    const acc = byDeck.get(id);
    if (c.deck && !acc.deck) acc.deck = c.deck;
    acc.chapters.push(...(c.chapters || []));
    acc.categories.push(...(c.categories || []));
    Object.assign(acc.lessons, c.lessons || {});
    acc.questions.push(...(c.questions || []));
  }
  for (const [id, acc] of byDeck) {
    const descriptor = acc.deck || app.cfg.decks.find(deck => deck.id === id);
    if (!descriptor) { console.warn('Fiche de cours absente : ' + id); continue; }
    const deck = { ...descriptor, categories: acc.categories, chapters: acc.chapters };
    app.cfg.decks = app.cfg.decks.filter(item => item.id !== id).concat([deck]);
    app.lessons[id] = acc.lessons;
    app.questions = app.questions.filter(q => q.deck !== id).concat(acc.questions.map(q => ({ ...q, deck: id })));
  }
}
