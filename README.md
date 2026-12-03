# Les révisions d'Anatole

Application de révision familiale, en français : parcours par unités, leçons à lire, quiz, quêtes, badges, récompenses et plusieurs profils.
Elle est écrite en HTML, CSS et JavaScript (modules ES), sans serveur ni base de données : tout est stocké dans le navigateur de chaque appareil.

**Version actuelle : v0.1.19**

## Contenu

| Public | Cours | Détail |
|---|---|---|
| 6e | Histoire | Ur, l'Égypte, les pyramides, les premières écritures, chronologie |
| 6e | Anglais | La chambre de Julie, les loisirs, le présent simple, les routines, Thanksgiving |
| CM1 | Mathématiques | Nombres, calcul, fractions, décimaux, grandeurs, géométrie, problèmes |
| Pour tous | Khmer | 23 chapitres, 57 unités, 1 696 questions |

### Le parcours khmer

Un seul parcours, du plus simple au plus avancé. Chaque unité a une leçon à lire, des quiz, une révision et un coffre. Les unités se débloquent **dans l'ordre** ; pour jouer directement un autre chapitre, on passe par l'onglet **Apprendre** (le livre ouvert), qui liste tous les chapitres et toutes les unités. Le bandeau vert en haut du parcours indique le chapitre en cours.

| Chapitre | Unités |
|---|---|
| L'alphabet : les consonnes | Consonnes : ក à ញ · ដ à ន · ប à អ |
| L'alphabet : les voyelles | Voyelles : ◌ា à ◌ឿ · ◌ៀ à ◌ៅ · ◌ុំ à ◌ឹះ · lire des syllabes · voyelles indépendantes |
| Séries et jumelles | couples de consonnes · reconnaître la série |
| Signes et écriture | signes · pieds de consonnes · écrire un mot · syllabes superposées |
| Premiers mots | saluer · politesse |
| Se présenter | pronoms · dire son nom · pays et langues |
| Les nombres | chiffres 0 à 9 · 10 à 20 · dizaines |
| La famille | parents et enfants · frères, sœurs, proches |
| Manger et boire | repas · fruits · boissons · goûts |
| Au marché | marché · prix et grands nombres · vêtements |
| Couleurs et adjectifs | couleurs · décrire |
| La maison | maison · dans la pièce |
| Le corps et la santé | corps · santé |
| Le temps | jours · mois · heures · 12 années |
| Météo et saisons | météo et saisons |
| En ville | lieux · directions |
| Se déplacer | transports · aller et venir |
| Voyager | voyage · phrases utiles |
| Au restaurant | au restaurant |
| Activités du quotidien | verbes du quotidien · loisirs |
| Le travail | métiers · au bureau |
| Le monde | continents · système solaire |
| Business | entreprise · finance et commerce |

Le **tableau des lettres** reste accessible dans Apprendre : ses couleurs tiennent compte de toutes les questions du khmer.

## Fonctionnement

- **Barre du haut** (icônes sobres et arrondies) : l'avatar ouvre le profil et montre l'expérience ; le **bouton du cours** (icône du cours avec un anneau de progression et le pourcentage) ouvre un menu qui descend pour choisir son cours ; le **cadeau** affiche le solde de récompenses et ouvre les récompenses ; la **flamme** affiche la série et ouvre la série, les objectifs de série et le calendrier.
- **Barre du bas** (icônes arrondies, sans texte) : maison (parcours), livre ouvert (apprendre), quêtes et badges. Un compteur indique les quêtes réalisées (semaine + mois, en orange quand une récompense est à encaisser) et le nombre de badges obtenus.
- **Quêtes** : uniquement les quêtes. 6 quêtes de la semaine avec un bonus de semaine, et 6 quêtes du mois (objectifs plus longs, récompenses plus grosses) avec un bonus du mois.
- **Série (flamme)** : jours d'affilée, record, objectifs de série récompensés et calendrier mensuel.
- **Choix du cours** : menu du bouton du cours, qui reste sur l'écran en cours (parcours ou apprendre). Le bouton du cours de l'onglet Apprendre ouvre le même menu.
- **Parcours** : chaque catégorie est une unité (leçon à lire, quiz, révision, coffre), avec des décors propres à chaque cours.
- **Professeur** : sans cadre, avec une bulle de BD.
- **Badges** : ceux de `data/badges.json` plus 22 badges supplémentaires définis dans `js/extra-badges.js`.
- **Mode nuit** : bouton dans le profil.
- **Zoom** : le pincement et le double toucher sont désactivés (voir `lockZoom` dans `js/ui.js`).
- **Personnages** : 24 personnages. 18 se débloquent par niveau (du niveau 1 au niveau 58). 6 se gagnent en terminant des unités :

| Personnage | Condition |
|---|---|
| Roi singe | Terminer les 2 premières unités de khmer |
| Apsara | Terminer tout le parcours khmer (23 chapitres) |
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
js/                  ui.js, chrome.js, course-loader.js, quests.js, monthly.js, extra-badges.js, decors.js, khmer-decor.js, avatars.js, ...
data/
  config.json        cours, niveaux, réglages du parcours, fichiers de cours, version
  avatars.json       personnages, niveaux et conditions de déblocage
  badges.json        badges de base
  ids.lock.json      identifiants de questions déjà publiés (ne jamais en retirer)
  decks/             questions : anglais, histoire, maths
  lessons/           leçons à lire : anglais, histoire
  khmer/
    course.json      tout le cours de khmer : chapitres, unités, leçons, questions
    table.json       tableau des lettres
assets/
  hero.jpg           image de l'écran de démarrage
  prof-sheet.png     expressions du professeur
  avatars/           planches de personnages (sheet-1.png à sheet-4.png)
```

Le cours de khmer est **autonome** : tout ce qui le concerne est dans `data/khmer/`. Les autres cours pourront être rangés de la même façon (un dossier par cours avec un `course.json`).

`js/chrome.js` construit la barre du bas, les boutons du haut et le menu qui descend (icônes, compteurs, styles) : `index.html` n'a pas besoin d'être modifié pour changer l'apparence de la navigation. Les écrans « Quêtes » et « Série » sont construits par `js/ui.js` (`buildQuestScreens`).

## Réglages utiles

- **Verrouillage du parcours** : `path.locked` dans `data/config.json` (`true` = les unités se débloquent dans l'ordre, `false` = tout est ouvert, pratique pour tester).
- **Ajouter un cours en un seul fichier** : le décrire comme `data/khmer/course.json` (cours, chapitres, unités, leçons, questions) puis l'ajouter à `courseFiles` dans `data/config.json`.
- **Quêtes de la semaine et objectifs de série** : listes `QUESTS` et `GOALS` en haut de `js/quests.js`.
- **Quêtes du mois** : liste `MONTHLY` et constante `MONTH_BONUS` en haut de `js/monthly.js` (les compteurs sont enregistrés dans le profil, champ `mo`, et repartent à zéro chaque mois).
- **Personnages** : dans `data/avatars.json`, `lvl` = niveau de déblocage ; `need` = `{ "deck": "khmer", "units": 2 }` pour gagner un personnage en terminant des unités (`"all"` = tout le parcours) ; `hint` = texte du cadenas.
- **Décor d'un cours** : champ `decor` (`khmer`, `egypte`, `maths`, `anglais`).
- **Icônes des barres** : constante `ICONS` de `js/chrome.js` (tracés SVG arrondis) ; onglets du bas dans `TABS`.

## Mise en ligne

L'application est publiée avec GitHub Pages :

- `les-revisions` : version de production.
- `les-revisions-test` : version de test.

À chaque mise à jour, on remplace uniquement les fichiers concernés. L'adresse publique ne change pas, ce qui préserve les profils enregistrés sur chaque appareil.

Règles à respecter :

- Ne jamais supprimer un identifiant dans `data/ids.lock.json` : la progression des enfants en dépend.
- Le paramètre `unlockAll` de `data/config.json` doit rester à `false` pour appliquer les conditions de déblocage.

## Historique des versions

Les anciennes versions 1.x ont été renumérotées en 0.1.x. Les dates ne sont indiquées que lorsqu'elles sont connues.

### v0.1.19 · 3 décembre 2026
- **Titres des unités khmères harmonisés** : « Consonnes : ក à ញ », « Voyelles : ◌ា à ◌ឿ », « Voyelles : ◌ៀ à ◌ៅ », « Voyelles : ◌ុំ à ◌ឹះ ». Les titres des leçons correspondantes suivent.
- **Barre du haut** : le cadeau et la flamme reprennent les icônes sobres et arrondies de la barre du bas (le solde et la série restent affichés à côté).
- **Quêtes** : l'onglet du bas ne contient plus que les quêtes. Il regroupe les quêtes de la semaine (avec leur bonus) et les nouvelles **quêtes du mois** (6 objectifs et un bonus du mois). Le compteur de l'onglet additionne les deux.
- **Flamme** : ouvre un écran dédié avec la série, les objectifs de série et le calendrier.
- Nouveau fichier `js/monthly.js` (quêtes du mois).
- Fichiers : `js/ui.js`, `js/chrome.js`, `js/monthly.js` (nouveau), `data/khmer/course.json`, `data/config.json`, `sw.js`, `README.md`.

### v0.1.18 · 3 décembre 2026
- **Barre du bas** : icônes sobres et arrondies, sans texte, avec compteurs de quêtes et de badges.
- **Barre du haut** : l'étoile est remplacée par le bouton du cours (anneau de progression, menu qui descend). Nouveau fichier `js/chrome.js`.
- L'encadré bleu de chapitre du parcours khmer est supprimé ; le chapitre reste indiqué dans le bandeau vert.

### v0.1.17 · 3 décembre 2026
- **Un seul parcours khmer** : plus de sous-menu. Le cours « Khmer » est un cours comme les autres ; ses 23 chapitres s'enchaînent dans le parcours.
- **Apprendre** : les unités sont classées par chapitre, pour jouer directement n'importe quel thème.
- **Progression de nouveau verrouillée** (`path.locked = true`). **Zoom désactivé**.
- **Rangement du projet** : le khmer vit dans `data/khmer/` (cours et tableau des lettres). Les anciens fichiers khmers de `data/decks/`, `data/lessons/`, `data/dashboards/` et `data/tables/` ne sont plus utilisés et peuvent être supprimés.
- **Avatars et badges** : l'apsara et le roi singe, « Khmer en herbe » et « Khmer confirmé » sont rattachés au cours « khmer ».

### v0.1.16 · 3 décembre 2026
- Nouveau parcours khmer en 23 chapitres et 57 unités, séries A / O, transcription repensée, leçons réécrites, thèmes de la vie quotidienne jusqu'au business.

### v0.1.15 · 3 décembre 2026
- Premier parcours khmer en 8 thèmes, 32 unités, 1 002 questions, construit d'après le manuel fourni.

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
- Nouveau cours de khmer repris de zéro (16 unités, 439 questions).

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
