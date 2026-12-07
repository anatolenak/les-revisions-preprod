// Quêtes du mois : objectifs plus longs que les quêtes de la semaine (js/quests.js), avec un bonus quand toutes sont encaissées.
// Les compteurs sont dans le profil (p.mo) et repartent à zéro chaque mois. Pour changer les objectifs, modifier la liste MONTHLY.
export const MONTH_BONUS = 300;
export const MONTHLY = [
  { id: 'm_days', icon: '🗓️', name: "S'entraîner 12 jours", k: 'days', target: 12, pts: 150 },
  { id: 'm_quiz', icon: '🎯', name: 'Terminer 40 quiz', k: 'quiz', target: 40, pts: 150 },
  { id: 'm_correct', icon: '✅', name: 'Réussir 500 questions', k: 'correct', target: 500, pts: 150 },
  { id: 'm_perfect', icon: '🏆', name: 'Faire 8 quiz sans faute', k: 'perfect', target: 8, pts: 120 },
  { id: 'm_lessons', icon: '📖', name: 'Lire 10 leçons', k: 'lesson', target: 10, pts: 100 },
  { id: 'm_chests', icon: '🎁', name: 'Ouvrir 5 coffres', k: 'chest', target: 5, pts: 100 }
];
const rec = (p, t) => {                                   // enregistrement du mois en cours (créé ou remis à zéro au changement de mois)
  const m = t.slice(0, 7);
  if (!p.mo || p.mo.m !== m) p.mo = { m, v: {}, d: [], claimed: {}, bonus: false };
  return p.mo;
};
export function track(p, t, ev) {                          // ev : { type: 'session' | 'lesson' | 'chest', score, total }
  const r = rec(p, t), v = r.v;
  if (!r.d.includes(t)) r.d.push(t);
  if (ev.type === 'session') { v.quiz = (v.quiz || 0) + 1; v.correct = (v.correct || 0) + (ev.score || 0); if (ev.total && ev.score === ev.total) v.perfect = (v.perfect || 0) + 1; }
  else if (ev.type === 'lesson') v.lesson = (v.lesson || 0) + 1;
  else if (ev.type === 'chest') v.chest = (v.chest || 0) + 1;
}
export function monthlyQuests(p, t) {
  const r = rec(p, t);
  return MONTHLY.map(q => {
    const raw = q.k === 'days' ? r.d.length : (r.v[q.k] || 0);
    return { id: q.id, icon: q.icon, name: q.name, target: q.target, pts: q.pts, value: Math.min(raw, q.target), done: raw >= q.target, claimed: !!r.claimed[q.id] };
  });
}
export const monthBonusDone = (p, t) => !!rec(p, t).bonus;
export function daysLeftInMonth(t) { const [y, m, d] = t.split('-').map(Number); return new Date(y, m, 0).getDate() - d + 1; }
export function claimMonthly(p, t, id) {                   // renvoie les points gagnés (0 si impossible)
  const q = monthlyQuests(p, t).find(x => x.id === id); if (!q || !q.done || q.claimed) return 0;
  rec(p, t).claimed[id] = 1; p.points += q.pts; p.questsDone = (p.questsDone || 0) + 1;
  return q.pts;
}
export function claimMonthBonus(p, t) {
  const r = rec(p, t);
  if (r.bonus || !monthlyQuests(p, t).every(q => q.claimed)) return 0;
  r.bonus = true; p.points += MONTH_BONUS; p.monthPerfect = (p.monthPerfect || 0) + 1;
  return MONTH_BONUS;
}
