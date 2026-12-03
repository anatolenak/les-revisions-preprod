// Chargement des cours décrits dans un fichier unique (config.json → "courseFiles").
// Un fichier de cours contient : la matière (subject), le tableau de lettres (table), le décor (decor) et des thèmes ;
// chaque thème a ses catégories (unités du parcours), ses leçons à lire et ses questions.
// Les thèmes deviennent des « decks » du parcours, rangés sous la matière : 6e / CM1 / Pour tous → matière → thème.
export async function loadCourses(app) {
  app.lessons = app.lessons || {};
  for (const f of (app.cfg.courseFiles || [])) {
    try {
      const c = await (await fetch(f, { cache: 'no-cache' })).json();
      const sj = c.subject;
      app.cfg.subjects = (app.cfg.subjects || []).filter(s => s.id !== sj.id).concat([sj]);
      c.themes.forEach(t => {
        app.cfg.decks = app.cfg.decks.filter(d => d.id !== t.id);
        app.cfg.decks.push({
          id: t.id, subject: sj.id, level: sj.level, icon: t.icon, name: sj.name, theme: t.theme, desc: t.desc,
          categories: t.categories, table: t.table || c.table, decor: t.decor || c.decor, typedHint: t.typedHint || c.typedHint || 'Écris ta réponse'
        });
        app.lessons[t.id] = t.lessons || {};
        app.questions = app.questions.filter(q => q.deck !== t.id);
        t.questions.forEach(q => app.questions.push({ ...q, deck: t.id }));
      });
    } catch (e) { console.warn('Cours non chargé : ' + f, e); }
  }
}
