// Chargement des cours décrits dans un fichier unique (config.json → "courseFiles").
// Un fichier de cours contient : le cours (deck), ses chapitres (chapters), ses unités (categories, chacune rattachée à un chapitre par "ch"),
// ses leçons à lire (lessons) et ses questions (questions). Le cours s'ajoute à la liste des cours comme n'importe quel autre.
export async function loadCourses(app) {
  app.lessons = app.lessons || {};
  for (const f of (app.cfg.courseFiles || [])) {
    try {
      const c = await (await fetch(f, { cache: 'no-cache' })).json();
      const d = { ...c.deck, categories: c.categories, chapters: c.chapters || [] };
      app.cfg.decks = app.cfg.decks.filter(x => x.id !== d.id).concat([d]);
      app.lessons[d.id] = c.lessons || {};
      app.questions = app.questions.filter(q => q.deck !== d.id).concat(c.questions.map(q => ({ ...q, deck: d.id })));
    } catch (e) { console.warn('Cours non chargé : ' + f, e); }
  }
}
