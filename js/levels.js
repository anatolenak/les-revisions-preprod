// Niveaux : paliers de plus en plus éloignés au début, puis coût fixe de 500 CP par niveau.
// Réglages : config.json → levels { start (points du niveau 2), step (facteur de croissance), cap (plafond du palier de croissance) }.
// Schéma (start=100, step=1.35, cap=2000) : 100, 140, 180, 250, 330, 450, 610, 820, 1100, 1500, 2000, puis 2500, 3000, 3500…
// Le niveau 12 coûte donc 500 CP (2000 - 1500), comme tous les suivants.
import { app } from './config.js';

const cfg = () => ({ start: 100, step: 1.35, cap: 2000, ...((app.cfg || {}).levels || {}) });
const round = n => Math.max(10, Math.round(n / 10) * 10);
export function threshold(n) {                       // points nécessaires pour atteindre le niveau n (n >= 2)
  const c = cfg(); if (n <= 1) return 0;
  if (n === 2) return c.start;
  if (n === 11) return round(c.cap) - round(c.cap / 4);   // 1500 : le niveau 12 coûte ensuite exactement 500
  if (n >= 12) return round(c.cap) + (n - 12) * round(c.cap / 4);   // 2000, 2500, 3000… (+500 par niveau)
  let t = c.start;
  for (let i = 3; i <= n; i++) t *= c.step;
  return round(t);
}
export function levelOf(points) {                    // niveau atteint avec ce total de points
  let n = 1; while (n < 1000 && points >= threshold(n + 1)) n++; return n;
}
export function progress(points) {                   // { niveau, points dans le niveau, points pour le suivant, pourcentage }
  const n = levelOf(points), a = threshold(n), b = threshold(n + 1);
  return { level: n, in: points - a, need: b - a, pct: Math.min(100, Math.round((points - a) / (b - a) * 100)) };
}
