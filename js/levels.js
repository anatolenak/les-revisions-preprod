// Niveaux : paliers de plus en plus éloignés, pour qu'il faille plusieurs quiz avant de monter.
// Le palier du niveau n est : start * step^(n-1), arrondi à la dizaine, jusqu'au plafond cap ; au-delà, chaque niveau coûte cap/4 points de plus.
// Réglages : config.json → levels { start (points du niveau 2), step (facteur de croissance), cap (plafond du palier de croissance) }.
// Exemple avec start=100, step=1.35, cap=2000 : 100, 140, 180, 250, 330, 450, 610, 820, 1100, 1490, 2000 (niveau 12), puis 2500, 3000, 3500…
// Les points gagnés ne changent pas : c'est la distance entre les niveaux qui augmente. Les paliers croissent toujours (aucune boucle infinie possible).
import { app } from './config.js';

const cfg = () => ({ start: 100, step: 1.35, cap: 2000, ...((app.cfg || {}).levels || {}) });
const round = n => Math.max(10, Math.round(n / 10) * 10);
export function threshold(n) {                       // points nécessaires pour atteindre le niveau n (n >= 2)
  const c = cfg(); if (n <= 1) return 0;
  if (n === 2) return c.start;
  let t = c.start;
  for (let i = 3; i <= n; i++) {
    const next = t * c.step;
    if (next >= c.cap) return round(c.cap) + (n - i) * round(c.cap / 4);   // plafond atteint : palier suivant = +cap/4, toujours croissant
    t = next;
  }
  return round(t);
}
export function levelOf(points) {                    // niveau atteint avec ce total de points
  let n = 1; while (n < 1000 && points >= threshold(n + 1)) n++; return n;
}
export function progress(points) {                   // { niveau, points dans le niveau, points pour le suivant, pourcentage }
  const n = levelOf(points), a = threshold(n), b = threshold(n + 1);
  return { level: n, in: points - a, need: b - a, pct: Math.min(100, Math.round((points - a) / (b - a) * 100)) };
}
