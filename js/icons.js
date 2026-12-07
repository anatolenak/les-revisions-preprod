// Icônes sobres (tracé fin, bouts arrondis) utilisées partout dans l'interface + adoucissement des emojis restants.
// ic('nom', taille) renvoie un <svg> qui prend la couleur du texte (currentColor).
const P = {
  home: '<path d="M3.5 11.2 12 4l8.5 7.2"/><path d="M5.8 9.8V19a1.2 1.2 0 0 0 1.2 1.2h3.3v-5h3.4v5H17a1.2 1.2 0 0 0 1.2-1.2V9.8"/>',
  book: '<path d="M12 6.8C10.4 5.3 8 4.7 4 4.7v12.8c4 0 6.4.6 8 2.1 1.6-1.5 4-2.1 8-2.1V4.7c-4 0-6.4.6-8 2.1z"/><path d="M12 6.8v12.8"/>',
  quests: '<rect x="5" y="3.6" width="14" height="17" rx="3.2"/><path d="M9.2 3.6h5.6"/><path d="m9 13 2.2 2.2L15.2 11"/>',
  badges: '<circle cx="12" cy="9.2" r="5.4"/><path d="M8.6 13.6 7 20.4l5-2.4 5 2.4-1.6-6.8"/><path d="m10.2 9.2 1.3 1.3 2.4-2.6"/>',
  gift: '<rect x="3.6" y="8.4" width="16.8" height="4" rx="1.6"/><path d="M5.2 12.4V19a1.6 1.6 0 0 0 1.6 1.6h10.4a1.6 1.6 0 0 0 1.6-1.6v-6.6"/><path d="M12 8.4v12.2"/><path d="M12 8.4C10.4 8.4 8 8 8 6a2 2 0 0 1 3.6-1.2L12 5.4l.4-.6A2 2 0 0 1 16 6c0 2-2.4 2.4-4 2.4z"/>',
  flame: '<path d="M12 3.2c.9 3.4 5 5.2 5 9.7a5 5 0 0 1-10 0c0-2 .9-3.2 1.9-4.2.2 1.4.9 2.2 1.9 2.4C10.5 8.8 11 5.8 12 3.2z"/>',
  star: '<path d="m12 3.6 2.5 5.2 5.7.8-4.1 4 1 5.7L12 16.6l-5.1 2.7 1-5.7-4.1-4 5.7-.8z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.6"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  repeat: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.5 4.5v4.2h-4.2"/>',
  play: '<path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z"/>',
  trophy: '<path d="M8 4.5h8v5a4 4 0 0 1-8 0z"/><path d="M8 6.5H5.2a1 1 0 0 0-1 1.1C4.5 10 6 11.2 8 11.4M16 6.5h2.8a1 1 0 0 1 1 1.1c-.3 2.4-1.8 3.6-3.8 3.8"/><path d="M12 13.5V17M8.5 20h7M9.5 17h5"/>',
  crown: '<path d="M4 17.5 3.2 8.2l4.6 3.6L12 5.5l4.2 6.3 4.6-3.6-.8 9.3z"/><path d="M5 20.5h14"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20c.6-3.7 3.4-5.6 7.2-5.6s6.6 1.9 7.2 5.6"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.8h-15z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  sparkle: '<path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z"/><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".8"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M8 3.8v3.4M16 3.8v3.4M4 10.5h16"/>',
  eraser: '<path d="m8.5 19.5-4-4a1.6 1.6 0 0 1 0-2.2l8.3-8.3a1.6 1.6 0 0 1 2.2 0l4 4a1.6 1.6 0 0 1 0 2.2l-6.3 6.3z"/><path d="M12 19.5h8M9 8.5l6.5 6.5"/>',
  eye: '<path d="M2.8 12S6 5.8 12 5.8 21.2 12 21.2 12 18 18.2 12 18.2 2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.8 12.2a1.5 1.5 0 0 0 1.5 1.3h6.4a1.5 1.5 0 0 0 1.5-1.3L17.5 7"/>',
  next: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.2M12 7.9v.2"/>',
  level: '<path d="M12 4.5 5.5 11h4v8.5h5V11h4z"/>'
};
export const ic = (name, size) => `<svg class="ico" viewBox="0 0 24 24" width="${size || 20}" height="${size || 20}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.info}</svg>`;

/* ---------- emojis restants : tons de gris, discrets (les drapeaux gardent leurs couleurs) ---------- */
const EMO = /\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu;
const SKIP = 'script,style,textarea,input,svg,.semo,.avemoji,.stars,[data-keep]';
function wrap(node) {
  const t = node.nodeValue; if (!t || !EMO.test(t)) { EMO.lastIndex = 0; return; }
  EMO.lastIndex = 0;
  const par = node.parentElement; if (!par || par.closest(SKIP)) return;
  const frag = document.createDocumentFragment(); let last = 0, m;
  while ((m = EMO.exec(t))) {
    if (m.index > last) frag.appendChild(document.createTextNode(t.slice(last, m.index)));
    const s = document.createElement('span'); s.className = 'semo'; s.textContent = m[0]; frag.appendChild(s); last = m.index + m[0].length;
  }
  EMO.lastIndex = 0;
  if (last < t.length) frag.appendChild(document.createTextNode(t.slice(last)));
  node.replaceWith(frag);
}
function scan(root) {
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
  while (w.nextNode()) list.push(w.currentNode);
  list.forEach(wrap);
}
export function initSober() {
  const st = document.createElement('style');
  st.textContent = '.semo{display:inline-block;filter:grayscale(1) contrast(.92);opacity:.78}html.dark .semo{filter:grayscale(1) brightness(1.3);opacity:.85}.ico{display:inline-block;vertical-align:-.2em;flex:none}';
  document.head.appendChild(st);
  scan(document.body);
  let busy = false;
  new MutationObserver(muts => {
    if (busy) return; busy = true;
    try { muts.forEach(m => { m.addedNodes.forEach(n => { if (n.nodeType === 3) wrap(n); else if (n.nodeType === 1) scan(n); }); if (m.type === 'characterData') wrap(m.target); }); }
    finally { busy = false; }
  }).observe(document.body, { childList: true, subtree: true, characterData: true });
}
