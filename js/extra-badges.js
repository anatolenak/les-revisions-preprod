// Badges supplémentaires (en plus de data/badges.json). Ils s'ajoutent à la liste de l'écran « Badges » et se gagnent automatiquement.
// Chaque badge : id, icône, nom, description et une règle test(profil). Pour en ajouter un, copier une ligne.
const chests = (p, deck) => Object.keys((((p.path || {})[deck] || {}).c) || {}).length;
const chestsAll = p => Object.keys(p.path || {}).reduce((n, d) => n + chests(p, d), 0);
const lessonsRead = p => Object.keys(p.path || {}).reduce((n, d) => n + Object.keys((((p.path || {})[d] || {}).r) || {}).length, 0);
const decksPlayed = p => new Set((p.history || []).map(h => h.deck)).size;
const trainDays = p => new Set([...(p.days || []), ...(p.history || []).map(h => h.date)]).size;
const level = p => 1 + Math.floor((p.points || 0) / 100);

export const EXTRA = [
  { id: 'x_streak7', icon: '🔥', name: 'Semaine de feu', desc: "7 jours d'affilée", test: p => (p.bestStreak || 0) >= 7 },
  { id: 'x_streak14', icon: '💎', name: 'Quinzaine de feu', desc: "14 jours d'affilée", test: p => (p.bestStreak || 0) >= 14 },
  { id: 'x_streak30', icon: '🌋', name: 'Mois légendaire', desc: "30 jours d'affilée", test: p => (p.bestStreak || 0) >= 30 },
  { id: 'x_days20', icon: '🗓️', name: 'Assidu', desc: "S'entraîner 20 jours", test: p => trainDays(p) >= 20 },
  { id: 'x_days50', icon: '📅', name: 'Habitué', desc: "S'entraîner 50 jours", test: p => trainDays(p) >= 50 },
  { id: 'x_correct500', icon: '💯', name: 'Cinq cents', desc: '500 bonnes réponses', test: p => (p.totalCorrect || 0) >= 500 },
  { id: 'x_correct2000', icon: '🧠', name: 'Érudit', desc: '2 000 bonnes réponses', test: p => (p.totalCorrect || 0) >= 2000 },
  { id: 'x_perfect10', icon: '🎯', name: 'Perfectionniste', desc: '10 quiz sans faute', test: p => (p.perfect || 0) >= 10 },
  { id: 'x_combo15', icon: '⚡', name: 'Éclair', desc: 'Un combo de 15', test: p => (p.bestCombo || 0) >= 15 },
  { id: 'x_decks3', icon: '🧭', name: 'Explorateur', desc: 'Jouer dans 3 cours différents', test: p => decksPlayed(p) >= 3 },
  { id: 'x_lessons10', icon: '📚', name: 'Rat de bibliothèque', desc: 'Lire 10 leçons', test: p => lessonsRead(p) >= 10 },
  { id: 'x_chests5', icon: '🪙', name: 'Chasseur de trésors', desc: 'Ouvrir 5 coffres', test: p => chestsAll(p) >= 5 },
  { id: 'x_khmer5', icon: '🇰🇭', name: 'Khmer en herbe', desc: '5 unités de khmer terminées', test: p => chests(p, 'khmer') >= 5 },
  { id: 'x_khmer20', icon: '🏯', name: 'Khmer confirmé', desc: '20 unités de khmer terminées', test: p => chests(p, 'khmer') >= 20 },
  { id: 'x_hist4', icon: '🏺', name: 'Égyptologue', desc: "4 unités d'histoire terminées", test: p => chests(p, 'hist') >= 4 },
  { id: 'x_grand3', icon: '📏', name: 'Grandeurs en herbe', desc: 'Terminer 3 unités de Grandeurs', test: p => chests(p, 'grandeurs') >= 3 },
  { id: 'x_grand5', icon: '⚖️', name: 'As des mesures', desc: 'Terminer 5 unités de Grandeurs', test: p => chests(p, 'grandeurs') >= 5 },
  { id: 'x_grand7', icon: '🏆', name: 'Maître des mesures', desc: 'Terminer les 7 unités de Grandeurs', test: p => chests(p, 'grandeurs') >= 7 },
  { id: 'x_quest1', icon: '⚔️', name: 'Premier défi', desc: 'Réussir une quête', test: p => (p.questsDone || 0) >= 1 },
  { id: 'x_quest10', icon: '🗡️', name: 'Chasseur de quêtes', desc: 'Réussir 10 quêtes', test: p => (p.questsDone || 0) >= 10 },
  { id: 'x_week', icon: '👑', name: 'Semaine parfaite', desc: 'Toutes les quêtes de la semaine', test: p => (p.weekPerfect || 0) >= 1 },
  { id: 'x_night', icon: '🌙', name: 'Noctambule', desc: 'Essayer le mode nuit', test: p => !!p.nightUsed },
  { id: 'x_badges10', icon: '🏅', name: 'Collectionneur', desc: 'Gagner 10 badges', test: p => (p.badges || []).length >= 10 },
  { id: 'x_level10', icon: '⭐', name: 'Niveau 10', desc: 'Atteindre le niveau 10', test: p => level(p) >= 10 },
  { id: 'x_level25', icon: '🌟', name: 'Niveau 25', desc: 'Atteindre le niveau 25', test: p => level(p) >= 25 }
];
export function checkExtra(p) {
  const gained = [];
  EXTRA.forEach(b => { if (!(p.badges || []).includes(b.id) && b.test(p)) { p.badges.push(b.id); gained.push(b); } });
  return gained;
}
