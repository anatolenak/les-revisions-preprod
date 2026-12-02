# Les révisions d'Anatole

Application de révision familiale, en français : parcours par unités, leçons à lire, quiz, badges, récompenses et plusieurs profils.
Elle est écrite en HTML, CSS et JavaScript (modules ES), sans serveur ni base de données : tout est stocké dans le navigateur de chaque appareil.

**Version actuelle : v0.1.10**

## Contenu

| Public | Cours | Détail |
|---|---|---|
| 6e | Histoire | Ur, l'Égypte, les pyramides, les premières écritures, chronologie |
| 6e | Anglais | La chambre de Julie, les loisirs, le présent simple, les routines, Thanksgiving |
| CM1 | Mathématiques | Nombres, calcul, fractions, décimaux, grandeurs, géométrie, problèmes |
| Pour tous | Khmer | Lire le khmer pas à pas : 16 unités, tableau des lettres coloré selon les progrès |

## Fonctionnement

- **Parcours** : chaque catégorie est une unité (leçon à lire, quiz, révision, coffre). Le parcours khmer est décoré de monuments discrets.
- **S'entraîner** : quiz mélangés ou par catégorie. Pour le khmer, le bouton « Tableau des lettres » affiche les consonnes, les voyelles et les chiffres, colorés selon ce que l'enfant sait.
- **Personnages** : 18 personnages à débloquer en gagnant des niveaux (1 niveau = 100 points).
- **Hors ligne** : le service worker garde une copie de l'appli.
- **Sauvegarde** : export et import des profils depuis l'écran « Qui joue ? ».

## Organisation des fichiers

```text
index.html
sw.js
manifest.webmanifest
css/
js/            ui.js, avatars.js, splash.js, khmer-decor.js, ...
data/
  config.json        cours, public, catégories, version
  avatars.json       personnages et niveaux de déblocage
  ids.lock.json      identifiants de questions déjà publiés
  decks/             questions
  lessons/           leçons à lire
  tables/            tableaux de lettres (khmer)
assets/
  hero.jpg           image de l'écran de démarrage
  avatars/           planches de personnages
```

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

### v0.1.10 · 2 décembre 2026
- **Tableau des lettres** (khmer) : 33 consonnes classées par famille, 25 voyelles avec leur lecture en série A et O, et les 10 chiffres. Les cases changent de couleur selon les progrès (pas vu, à revoir, en cours, bien, maîtrisé) ; un liseré bleu ou rose indique la série. Une case touchée lance un quiz sur cet élément.
- **Bouton retour** redessiné : rond, placé en haut à gauche du titre.
- **Professeur** : il a maintenant son propre encadré, au-dessus de la question.
- **Parcours khmer** : monuments en traits fins (Angkor Wat, Bayon, stûpa, prasat) répartis dans le fond.
- Suppression d'une mention externe dans la leçon d'introduction du khmer.
- Fichiers : `index.html`, `sw.js`, `js/ui.js`, `js/khmer-decor.js` (nouveau), `data/config.json`, `data/tables/khmer.json` (nouveau), `data/lessons/khmer.json`, `README.md`.

### v0.1.9 · 2 décembre 2026
- **Nouveau cours de khmer**, repris de zéro avec une méthode mixte : un noyau de 8 consonnes, puis des voyelles dans de vraies syllabes, des mots dès la 4e unité, des groupes de consonnes, les sous-consonnes, les voyelles indépendantes et les chiffres.
- 16 unités, 439 questions (choix multiples, saisie et tracé au doigt).
- Le tableau de bord khmer est supprimé.
- Les anciens identifiants khmers (`k…`, `kt…`) passent en « retired ».
- À supprimer : `data/decks/khmer-2.json`, `data/decks/khmer-chiffres.json`, `data/decks/khmer-trace.json`, `data/dashboards/khmer.json`.

### v0.1.8 · 2 décembre 2026
- Les cours sont rangés par **public** : « 6e » (Histoire et Anglais), « CM1 » (Mathématiques) et « Pour tous » (Khmer).

### v0.1.7 (ex 1.7.0) · 2 décembre 2026
- Ajout d'un **écran de démarrage** avec l'image d'accueil et une barre de chargement, puis ouverture automatique de l'appli.
- Ajout de la **troisième planche** de personnages (6 héros) : 18 personnages au total, débloqués du niveau 1 au niveau 31.
- Nouveau cours d'**Anglais** : 5 unités et 134 questions.
- Nouvelle numérotation des versions (v0.x).
- À supprimer : `js/avatar.js`.

### v0.1.6 (ex 1.6.0)
- **Galerie de personnages** pré-dessinés, à la place des avatars dessinés par code.
- Planches 3 colonnes × 2 lignes, découpées automatiquement.
- Niveaux de déblocage dans `data/avatars.json`.

### v0.1.5 (ex 1.5.0) · non installée
- Thèmes d'Histoire et avatars dessinés par code.
- Rendu des avatars refusé : cette version n'est pas à installer.

### v0.1.4 (ex 1.4.0) · 2 décembre 2026
- Premier éditeur d'avatars dessinés par code (rendu jugé insatisfaisant).
- Dernière version en ligne avant la v0.1.6.

### v0.1.3 (ex 1.3.1)
- Cours d'Histoire enrichi.
- Nouvelle unité **Chronologie** (22 questions).

### v0.1.2 et antérieures (ex 1.1.x à 1.3.0)
- Mise en place de l'application : profils, quiz, badges, récompenses, parcours par unités, cours d'Histoire, de mathématiques et de khmer.
- Le détail de ces versions n'est pas retrouvé : à compléter si besoin.
