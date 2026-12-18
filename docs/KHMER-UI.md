# Presentation khmere

- `js/khmer-letter-card.js` : composant visuel partage par le tableau et les lecons.
  Signe et transcription sont dans la carte ; les ecouteurs audio restent geres
  par leur ecran. Les styles des cartes du tableau et sa grille sont conserves.
- `js/khmer-ui-config.js` : tailles et aides des quiz ; `sizes.lesson` est un
  ancien parametre inutilise, les lecons suivent maintenant les cartes du tableau.
- `js/khmer-ui.js` : integration des cartes dans les lecons, grille compacte sans
  puces pour les listes de cartes, legende bleu/rouge unique. Les explications
  pedagogiques ne sont pas supprimees. Les quiz conservent leur presentation.
- `css/theme.css` : meme police pour les glyphes des cartes du tableau et des lecons.

La classification vient de `data/khmer/audio-table.json`. La serie dune voyelle
est donnee par le contexte. Les cas ambigus restent neutres.
Aucun changement des questions, reponses, scores ou MP3. Production exclue.
Les tests Node utilisent un DOM simule ; le rendu reel sur telephone reste a verifier.
