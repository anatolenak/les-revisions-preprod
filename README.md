# Les révisions d'Anatole

Application de révision familiale, en français : parcours par unités, leçons à lire, quiz, badges, récompenses et plusieurs profils.
Elle est écrite en HTML, CSS et JavaScript (modules ES), sans serveur ni base de données : tout est stocké dans le navigateur de chaque appareil.

**Version actuelle : v0.1.11**

## Contenu

| Public | Cours | Détail |
|---|---|---|
| 6e | Histoire | Ur, l'Égypte, les pyramides, les premières écritures, chronologie |
| 6e | Anglais | La chambre de Julie, les loisirs, le présent simple, les routines, Thanksgiving |
| CM1 | Mathématiques | Nombres, calcul, fractions, décimaux, grandeurs, géométrie, problèmes |
| Pour tous | Khmer | Lire le khmer pas à pas : 16 unités, tableau des lettres coloré selon les progrès |

## Fonctionnement

- **Choix du cours** : arborescence en 3 niveaux (6e, CM1, Pour tous → matières → thèmes).
- **Parcours** : chaque catégorie est une unité (leçon à lire, quiz, révision, coffre). Le parcours khmer est décoré de monuments ondulés et discrets.
- **S'entraîner** : quiz mélangés ou par catégorie. Pour le khmer, le bouton « Tableau des lettres » affiche les consonnes (une famille par ligne), les voyelles (un tableau par série) et les chiffres, colorés selon ce que l'enfant sait.
- **Quiz et leçons** : l'écran tient sur une seule page, sans défilement inutile, y compris sur iPhone.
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
  prof-sheet.png     expressions du professeur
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

### v0.1.11 · 2 décembre 2026
- **Monuments** du parcours khmer redessinés en formes pleines et ondulées (style sak yant), toujours très discrets.
- **Professeur** de nouveau visible dans les questions : son cadre ne peut plus être masqué par une autre règle de style.
- **Tableau des lettres** refait : une famille de consonnes par ligne ; un tableau des voyelles pour les consonnes de série A et un autre pour la série O, avec des couleurs de progression propres à chaque série.
- **Choix du cours** en arborescence : niveau (6e, CM1, Pour tous) → matières ou cours → thèmes.
- **Quiz, leçons et résultats** tenant sur une seule page : plus de défilement quand il n'y a rien dessous, et réduction automatique du contenu quand il est trop grand.
- **Personnages** : la galerie affiche maintenant tous les personnages de `data/avatars.json`, avec « image manquante » et le nom de la planche concernée quand une image ne se charge pas.
- Fichiers : `js/ui.js`, `js/khmer-decor.js`, `data/tables/khmer.json`, `data/config.json`, `sw.js`, `README.md`.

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
