# Les révisions d'Anatole

Application de révision familiale, en français : parcours par unités, leçons à lire, quiz, quêtes, badges, récompenses et plusieurs profils.
Elle est écrite en HTML, CSS et JavaScript (modules ES), sans serveur ni base de données : tout est stocké dans le navigateur de chaque appareil.

**Version actuelle : v0.1.15**

## Contenu

| Public | Cours | Détail |
|---|---|---|
| 6e | Histoire | Ur, l'Égypte, les pyramides, les premières écritures, chronologie |
| 6e | Anglais | La chambre de Julie, les loisirs, le présent simple, les routines, Thanksgiving |
| CM1 | Mathématiques | Nombres, calcul, fractions, décimaux, grandeurs, géométrie, problèmes |
| Pour tous | Khmer | 8 thèmes, 32 unités, plus de 1 000 questions |

### Le parcours khmer

Chaque thème a son parcours : leçon à lire, quiz, révision et coffre pour chaque unité.

| Thème | Unités |
|---|---|
| Les consonnes | 3 groupes de consonnes · binômes « or » / « oi » · reconnaître la série |
| Les voyelles | voyelles dépendantes (3 parties) · lire des syllabes · voyelles indépendantes |
| Signes et écriture | signes (vannak-yut) · pieds de consonnes · écrire un mot · syllabes superposées |
| Chiffres et nombres | chiffres 0 à 9 · 10 à 20 · dizaines |
| Se présenter | saluer · dire son nom · habiter et travailler · aller et acheter |
| Le temps | jours · mois · heures · 12 années |
| Famille et directions | famille · directions |
| Le monde | continents · pays · voyager · lire une carte · système solaire |

Le **tableau des lettres** reste accessible dans S'entraîner, quel que soit le thème choisi : ses couleurs tiennent compte de toutes les questions du khmer.

## Fonctionnement

- **Barre du haut** : l'avatar ouvre le profil ; ⭐ (points) ouvre le choix du cours et du thème ; 🎁 (solde de récompenses) ouvre les récompenses ; 🔥 (série) ouvre le calendrier, les objectifs de série et les quêtes de la semaine.
- **Menu du bas** : Parcours, S'entraîner, Badges, Cadeaux.
- **Choix du cours** : arborescence en 3 niveaux (6e, CM1, Pour tous → matières → thèmes).
- **Parcours** : chaque catégorie est une unité (leçon à lire, quiz, révision, coffre), avec des décors propres à chaque cours.
- **Quêtes** : série de jours d'affilée avec objectifs récompensés, calendrier mensuel, 6 quêtes par semaine et un bonus quand elles sont toutes réussies.
- **Professeur** : sans cadre, avec une bulle de BD.
- **Badges** : ceux de `data/badges.json` plus 22 badges supplémentaires définis dans `js/extra-badges.js`.
- **Mode nuit** : bouton dans le profil.
- **Personnages** : 24 personnages. 18 se débloquent par niveau (du niveau 1 au niveau 58). 6 se gagnent en terminant des unités :

| Personnage | Condition |
|---|---|
| Roi singe | Terminer les 2 premières unités de khmer |
| Apsara | Terminer tout le parcours khmer (les 8 thèmes) |
| Momie | Terminer la 1re unité d'histoire |
| Sphinx | Terminer le parcours d'histoire |
| Soldat anglais | Terminer la 1re unité d'anglais |
| Reine | Terminer le parcours d'anglais |

- **Hors ligne** : le service worker garde une copie de l'appli.
- **Sauvegarde** : export et import des profils depuis l'écran « Qui joue ? ».

## Organisation des fichiers

```text
index.html
sw.js
manifest.webmanifest
css/
js/            ui.js, course-loader.js, quests.js, extra-badges.js, decors.js, khmer-decor.js, avatars.js, splash.js, ...
data/
  config.json        cours, public, catégories, décors, fichiers de cours, version
  avatars.json       personnages, niveaux et conditions de déblocage
  ids.lock.json      identifiants de questions déjà publiés
  decks/             questions (histoire, anglais, maths)
  lessons/           leçons à lire (histoire, anglais)
  khmer/course.json  tout le cours de khmer : thèmes, unités, leçons et questions
  tables/            tableaux de lettres (khmer)
assets/
  hero.jpg           image de l'écran de démarrage
  prof-sheet.png     expressions du professeur
  avatars/           planches de personnages (sheet-1.png à sheet-4.png)
```

## Réglages utiles

- **Ajouter un cours en un seul fichier** : le décrire comme `data/khmer/course.json` (matière, thèmes, unités, leçons, questions) puis l'ajouter à `courseFiles` dans `data/config.json`.
- **Quêtes et objectifs de série** : listes `QUESTS` et `GOALS` en haut de `js/quests.js`.
- **Personnages** : dans `data/avatars.json`, `lvl` = niveau de déblocage ; `need` = `{ "deck": "hist", "units": 1 }` ou `{ "subject": "khmer", "units": "all" }` pour gagner un personnage en terminant des unités ; `hint` = texte du cadenas.
- **Décor d'un cours** : champ `decor` (`khmer`, `egypte`, `maths`, `anglais`).

## Mise en ligne

L'application est publiée avec GitHub Pages :

- `les-revisions` : version de production.
- `les-revisions-test` : version de test.

À chaque mise à jour, on remplace uniquement les fichiers concernés. L'adresse publique ne change pas, ce qui préserve les profils enregistrés sur chaque appareil.

Règles à respecter :

- Ne jamais supprimer un identifiant dans `data/ids.lock.json` : la progression des enfants en dépend.
- Le paramètre `unlockAll` de `data/config.json` doit rester à `false` pour appliquer les conditions de déblocage.
- Les anciens fichiers `data/decks/khmer.json` et `data/lessons/khmer.json` ne sont plus utilisés : ils peuvent être supprimés.

## Historique des versions

Les anciennes versions 1.x ont été renumérotées en 0.1.x. Les dates ne sont indiquées que lorsqu'elles sont connues.

### v0.1.15 · 3 décembre 2026
- **Nouveau parcours khmer en 8 thèmes**, construit d'après le manuel d'apprentissage du khmer fourni : consonnes, voyelles, signes et écriture, chiffres, se présenter, le temps, famille et directions, le monde. 32 unités, 1 002 questions, une leçon à lire par unité.
- **Réorganisation** par rapport au manuel : les consonnes sont réparties en trois groupes, les binômes « or » / « oi » (séries A et O) arrivent avant les voyelles, la lecture de syllabes est ajoutée comme exercice, les chiffres forment un thème à part, et les textes du second tome sont remplacés par des thèmes de vocabulaire (continents, pays, carte, planètes).
- Le **tableau des lettres** est conservé et alimenté par tous les thèmes de khmer.
- **Avatars** : l'apsara se gagne avec tout le parcours khmer, le roi singe avec les 2 premières unités.
- **Badges** : « Khmer en herbe » (5 unités) et « Khmer confirmé » (20 unités) comptent désormais sur tous les thèmes.
- Le cours khmer est chargé depuis `data/khmer/course.json` par `js/course-loader.js`. Les profils qui avaient choisi l'ancien cours « khmer » arrivent sur le thème « Les consonnes ».
- Fichiers : `index.html` inchangé ; `js/ui.js`, `js/course-loader.js` (nouveau), `js/extra-badges.js`, `data/khmer/course.json` (nouveau), `data/config.json`, `data/avatars.json`, `sw.js`, `README.md`.

### v0.1.14 · 2 décembre 2026
- Barre du haut cliquable (cours, solde, série), quatrième planche de personnages à mériter, professeur en bulle de BD.

### v0.1.13 · 2 décembre 2026
- Onglet Quêtes, mode nuit, 21 badges, personnages plus difficiles à débloquer, décors par cours, case vide dans le tableau des consonnes.

### v0.1.12 · 2 décembre 2026
- Quiz sur une page sans réduire les textes, professeur plus petit et identique partout, tableau des consonnes en un seul bloc, drapeau du Cambodge, 13 décors khmers.

### v0.1.11 · 2 décembre 2026
- Monuments ondulés, professeur de nouveau visible, tableau des voyelles A / O, choix du cours en arborescence, galerie de personnages avec « image manquante ».

### v0.1.10 · 2 décembre 2026
- Tableau des lettres (khmer), nouveau bouton retour, cadre du professeur, monuments dans le parcours khmer.

### v0.1.9 · 2 décembre 2026
- Nouveau cours de khmer repris de zéro (16 unités, 439 questions), remplacé en v0.1.15.

### v0.1.8 · 2 décembre 2026
- Les cours sont rangés par public : « 6e » (Histoire et Anglais), « CM1 » (Mathématiques) et « Pour tous » (Khmer).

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
