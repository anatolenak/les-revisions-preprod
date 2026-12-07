# Les révisions d'Anatole

Application de révision familiale, en français : parcours par unités, leçons à lire, quiz, quêtes, badges, récompenses et plusieurs profils.
Elle est écrite en HTML, CSS et JavaScript (modules ES), sans serveur ni base de données : tout est stocké dans le navigateur de chaque appareil.

**Version actuelle : v0.1.45**

## Contenu

| Public | Matière | Thème | Détail |
|---|---|---|---|
| 6e | Histoire | Premiers États, premières écritures | Ur, l'Égypte, les pyramides, les premières écritures, chronologie |
| 6e | Anglais | Anglais 6e | La chambre de Julie, les loisirs, le présent simple, les routines, Thanksgiving |
| 6e | Mathématiques | Grandeurs | Longueurs, masses, capacités, durées, périmètre, aire, problèmes type contrôle (7 unités, 120 questions) |
| CM1 | Mathématiques | Mathématiques CM1 | Nombres, calcul, fractions, décimaux, grandeurs, géométrie, problèmes |
| Pour tous | Khmer | Khmer | 23 chapitres, 57 unités, 1 696 questions |

### Menu du bouton du cours : matières puis thèmes

Dans le menu du bouton du cours (en haut), on choisit d’abord la **matière** (Histoire, Anglais, Mathématiques…), puis le **thème** (par exemple Grandeurs). Le khmer reste un **cours direct** dans « Pour tous ».

```text
6e
├── Histoire
├── Anglais
└── Mathématiques

CM1
└── Mathématiques

Pour tous
└── Khmer
```

Le menu est géré dans `js/chrome.js` (fonction `renderMenu`).

### Le cours de grandeurs (6e)

Sept unités pour préparer un contrôle de mathématiques : **longueurs**, **masses**, **capacités et volumes**, **durées**, **périmètre**, **aire**, puis **problèmes type contrôle**.

Chaque unité commence par une **leçon à lire**, puis propose les quiz, la révision et le coffre.

| Unité | Leçon | Questions |
|---|---|---:|
| Longueurs | Les longueurs | 20 |
| Masses | Les masses | 15 |
| Capacités et volumes | Les capacités et les volumes | 15 |
| Durées | Les durées | 15 |
| Périmètre | Le périmètre | 20 |
| Aire | L’aire | 20 |
| Problèmes type contrôle | Problèmes type contrôle | 15 |

Les leçons sont dans `data/lessons/grandeurs.json`. Les questions sont dans `data/decks/6e/maths/grandeurs/` (`01.json` à `07.json`).

### Tableau des conversions

Le cours Grandeurs dispose d’un **tableau des conversions**, accessible depuis l’onglet **Apprendre** (bouton « Tableau des conversions »). Il affiche de vrais tableaux à colonnes, du plus grand au plus petit :

| Grandeur | Colonnes du tableau |
|---|---|
| Longueurs | km · hm · dam · m · dm · cm · mm |
| Masses | kg · hg · dag · g · dg · cg · mg |
| Capacités | kL · hL · daL · L · dL · cL · mL |
| Durées | h · min · s |
| Périmètre | formules |
| Aire | formules |

Équivalences rappelées :

- 1 km = 1 000 m, 1 hm = 100 m, 1 dam = 10 m, 1 m = 10 dm = 100 cm = 1 000 mm.
- 1 kg = 1 000 g, 1 hg = 100 g, 1 dag = 10 g, 1 g = 10 dg = 100 cg = 1 000 mg.
- 1 kL = 1 000 L, 1 hL = 100 L, 1 daL = 10 L, 1 L = 10 dL = 100 cL = 1 000 mL.
- 1 h = 60 min, 1 min = 60 s.
- Périmètre du carré : 4 × côté ; du rectangle : 2 × (longueur + largeur).
- Aire du carré : côté × côté ; du rectangle : longueur × largeur.

Le fichier est `data/tables/grandeurs.json`.

### Déblocage des quiz

Pour débloquer l’unité suivante, il faut réussir **au moins 80 %** du quiz (`path.passScore` = 0.8 dans `data/config.json`).

### Badges Grandeurs

Trois badges spécifiques au cours Grandeurs :

| Badge | Condition |
|---|---|
| Grandeurs en herbe | Terminer 3 unités de Grandeurs |
| As des mesures | Terminer 5 unités de Grandeurs |
| Maître des mesures | Terminer les 7 unités de Grandeurs |

Ils sont définis dans `js/extra-badges.js` (`x_grand3`, `x_grand5`, `x_grand7`).

### Le parcours khmer

Un seul parcours, du plus simple au plus avancé. Chaque unité a une leçon à lire, des quiz, une révision et un coffre. Les unités se débloquent **dans l'ordre** ; pour jouer directement un autre chapitre, on passe par l'onglet **Apprendre** (le livre ouvert). Le **tableau des lettres** reste accessible dans Apprendre.

## Fonctionnement

- **Bonus de connexion** : à la première ouverture du parcours de la journée, une fenêtre propose un bonus à récupérer (10, 15, 20, 25, 30, 40 puis 50 points au 7e jour, puis le cycle recommence).
- **Boutons toujours au même endroit** : les boutons d'action du quiz, des leçons et de l'écran de fin sont dans une barre fixe en bas de l'écran. Réglage : `layout.fixedActions` dans `data/config.json`.
- **Profil** : avatar, niveau, expérience, statistiques, discussion avec le professeur, paramètres, export/import de profil.
- **Temps mesurés** : temps de jeu et temps de réponse, enregistrés dans le profil.
- **Paramètres** : son, professeur, mode nuit, changer de profil, exporter/importer, discussion avec le professeur, journal des mises à jour, remise à zéro ou suppression du profil.
- **Discussion avec le professeur** : chatbot hors ligne à mots-clés.
- **Professeur flottant** : bulle ronde déplaçable, commentaires dans une bulle de BD, désactivable.
- **Barre du bas** : maison (parcours) · livre ouvert (apprendre) · cloche (fil d'actualité) · quêtes · badges.
- **Fil d'actualité** : journal de toute l'activité, groupé par jour, avec badge de score et point orange pour les nouveautés.
- **Barre du haut** : avatar, bouton du cours avec anneau de progression, cadeau, flamme.
- **Points d'alerte** : quêtes, badges, cadeau, flamme, fil d'actualité, avatar.
- **Notifications** : bandeau arrondi pour personnages, récompenses, quêtes, badges, niveaux.
- **Nouveautés** : fenêtre une fois par version (bloc `release` de `data/config.json`).
- **Quêtes** : 6 quêtes de la semaine avec un bonus de semaine, et 6 quêtes du mois avec un bonus du mois.
- **Série (flamme)** : jours d'affilée, record, objectifs de série récompensés et calendrier mensuel.
- **Choix du cours** : menu du bouton du cours, qui reste sur l'écran en cours ; matières puis thèmes, khmer en cours direct.
- **Parcours** : chaque catégorie est une unité (leçon à lire, quiz, révision, coffre). Les unités se débloquent dans l'ordre, avec au moins 80 % de réussite.
- **Icônes** : icônes SVG sobres (`js/icons.js`), emojis en tons de gris, drapeaux en couleur.
- **Badges** : ceux de `data/badges.json` plus 25 badges supplémentaires définis dans `js/extra-badges.js` (dont 3 pour le cours Grandeurs).
- **Zoom** : pincement et double toucher désactivés.
- **Personnages** : 26 personnages, dont 17 par niveau et 9 à mériter.
- **Hors ligne** : le service worker garde une copie de l'appli.

## Organisation des fichiers

```text
index.html
sw.js
manifest.webmanifest
css/
js/
data/
  config.json
  changelog.json
  avatars.json
  badges.json
  ids.lock.json
  decks/
    6e/
      anglais/
      histoire/
      maths/
        grandeurs/       01.json à 07.json
    cm1/
      maths/
    tous/
      khmer/
  lessons/
    grandeurs.json
  tables/
    grandeurs.json
  khmer/
assets/
```

## Réglages utiles

- **Bonus de connexion** : paliers `LADDER` en haut de `js/daily.js`.
- **Mise en page des boutons** : `layout.fixedActions` dans `data/config.json`.
- **Réussite pour débloquer** : `path.passScore` = 0.8 (80 %).
- **Journal des mises à jour** : `data/changelog.json`.
- **Professeur** : bloc `professor` de `data/config.json`.
- **Nouveautés** : bloc `release` de `data/config.json`.
- **Verrouillage du parcours** : `path.locked`.
- **Menu des matières** : `js/chrome.js`, fonction `renderMenu` (matières puis thèmes, khmer en cours direct).
- **Ajouter un cours** : décrire le cours dans le tableau `decks` de `data/config.json` (`files`, `level`, `subject`, `theme`, `categories`, `lessons`, `table`).
- **Quêtes de la semaine et objectifs de série** : `QUESTS` et `GOALS` dans `js/quests.js`. **Quêtes du mois** : `MONTHLY` et `MONTH_BONUS` dans `js/monthly.js`.
- **Personnages** : dans `data/avatars.json`.
- **Décor d'un cours** : champ `decor`. **Icônes** : constante `P` de `js/icons.js` ; onglets du bas dans `TABS` de `js/chrome.js`.

## Mise en ligne

L'application est publiée avec GitHub Pages :

- `les-revisions` : version de production.
- `les-revisions-preprod` : version de pré-production.
- `les-revisions-test` : version de test.

À chaque mise à jour, on remplace uniquement les fichiers concernés. L'adresse publique ne change pas, ce qui préserve les profils enregistrés sur chaque appareil.

Règles à respecter :

- Ne jamais supprimer un identifiant dans `data/ids.lock.json` : la progression des enfants en dépend.
- Le paramètre `unlockAll` de `data/config.json` doit rester à `false` pour appliquer les conditions de déblocage.
- À chaque version : mettre à jour ensemble `README.md`, `data/changelog.json`, `data/config.json` (`version` et `release`) et `sw.js` (`VERSION`).

## Historique des versions

### v0.1.45 · 5 décembre 2026
- Ajout des **leçons avant les quiz** dans le cours Grandeurs (7 leçons, une par unité).
- Le **khmer réapparaît** dans le menu des cours (cours direct, sans thème).
- Nouveau fichier : `data/lessons/grandeurs.json`. Fichiers modifiés : `data/config.json`, `js/chrome.js`, `data/changelog.json`, `sw.js`, `README.md`.

### v0.1.44 · 5 décembre 2026
- **Tableau des conversions** pour Grandeurs : vrais tableaux à colonnes avec toutes les unités (km, hm, dam, m, dm, cm, mm ; kg, hg, dag, g, dg, cg, mg ; kL, hL, daL, L, dL, cL, mL), équivalences, périmètre et aire.
- **Menu du bouton du cours** : on choisit d’abord la **matière**, puis le **thème** (modification de `js/chrome.js`).
- Fichiers modifiés : `data/config.json`, `data/tables/grandeurs.json`, `js/chrome.js`, `data/changelog.json`, `sw.js`, `README.md`.

### v0.1.43 · 5 décembre 2026
- Les quiz se débloquent avec au moins **80 % de réussite** (`path.passScore` = 0.8).
- Trois nouveaux badges pour le cours Grandeurs : **Grandeurs en herbe** (3 unités), **As des mesures** (5 unités) et **Maître des mesures** (7 unités).
- Fichiers modifiés : `data/config.json`, `js/extra-badges.js`, `data/changelog.json`, `sw.js`, `README.md`.

### v0.1.42 · 5 décembre 2026
- Dans le choix des cours, on choisit d’abord la **matière**, puis le **thème**.
- Ajout des matières Anglais et Mathématiques (6e), et Mathématiques (CM1).
- Le cours Grandeurs devient un thème de la matière Mathématiques (6e).
- Nouveau **tableau des conversions** pour Grandeurs.
- Nouveaux fichiers : `data/tables/grandeurs.json`. Fichiers modifiés : `data/config.json`, `data/changelog.json`, `sw.js`, `README.md`.

### v0.1.41 · 5 décembre 2026
- **Nouveau cours de Grandeurs (6e)** : longueurs, masses, capacités et volumes, durées, périmètre, aire et problèmes type contrôle.
- 7 unités et 120 questions, avec rappels des équivalences et des formules.
- Nouveaux fichiers : `data/decks/6e/maths/grandeurs/01.json` à `07.json`. Fichiers modifiés : `data/config.json`, `data/changelog.json`, `sw.js`, `README.md`.

### v0.1.40 · 5 décembre 2026
- Réorganisation des dossiers de questions par niveau : `6e`, `cm1` et `tous`.
- Mise à jour des chemins dans `data/config.json`.
- Mise à jour du cache dans `sw.js`.

### v0.1.39 · 4 décembre 2026
- **Badges** : les descriptions réapparaissent et les badges ne sont plus cliquables, comme dans la version de production.
- La page des badges conserve la grille et les badges non obtenus grisés.
- Fichier à modifier : `js/ui-screens.js` (fonction `showBadges`).

### v0.1.38 · 4 décembre 2026
- **Badges** : la page des badges retrouve l'affichage de la version de production (grille sur deux colonnes, badges centrés, non obtenus grisés).
- Les styles des badges ne sont plus modifiés par les composants partagés ; les quêtes, objectifs et récompenses conservent leur apparence de la préprod.
- Fichier modifié : `css/components.css`.

### v0.1.37 · 4 décembre 2026
- Le niveau 12 coûte maintenant 500 XP, comme les suivants.
- Profil : l'XP s'affiche dans la barre de niveau, avec le niveau actuel à gauche et le suivant à droite.
- La barre du haut devient verte, et en quittant le profil l'avatar, la barre et le niveau glissent ensemble à leur place.
- Correction d'un blocage de l'application à partir de 2000 XP.

### v0.1.36 · 4 décembre 2026
- Profil : l'expérience s'affiche en une ligne légère (par exemple 1950 / 2460) avec la prochaine étape.
- La barre de niveau et l'avatar glissent vers le profil, et reviennent à leur place en le quittant.
- Le doublon « Points gagnés » est retiré des statistiques.
- Plus d'effet d'étirement quand on défile au bout d'une page.

### v0.1.35 · 4 décembre 2026
- Profil : l'avatar du haut s'agrandit jusqu'à sa place dans le menu profil.
- Barre de niveau réparée : elle ne devient plus une boule blanche.
- Bouton « Reprendre » centré en bas de l'écran.

### v0.1.34 · 4 décembre 2026
- Bouton « Reprendre » sur l'accueil : il ouvre directement la prochaine étape.
- Textes plus courts dans la fenêtre de bienvenue.

### v0.1.33 · 4 décembre 2026
- Petite célébration quand tu passes un niveau.

### v0.1.32 · 4 décembre 2026
- Message encourageant quand tu reviens après une pause.

### v0.1.31 · 4 décembre 2026
- Barre du haut plus légère : le bouton du cours affiche seulement le cercle de progression.

### v0.1.26 · 3 décembre 2026
- **Icône des paramètres** : une vraie roue dentée remplace le tracé qui ressemblait à un soleil.
- **Bonus de connexion** : une fois par jour, une fenêtre propose de récupérer des points (10 le premier jour, jusqu'à 50 le septième, puis le cycle recommence ; on repart de 1 si on saute un jour).
- **Boutons toujours au même endroit** : barre d'actions fixe en bas de l'écran pour le quiz, les leçons et l'écran de fin ; réponses calées en bas de la carte ; place de la correction réservée.
- Nouveaux fichiers : `js/daily.js`, `js/layout.js`. Fichiers modifiés : `js/chrome.js`, `js/profile.js`, `data/config.json` (bloc `layout`), `data/changelog.json`, `sw.js`, `README.md`.

### v0.1.25 · 3 décembre 2026
- Profil refait : bouton crayon sur l'avatar, statistiques détaillées (temps de jeu, temps moyen de réponse…), fenêtre Paramètres, discussion avec le professeur. Nouveaux fichiers `js/profile.js`, `js/stats.js`, `js/chat.js`, `data/changelog.json`.

### v0.1.24 · 3 décembre 2026
- Correction du professeur (conflit de styles avec le reste de l'application) : il est dans une bulle ronde et son commentaire apparaît dans une bulle de BD. Toutes ses classes CSS commencent par `tch`.

### v0.1.23 · 3 décembre 2026
- Retour du professeur flottant sur tous les écrans. Nouveau fichier `js/prof.js`.

### v0.1.22 · 3 décembre 2026
- Fil d'actualité au milieu de la barre du bas. Nouveau fichier `js/feed.js` (remplace `js/inbox.js`).

### v0.1.21 · 3 décembre 2026
- Centre de notifications en panneau latéral. Remplacé par le fil d'actualité en v0.1.22.

### v0.1.20 · 3 décembre 2026
- Notifications en bandeau, fenêtre des nouveautés, points d'alerte, avatar qui gigote, trois personnages à mériter, icônes sobres partout. Nouveaux fichiers `js/icons.js` et `js/notify.js`.

### v0.1.19 · 3 décembre 2026
- Titres des unités khmères harmonisés, icônes du haut harmonisées, quêtes de la semaine et du mois, flamme = série et calendrier. Nouveau fichier `js/monthly.js`.

### v0.1.18 · 3 décembre 2026
- Barre du bas en icônes sobres, bouton du cours avec anneau de progression et menu qui descend. Nouveau fichier `js/chrome.js`.

### v0.1.17 · 3 décembre 2026
- Un seul parcours khmer en 23 chapitres, progression verrouillée, zoom désactivé, rangement du khmer dans `data/khmer/`.

### v0.1.16 · 3 décembre 2026
- Nouveau parcours khmer en 23 chapitres et 57 unités, séries A / O, transcription repensée, leçons réécrites, thèmes de la vie quotidienne jusqu'au business.

### v0.1.15 · 3 décembre 2026
- Premier parcours khmer en 8 thèmes, 32 unités, 1 002 questions, construit d'après le manuel fourni.

### v0.1.14 · 2 décembre 2026
- Barre du haut cliquable (cours, solde, série), troisième planche de personnages à mériter, professeur en bulle de BD.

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
