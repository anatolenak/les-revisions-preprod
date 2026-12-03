// Niveaux : paliers de plus en plus éloignés, pour qu'il faille plusieurs quiz avant de monter.
// Le palier du niveau n est : start * step^(n-1), arrondi à la dizaine, plafonné à cap.
// Réglages : config.json → levels { start (points du niveau 2), step (facteur de croissance), cap (plafond) }.
// Exemple avec start=100, step=1.35 : 100, 135, 182, 246, 332, 448, 605, 817, 1103, 1489, 2010…
// Les points gagnés ne changent pas : c'est la distance entre les niveaux qui augmente.
import { app } from './config.js';

const cfg = () => ({ start: 100, step: 1.35, cap: 2000, ...((app.cfg || {}).levels || {}) });
const round = n => Math.max(10, Math.round(n / 10) * 10);
export function threshold(n) {                       // points nécessaires pour atteindre le niveau n (n >= 2)
  const c = cfg(); if (n <= 1) return 0;
  if (n === 2) return c.start;
  let t = c.start; for (let i = 3; i <= n; i++) t = Math.min(c.cap, t * c.step);
  return round(t);
}
export function levelOf(points) {                    // niveau atteint avec ce total de points
  let n = 1; while (points >= threshold(n + 1)) n++; return n;
}
export function progress(points) {                   // { niveau, points dans le niveau, points pour le suivant, pourcentage }
  const n = levelOf(points), a = threshold(n), b = threshold(n + 1);
  return { level: n, in: points - a, need: b - a, pct: Math.min(100, Math.round((points - a) / (b - a) * 100)) };
}
