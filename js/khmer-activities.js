import { app } from './config.js';
import { ctx } from './ui.js';

// Présentation du parcours khmer uniquement ; les clés de progression restent celles du moteur.
let installed = false;
export function installKhmerActivities() {
  if (installed) return;
  const box = document.getElementById('pathBox');
  if (!box) return;
  installed = true;
  function enhance() {
    if (ctx.deck !== 'khmer') return;
    const deck = app.cfg.decks.find(item => item.id === 'khmer');
    if (!deck) return;
    box.querySelectorAll('button[data-kind][data-cat]').forEach(button => {
      const category = deck.categories.find(item => item.id === button.dataset.cat);
      if (!category) return;
      const row = button.closest('.node-row');
      if (button.dataset.kind === 'review' && category.review === false && row) row.style.display = 'none';
      if (button.dataset.kind === 'chest' && category.chest === false && row) row.style.display = 'none';
      const activity = button.dataset.kind === 'lesson' && category.activities?.[Number(button.dataset.i)];
      if (!activity) return;
      const caption = row?.querySelector('.ncap');
      if (caption) caption.textContent = activity.title;
      button.setAttribute('aria-label', activity.title);
    });
  }
  new MutationObserver(enhance).observe(box, { childList: true });
  enhance();
}
