# Les révisions d'Anatole

Application de révision familiale, en français : parcours par unités, leçons à lire, quiz, quêtes, badges, récompenses et plusieurs profils.
Elle est écrite en HTML, CSS et JavaScript (modules ES), sans serveur ni base de données : tout est stocké dans le navigateur de chaque appareil.

**Version actuelle : v0.1.13**

## Contenu

| Public | Cours | Détail |
|---|---|---|
| 6e | Histoire | Ur, l'Égypte, les pyramides, les premières écritures, chronologie |
| 6e | Anglais | La chambre de Julie, les loisirs, le présent simple, les routines, Thanksgiving |
| CM1 | Mathématiques | Nombres, calcul, fractions, décimaux, grandeurs, géométrie, problèmes |
| Pour tous | Khmer | Lire le khmer pas à pas : 16 unités, tableau des lettres coloré selon les progrès |

## Fonctionnement

- **Choix du cours** : arborescence en 3 niveaux (6e, CM1, Pour tous → matières → thèmes).
- **Parcours** : chaque catégorie est une unité (leçon à lire, quiz, révision, coffre). Chaque cours a ses propres décors discrets : Cambodge (khmer), Égypte et Mésopotamie (histoire), instruments et formes (maths), Royaume-Uni et États-Unis (anglais).
- **S'entraîner** : quiz mélangés ou par catégorie. Pour le khmer, le bouton « Tableau des lettres » affiche les consonnes, les voyelles (une table pour la série A, une pour la série O) et les chiffres, colorés selon ce que l'enfant sait.
- **Quêtes** : série de jours d'affilée avec objectifs récompensés, calendrier des jours d'entraînement, 6 quêtes par semaine (elles changent chaque lundi) et un bonus quand elles sont toutes réussies. Les récompenses sont des points, donc des niveaux.
- **Badges** : ceux de `data/badges.json` plus 21 badges supplémentaires définis dans `js/extra-badges.js`.
- **Mode nuit** : bouton dans le profil (réglage conservé sur l'appareil).
- **Quiz, leçons et résultats** : l'écran tient sur une seule page ; les textes ne rétrécissent jamais.
- **Personnages** : 18 personnages à débloquer en gagnant des niveaux (1 niveau = 100 points), du niveau 1 au niveau 58.
- **Hors ligne** : le service worker garde une copie de l'appli.
- **Sauvegarde** : export et import des profils depuis l'écran « Qui joue ? ».

## Organisation des fichiers

```text
index.html
sw.js
manifest.webmanifest
css/
js/            ui.js, quests.js, extra-badges.js, decors.js, khmer-decor.js, avatars.js, splash.js, ...
data/
  config.json        cours, public, catégories, décors, version
  avatars.json       personnages et niveaux de déblocage
  ids.lock.json      identifiants de questions déjà publiés
  decks/             questions
  lessons/           leçons à lire
  tables/            tableaux de lettres (khmer)
assets/
  hero.jpg           image de l'écran de démarrage
  prof-sheet.png     expressions du professeur
  avatars/           planches de personnages
```

## Réglages utiles

- **Quêtes et objectifs de série** : listes `QUESTS` et `GOALS` en haut de `js/quests.js`.
- **Niveaux de déblocage des personnages** : champ `lvl` de chaque personnage dans `data/avatars.json`.
- **Décor d'un cours** : champ `decor` du cours dans `data/config.json` (`khmer`, `egypte`, `maths`, `anglais`).

## Mise en ligne

L'application est publiée avec GitHub Pages :

- `les-revisions` : version de production.
- `les-revisions-test` : version de test.

À chaque mise à jour, on remplace uniquement les fichiers concernés. L'adresse publique ne change pas, ce qui préserve les profils enregistrés sur chaque appareil.

Règles à respecter :

- Ne jamais supprimer un identifiant dans `data/ids.lock.json` : la progression des enfants en dépend. Un identifiant retiré d'un cours passe dans la liste `retired`.
- Le paramètre `unlockAll` de `data/config.json` doit rester à `false` pour appliquer les niveaux de déblocage.

## Historique des versions

Les anciennes versions 1.x ont été renumérotées en 0.1.x. Les dates ne sont indiquées que lorsqu'elles sont connues.

### v0.1.13 · 2 décembre 2026
- **Onglet Quêtes** dans le menu du bas : série de jours d'affilée, objectifs de série (3 à 100 jours) à encaisser, calendrier mensuel des jours d'entraînement, 6 quêtes hebdomadaires qui tournent chaque lundi, bonus de la semaine.
- **Mode nuit** dans le profil.
- **21 nouveaux badges** (séries, assiduité, bonnes réponses, cours, quêtes, niveaux, mode nuit…).
- **Personnages plus difficiles à débloquer** : 3 personnages au niveau 1, puis du niveau 4 au niveau 58 (avant : du niveau 3 au niveau 31).
- **Tableau des consonnes** : case vide après « vo » ; les deux dernières lignes comptent 4 lettres.
- **Décors par cours** : Égypte et Mésopotamie (12 motifs), mathématiques (11), anglais (9), en plus du Cambodge.
- Fichiers : `index.html`, `sw.js`, `js/ui.js`, `js/quests.js` (nouveau), `js/extra-badges.js` (nouveau), `js/decors.js` (nouveau), `data/config.json`, `data/tables/khmer.json`, `data/avatars.json`, `README.md`.

### v0.1.12 · 2 décembre 2026
- Quiz sur une page sans réduire les textes, professeur plus petit et identique partout, tableau des consonnes en un seul bloc, drapeau du Cambodge, 13 décors khmers.

### v0.1.11 · 2 décembre 2026
- Monuments ondulés, professeur de nouveau visible, tableau des voyelles A / O, choix du cours en arborescence, galerie de personnages avec « image manquante ».

### v0.1.10 · 2 décembre 2026
- Tableau des lettres (khmer), nouveau bouton retour, cadre du professeur, monuments dans le parcours khmer.

### v0.1.9 · 2 décembre 2026
- **Nouveau cours de khmer**, repris de zéro avec une méthode mixte : 16 unités, 439 questions.
- Le tableau de bord khmer est supprimé ; les anciens identifiants khmers (`k…`, `kt…`) passent en « retired ».

### v0.1.8 · 2 décembre 2026
- Les cours sont rangés par **public** : « 6e » (Histoire et Anglais), « CM1 » (Mathématiques) et « Pour tous » (Khmer).

### v0.1.7 (ex 1.7.0) · 2 décembre 2026
- Écran de démarrage, troisième planche de personnages (18 au total), cours d'Anglais (5 unités, 134 questions), nouvelle numérotation v0.x.

### v0.1.6 (ex 1.6.0)
- Galerie de personnages pré-dessinés, à la place des avatars dessinés par code.

### v0.1.5 (ex 1.5.0) · non installée
- Thèmes d'Histoire et avatars dessinés par code. Rendu des avatars refusé.

### v0.1.4 (ex 1.4.0) · 2 décembre 2026
- Premier éditeur d'avatars dessinés par code (rendu jugé insatisfaisant).

### v0.1.3 (ex 1.3.1)
- Cours d'Histoire enrichi, unité **Chronologie** (22 questions).

### v0.1.2 et antérieures (ex 1.1.x à 1.3.0)
- Mise en place de l'application : profils, quiz, badges, récompenses, parcours par unités, cours d'Histoire, de mathématiques et de khmer.
- Le détail de ces versions n'est pas retrouvé : à compléter si besoin.
