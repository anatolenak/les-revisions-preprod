# Reference visuelle — preproduction

## Direction
Interface sobre commune a toutes les matieres : surfaces claires, accent petrole,
bordures fines, boutons plats, titres hierarchises et espacements reguliers.
Les couleurs de reussite et d'erreur sont reservees aux etats pedagogiques.
Les profils, personnages, progres, sons, questions et scores restent fonctionnels.

## Ou modifier quoi
- css/tokens.css : seule definition des valeurs communes (couleurs, polices,
  rayons, espacements, dimensions). Les anciens noms de variables sont des alias.
- css/components.css : apparence commune des cartes, boutons, champs, navigation,
  parcours, retours de correction et exercices. Charge par le lien existant.
- css/khmer.css : police limitee aux caracteres khmers et au cercle pointille.
  Les caracteres latins continuent d'utiliser la police systeme.
- css/theme.css : chargement et regles historiques du tableau valide, preserves.

## Etat de migration
Ce premier lot harmonise l'apparence. Il ne termine pas l'extraction des styles :
style.css et app.css conservent leur structure historique, et certains modules JS
injectent encore du CSS. Les regles de transition plus specifiques du referentiel
prennent le dessus. Ne pas ajouter de nouvelles valeurs dans ces anciens blocs.
La suppression de ces doublons fera l'objet d'un lot distinct avec recette visuelle.
Le code de tracage canvas conserve lui aussi sa police dans ui-quiz.js : sa
centralisation reste a faire, sans changer le dessin ou l'evaluation.

## Garde-fous
Uniquement anatolenak/les-revisions-preprod, branche main. Aucune production.
Ne pas modifier les lettres, les donnees des exercices, les MP3 ou les scores.
Ne pas modifier les dimensions, les couleurs des lettres ou la grille du tableau.
Le mode nuit utilise les variables au lieu de l'ancien voile d'inversion.

## Recette requise avant validation visuelle
Sur telephone et ordinateur, en clair et en sombre : profils, choix du cours,
parcours, lecons, entrainements, quiz QCM/saisie/audio/associations/reperage,
resultats, badges, recompenses et tableau. Verifier aussi paysage, clavier ouvert,
zoom, focus clavier, chargement de police et fonctionnement hors ligne.
Verifier les lettres et voyelles khmeres sur les appareils concernes : un test CSS
statique ne garantit pas la disparition des cercles parasites dans un navigateur.
