// Structure visuelle commune au tableau valide et aux lecons. Aucun ecouteur ajoute.
export function renderKhmerCard(item, button = document.createElement('button')) {
  const extra = String(button.className || '').split(/\s+/).filter(c => c && !['lesson-letter','khmer-letter','blue','red','neutral'].includes(c));
  const color = item.series === 'â' ? 'blue' : item.series === 'ô' ? 'red' : 'neutral';
  button.className = ['khmer-letter',color,...extra].join(' '); button.type = 'button';
  const glyph = document.createElement('span'); glyph.className = 'khmer-glyph'; glyph.textContent = item.g;
  const contents = [glyph];
  if (item.l) { const label = document.createElement('span'); label.className = 'khmer-label'; label.textContent = item.l; contents.push(label); }
  button.replaceChildren(...contents);
  return button;
}
export function lessonCardItem(manifest, glyph, series) {
  const matches = [];
  for (const group of manifest?.groups || []) for (const row of group.rows || []) {
    const actual = row[4] || group.series || null;
    if (row[0] === glyph && actual === series) matches.push({g:glyph,l:row[1] || '',series:actual});
  }
  return matches.length === 1 ? matches[0] : null;
}
export function lessonCardTail(text, label) {
  const clean = text.replace(/\s*·\s*série\s+[âô](?=\s|$|[.,;:])/giu,'').trim();
  return ['',label,'· ' + label,'— ' + label,'- ' + label].includes(clean) ? '' : text;
}
