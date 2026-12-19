import { KHMER_UI as C } from './khmer-ui-config.js';
import { renderKhmerCard, lessonCardItem, lessonCardTail } from './khmer-letter-card.js';

export function glyphSeries(manifest, text, explicit) {
  if (/[\u17c9\u17ca\u17d2]/u.test(text)) return null;
  const bases = String(text).match(/[\u1780-\u17a2]/gu) || [];
  if (bases.length === 1) {
    const matches = (manifest?.groups || []).flatMap(g => (g.rows || []).filter(r => r[0] === bases[0] && C.series[r[4]]).map(r => r[4]));
    return new Set(matches).size === 1 ? matches[0] : null;
  }
  return bases.length === 0 && C.series[explicit] ? explicit : null;
}
export function visibleOperands(q) {
  if (q.audioOnly) return [];
  const visible = q.q.match(/[\u1780-\u17ff\u19e0-\u19ff◌]+/gu) || [];
  if (q.tokens.length === 2 && q.tokens.every(t => visible.includes(t))) return q.tokens.slice();
  return visible.length === 1 ? visible : [];
}
export function presentationCss() {
  const sizes = Object.entries(C.sizes).map(([k,v]) => '--khmer-ui-' + k + ':' + v + 'px;').join('');
  let css = ':root{' + sizes + '--khmer-ui-gap:' + C.gap + 'px;}';
  for (const [series,s] of Object.entries(C.series)) css += ':root{--khmer-ui-' + series + '-color:' + s.color + ';--khmer-ui-' + series + '-bg:' + s.background + ';}html.dark{--khmer-ui-' + series + '-color:' + s.darkColor + ';--khmer-ui-' + series + '-bg:' + s.darkBackground + ';}';
  css += '#v-quiz .khmer-ui-glyph{font-family:' + C.font + ';font-weight:400;line-height:' + C.lineHeight + ';letter-spacing:normal;word-spacing:normal;white-space:nowrap;display:inline-block;}';
  for (const role of ['prompt','choice','text']) css += '#v-quiz .khmer-ui-glyph[data-khmer-role="' + role + '"]{font-size:var(--khmer-ui-' + role + ');}';
  css += '#v-quiz #glyph{font-size:var(--khmer-ui-hero);}#v-quiz .locate-text{font-size:var(--khmer-ui-text);}#v-quiz .khmer-writing input{font-size:var(--khmer-ui-input);line-height:' + C.lineHeight + ';min-height:64px;}';
  css += '#v-quiz .khmer-ui-operands{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:var(--khmer-ui-gap);margin:16px 0 24px;}#v-quiz .khmer-ui-plus{font-size:24px;color:var(--muted);}';
  css += '#v-lesson .khmer-ui-legend{font-size:13px;color:var(--muted);margin:8px 0 16px;}';
  css += '#v-lesson #lsBody.khmer-card-grid{list-style:none;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;}#v-lesson #lsBody.khmer-card-grid>li{list-style:none;margin:0;min-width:0;}#v-lesson .khmer-card-grid .lesson-audio-status:empty{display:none;}@media(max-width:380px){#v-lesson #lsBody.khmer-card-grid{gap:5px;}}';
  return css;
}
let manifest = null, observer;
export function mountKhmerOperands(root, q) {
  const parts = visibleOperands(q);
  if (!parts.length) return { dispose() {} };
  const box = document.createElement('div'); box.className = 'khmer-ui-operands';
  box.dataset.khmerContext = 'guided'; box.setAttribute('role','group'); box.setAttribute('aria-label',C.labels.operands);
  parts.forEach((text,i) => {
    if (i) { const plus = document.createElement('span'); plus.className = 'khmer-ui-plus'; plus.textContent = '+'; box.appendChild(plus); }
    const sign = document.createElement('div'); sign.className = 'khmer-ui-operand';
    sign.dataset.khmerSource = text; box.appendChild(sign);
  });
  root.appendChild(box);
  const heading = document.getElementById('question'), previous = heading?.textContent;
  if (heading) heading.textContent = C.labels.combination;
  decorateOperands(box);
  return { dispose() { if (heading?.textContent === C.labels.combination) heading.textContent = previous; box.remove(); } };
}
export function decorateOperands(box, table = manifest) {
  const signs = [...box.querySelectorAll('.khmer-ui-operand')];
  const known = [...new Set(signs.map(s => glyphSeries(table,s.dataset.khmerSource)).filter(Boolean))];
  const contextSeries = known.length === 1 ? known[0] : null;
  signs.forEach(sign => {
    const text = sign.dataset.khmerSource;
    const series = C.contexts.guided ? glyphSeries(table,text,contextSeries) : null;
    const item = lessonCardItem(table,text,series) || {g:text,l:'',series};
    if (!item.l) item.l = ' ';
    const signature = JSON.stringify([item.g,item.l,item.series]);
    if (sign.dataset.khmerCardSignature === signature) return;
    renderKhmerCard(item,sign); sign.querySelector('.khmer-glyph').lang = 'km';
    sign.dataset.khmerCardSignature = signature;
    sign.setAttribute('data-khmer-shared-card','true');
  });
}
export function isKhmerLetterAnswer(text) {
  const glyph = String(text).trim().replace(/◌/gu,'');
  return /^[\u1780-\u17b3]$/u.test(glyph) || /^[\u17b6-\u17c8]+$/u.test(glyph);
}
export function decorateQuiz(quiz = document.getElementById('v-quiz')) {
  if (!quiz) return;
  quiz.querySelectorAll('.matching-button,.choice,.word-tile').forEach(button => {
    const face = button.querySelector('.khmer-glyph');
    const text = (button.dataset.khmerAnswerCard && face ? face.textContent : button.textContent).trim();
    if (isKhmerLetterAnswer(text)) {
      if (button.dataset.khmerAnswerCard === text && face) return;
      renderKhmerCard({g:text,l:' ',series:null},button);
      button.classList.add('khmer-answer-card');
      button.querySelector('.khmer-glyph').lang = 'km';
      button.dataset.khmerAnswerCard = text;
      return;
    }
    if (button.children.length || !/[\u1780-\u17ff]/u.test(text)) return;
    const sign = document.createElement('span'); sign.className = 'khmer-ui-glyph'; sign.lang = 'km';
    sign.dataset.khmerRole = (text.match(/[\u1780-\u17a2]/gu) || []).length > 1 ? 'text' : 'choice';
    sign.textContent = text; button.textContent = ''; button.appendChild(sign);
  });
  quiz.querySelectorAll('.khmer-ui-operands').forEach(box => decorateOperands(box));
}
function decorateLesson() {
  const view = document.getElementById('v-lesson'), body = document.getElementById('lsBody');
  if (!view || !body) return;
  const buttons = [...view.querySelectorAll('.lesson-letter,[data-khmer-shared-card]')];
  buttons.forEach(button => {
    const face = button.querySelector('.lesson-letter-glyph,.khmer-glyph'); if (!face) return;
    const explicit = button.getAttribute('aria-label')?.match(/série\s+([âô])/iu)?.[1];
    const series = glyphSeries(manifest,face.textContent,explicit);
    const item = lessonCardItem(manifest,face.textContent,series); if (!item) return;
    if (!button.hasAttribute('data-khmer-shared-card')) {
      renderKhmerCard(item,button); button.querySelector('.khmer-glyph').lang = 'km';
      button.setAttribute('data-khmer-shared-card','true');
      delete button.dataset.khmerSeries;
    }
    if (series) button.setAttribute('aria-label','Écouter ' + item.g + ', ' + C.series[series].label);
    const li = button.closest('li');
    if (li) for (const text of li.childNodes) if (text.nodeType === 3) {
      const clean = lessonCardTail(text.textContent,item.l);
      if (clean !== text.textContent) text.textContent = clean;
    }
  });
  const rows = [...body.children];
  const cardsOnly = rows.length > 0 && rows.every(li => li.querySelector('[data-khmer-shared-card]') &&
    [...li.childNodes].every(n => n.nodeType !== 3 || !n.textContent.trim()));
  body.classList.toggle('khmer-card-grid',cardsOnly);
  let legend = view.querySelector('.khmer-ui-legend');
  if (!legend && buttons.some(b => b.hasAttribute('data-khmer-shared-card'))) {
    legend = document.createElement('p'); legend.className = 'khmer-ui-legend';
    legend.textContent = 'Bleu : série â, légère · Rouge : série ô, lourde';
    body.parentNode.insertBefore(legend,body);
  }
  if (legend) legend.hidden = !buttons.some(b => b.hasAttribute('data-khmer-shared-card'));
}
export function installKhmerPresentation() {
  if (observer) return;
  const style = document.createElement('style'); style.id = 'khmerUiConfigCss'; style.textContent = presentationCss(); document.head.appendChild(style);
  const update = () => { decorateQuiz(); decorateLesson(); };
  observer = new MutationObserver(update);
  for (const id of ['v-quiz','v-lesson']) { const view = document.getElementById(id); if (view) observer.observe(view,{childList:true,subtree:true}); }
  update();
  fetch(new URL('../data/khmer/audio-table.json',import.meta.url)).then(r => { if (!r.ok) throw new Error('Classement absent'); return r.json(); })
    .then(data => { manifest = data; update(); }).catch(error => console.warn('Couleurs des séries indisponibles : affichage neutre.',error));
}
if (typeof window !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',installKhmerPresentation,{once:true});
  else queueMicrotask(installKhmerPresentation);
}
