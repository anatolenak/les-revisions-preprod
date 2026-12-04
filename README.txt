REFACTOR PROGRESSIF — Phase 1 (fondation, sans rien casser)
============================================================

Objectif : structurer le code en petits modules, garder la même mise en forme sur toutes les pages,
et pouvoir tester chaque étape sans risque.

Architecture cible :
css/
  theme.css      (existant, ne pas toucher)
  style.css      (existant, ne pas toucher)
  tokens.css     (NOUVEAU - variables de design)
  components.css (NOUVEAU - composants partagés)
js/
  main.js        (existant, point d'entrée)
  ui.js          (NOUVEAU - helpers DOM partagés)
  ... (les gros fichiers seront découpés dans les phases suivantes)

Phase 1 (ce zip) :
- Ajoute css/tokens.css et css/components.css (design unifié, non destructif).
- Ajoute js/ui.js (helpers réutilisables, non invasif).
- index.html mis à jour : les 2 nouveaux <link> sont ajoutés après style.css.

Phases suivantes (à valider une par une) :
- Phase 2 : extraire la logique Entraînements (menus, chapitres, tableaux) dans js/train/*.js
- Phase 3 : extraire Profil / Badges / Cadeaux dans js/profile/*.js
- Phase 4 : extraire Quêtes / Calendrier dans js/quests/*.js
- Phase 5 : nettoyer les doublons CSS et JS restants, optimiser les re-rendus.

IMPORTANT : ne supprime aucun fichier existant dans cette phase. Tout est additif.
