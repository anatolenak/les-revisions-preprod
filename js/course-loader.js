// Chargement des cours décrits dans un ou plusieurs fichiers (config.json → "courseFiles").
// Chaque fichier peut contenir : deck, chapters, categories, lessons, questions.
// Plusieurs fichiers d'un même cours sont fusionnés (chapitres, catégories, leçons, questions).
export async function loadCourses(app) {
  app.lessons = app.lessons || {};
  const byDeck = new Map();
  for (const f of (app.cfg.courseFiles || [])) {
    try {
      const c = await (await fetch(f, { cache: 'no-cache' })).json();
      const id = c.deck ? c.deck.id : (c.categories && c.categories[0] && c.categories[0].ch);
      if (!id) continue;
      if (!byDeck.has(id)) byDeck.set(id, { deck: null, chapters: [], categories: [], lessons: {}, questions: [] });
      const acc = byDeck.get(id);
      if (c.deck && !acc.deck) acc.deck = c.deck;
      if (c.chapters) acc.chapters.push(...c.chapters);
      acc.categories.push(...(c.categories || []));
      Object.assign(acc.lessons, c.lessons || {});
      acc.questions.push(...(c.questions || []));
    } catch (e) { console.warn('Cours non chargé : ' + f, e); }
  }
  for (const [, acc] of byDeck) {
    if (!acc.deck) continue;
    const d = { ...acc.deck, categories: acc.categories, chapters: acc.chapters };
    app.cfg.decks = app.cfg.decks.filter(x => x.id !== d.id).concat([d]);
    app.lessons[d.id] = acc.lessons;
    app.questions = app.questions.filter(q => q.deck !== d.id).concat(acc.questions.map(q => ({ ...q, deck: d.id })));
  }
}
