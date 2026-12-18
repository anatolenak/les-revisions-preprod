// Reference unique de presentation des signes. Ne contient aucune reponse de quiz.
export const KHMER_UI = Object.freeze({
  font: 'var(--font)',
  sizes: Object.freeze({ prompt: 48, lesson: 48, choice: 44, text: 32, hero: 72, input: 38, marker: 13,
    'lesson-card-width': 64, 'lesson-card-height': 100, 'lesson-card-glyph': 30,
    'lesson-card-label': 14, 'lesson-card-gap': 8 }),
  lineHeight: 1.8,
  gap: 16,
  contexts: Object.freeze({ lesson: true, guided: true, assessment: false, correction: true }),
  series: Object.freeze({
    'â': Object.freeze({ label: 'Série â, légère', color: '#245a88', background: '#edf4fb', darkColor: '#badbfa', darkBackground: '#20384d' }),
    'ô': Object.freeze({ label: 'Série ô, lourde', color: '#8a354e', background: '#faedf1', darkColor: '#f4c0d0', darkBackground: '#452d38' })
  }),
  labels: Object.freeze({ combination: 'Écris la combinaison.', operands: 'Éléments à combiner' })
});
