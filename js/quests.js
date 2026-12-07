// Quêtes de la semaine, objectifs de série et calendrier d'entraînement.
// Tout est calculé à partir du profil (p.wk = compteurs de la semaine en cours, p.days = jours d'entraînement, p.goals = objectifs de série encaissés).
// Pour changer les quêtes ou les récompenses : modifier les listes ci-dessous (les points donnent aussi des niveaux : 100 points = 1 niveau).

export const QUESTS = [
  { id: 'quiz', icon: '📚', name: 'Terminer 5 quiz', ev: 'sessions', target: 5, pts: 40 },
  { id: 'bonnes', icon: '✅', name: 'Réussir 50 bonnes réponses', ev: 'correct', target: 50, pts: 50 },
  { id: 'jours', icon: '📅', name: "S'entraîner 4 jours différents", ev: 'days', target: 4, pts: 60 },
  { id: 'parfait', icon: '🏆', name: 'Faire un quiz sans faute', ev: 'perfect', target: 1, pts: 40 },
  { id: 'lecons', icon: '📖', name: 'Lire 3 leçons', ev: 'lessons', target: 3, pts: 40 },
  { id: 'cours', icon: '🧭', name: 'Jouer dans 2 cours différents', ev: 'decks', target: 2, pts: 50 },
  { id: 'coffres', icon: '🎁', name: 'Ouvrir 2 coffres', ev: 'chests', target: 2, pts: 30 },
  { id: 'combo', icon: '🔥', name: 'Atteindre un combo de 8', ev: 'combo', target: 8, pts: 40 }
];
export const WEEKLY_COUNT = 6;     // nombre de quêtes proposées chaque semaine (elles tournent d'une semaine à l'autre)
export const WEEK_BONUS = 100;     // bonus quand toutes les quêtes de la semaine sont encaissées
export const GOALS = [             // objectifs de série (jours d'affilée) : d = jours, pts = récompense
  { d: 3, pts: 20 }, { d: 5, pts: 30 }, { d: 7, pts: 60 }, { d: 10, pts: 80 }, { d: 14, pts: 120 },
  { d: 21, pts: 180 }, { d: 30, pts: 300 }, { d: 45, pts: 400 }, { d: 60, pts: 600 }, { d: 100, pts: 1000 }
];

const pad = n => String(n).padStart(2, '0');
export const fmt = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const parse = s => /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + 'T12:00:00') : new Date(s);   // midi : à l'abri des changements d'heure
export const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return fmt(d); };
export const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
export const mondayOf = s => { const d = parse(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fmt(d); };
const weekIndex = s => Math.floor(daysBetween('2024-01-01', mondayOf(s)) / 7);
export const daysLeftInWeek = s => 7 - ((parse(s).getDay() + 6) % 7);   // aujourd'hui compris

/* ---- compteurs de la semaine ---- */
export function wk(p, date) {
  const m = mondayOf(date);
  if (!p.wk || p.wk.w !== m) p.wk = { w: m, n: {}, days: [], decks: [], claimed: {}, bonus: false };
  return p.wk;
}
export function track(p, date, ev) {                    // ev : { type: 'session', score, total, deck, best } | { type: 'lesson' } | { type: 'chest' }
  const w = wk(p, date), n = w.n;
  if (ev.type === 'session') {
    n.sessions = (n.sessions || 0) + 1; n.correct = (n.correct || 0) + (ev.score || 0);
    if (ev.total && ev.score === ev.total) n.perfect = (n.perfect || 0) + 1;
    n.combo = Math.max(n.combo || 0, ev.best || 0);
    if (!w.days.includes(date)) w.days.push(date);
    if (ev.deck && !w.decks.includes(ev.deck)) w.decks.push(ev.deck);
    p.days = p.days || []; if (!p.days.includes(date)) p.days.push(date);
  } else if (ev.type === 'lesson') n.lessons = (n.lessons || 0) + 1;
  else if (ev.type === 'chest') n.chests = (n.chests || 0) + 1;
}
export function progress(p, date, q) {
  const w = wk(p, date);
  return q.ev === 'days' ? w.days.length : q.ev === 'decks' ? w.decks.length : (w.n[q.ev] || 0);
}
export function weeklyQuests(p, date) {
  const idx = weekIndex(date) % QUESTS.length, w = wk(p, date);
  return QUESTS.slice(idx).concat(QUESTS.slice(0, idx)).slice(0, WEEKLY_COUNT).map(q => {
    const v = Math.min(progress(p, date, q), q.target);
    return { ...q, value: v, done: v >= q.target, claimed: !!w.claimed[q.id] };
  });
}
export function claimQuest(p, date, id) {               // renvoie les points gagnés (0 si impossible)
  const q = weeklyQuests(p, date).find(x => x.id === id), w = wk(p, date);
  if (!q || !q.done || q.claimed) return 0;
  w.claimed[id] = true; p.points += q.pts; p.questsDone = (p.questsDone || 0) + 1; return q.pts;
}
export function claimBonus(p, date) {
  const w = wk(p, date), list = weeklyQuests(p, date);
  if (w.bonus || !list.every(q => q.claimed)) return 0;
  w.bonus = true; p.points += WEEK_BONUS; p.weekPerfect = (p.weekPerfect || 0) + 1; return WEEK_BONUS;
}

/* ---- jours d'entraînement et séries ---- */
export const trainingDays = p => new Set([...(p.days || []), ...(p.history || []).map(h => h.date)]);
export function currentStreak(p, date) {                // 0 si on a sauté plus d'un jour
  if (!p.lastDay) return 0;
  return daysBetween(p.lastDay, date) > 1 ? 0 : (p.streak || 0);
}
export function streakDays(p, date) {                   // ensemble des jours de la série en cours (pour le calendrier)
  const n = currentStreak(p, date), out = new Set();
  for (let i = 0; i < n; i++) out.add(addDays(p.lastDay, -i));
  return out;
}
export function goalsState(p, date) {
  const best = Math.max(p.bestStreak || 0, currentStreak(p, date)), got = p.goals || {};
  return GOALS.map(g => ({ ...g, reached: best >= g.d, claimed: !!got[g.d] }));
}
export function claimGoal(p, date, d) {
  const g = goalsState(p, date).find(x => x.d === d);
  if (!g || !g.reached || g.claimed) return 0;
  p.goals = p.goals || {}; p.goals[d] = true; p.points += g.pts; return g.pts;
}

/* ---- calendrier d'un mois : cases à partir du lundi ---- */
export function monthCells(y, m) {                      // m : 0 à 11
  const first = new Date(y, m, 1, 12), lead = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), cells = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let d = 1; d <= n; d++) cells.push(y + '-' + pad(m + 1) + '-' + pad(d));
  return cells;
}
