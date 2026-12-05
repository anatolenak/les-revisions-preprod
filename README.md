# Les révisions d'Anatole

Application de révision familiale, en français : parcours par unités, leçons à lire, quiz, quêtes, badges, récompenses et plusieurs profils.
Elle est écrite en HTML, CSS et JavaScript (modules ES), sans serveur ni base de données : tout est stocké dans le navigateur de chaque appareil.

**Version actuelle : v0.1.41**

## Contenu

| Public | Cours | Détail |
|---|---|---|
| 6e | Histoire | Ur, l'Égypte, les pyramides, les premières écritures, chronologie |
| 6e | Anglais | La chambre de Julie, les loisirs, le présent simple, les routines, Thanksgiving |
| 6e | Grandeurs | Longueurs, masses, capacités, durées, périmètre, aire, problèmes type contrôle (7 unités, 120 questions) |
| CM1 | Mathématiques | Nombres, calcul, fractions, décimaux, grandeurs, géométrie, problèmes |
| Pour tous | Khmer | 23 chapitres, 57 unités, 1 696 questions |

### Le cours de grandeurs (6e)

Sept unités pour préparer un contrôle de mathématiques, du plus simple au plus avancé : **longueurs**, **masses**, **capacités et volumes**, **durées**, **périmètre**, **aire**, puis **problèmes type contrôle** qui mélangent toutes les notions. Les questions rappellent les équivalences utiles (1 km = 1 000 m, 1 kg = 1 000 g, 1 L = 100 cL = 1 000 mL, 1 h = 60 min…) et les formules (périmètre du carré 4 × côté, du rectangle 2 × (longueur + largeur), aire du carré côté × côté, du rectangle longueur × largeur).

| Unité | Questions |
|---|---:|
| Longueurs | 20 |
| Masses | 15 |
| Capacités et volumes | 15 |
| Durées | 15 |
| Périmètre | 20 |
| Aire | 20 |
| Problèmes type contrôle | 15 |

Les fichiers sont dans `data/decks/6e/maths/grandeurs/` (`01.json` à `07.json`). Les réponses numériques s'écrivent avec un point ou une virgule décimale.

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

- **Bonus de connexion** : à la première ouverture du parcours de la journée, une fenêtre propose un bonus à récupérer (il n'est pas encaissé automatiquement). Il augmente chaque jour de connexion consécutif : 10, 15, 20, 25, 30, 40 puis 50 points au 7e jour, puis le cycle recommence. Si on saute un jour, on repart du jour 1. « Plus tard » ferme la fenêtre jusqu'à la prochaine ouverture de l'application. Le bonus ne dépend pas de la série d'entraînement (flamme) : il suffit d'ouvrir l'application. Il est noté dans le fil d'actualité. Il est enregistré dans le profil (champs `daily` et `lastDaily`).
- **Boutons toujours au même endroit** : les boutons d'action du quiz (Passer, Vérifier, Continuer), des leçons (Précédent, Suivant) et de l'écran de fin sont dans une barre fixe en bas de l'écran. Pendant un quiz, les réponses sont calées en bas de la carte et la place du message de correction est réservée : la longueur du texte ne déplace plus rien. Réglage : `layout.fixedActions` dans `data/config.json` (`false` = ancien comportement).
- **Profil** (on l'ouvre en touchant l'avatar en haut à gauche) : l'avatar est dans un rond avec un **petit bouton crayon en bas à droite** pour le modifier ; en dessous, le niveau et la barre d'expérience ; en haut à droite, deux boutons : **discuter avec le professeur** et **paramètres** (roue dentée). Plus bas, les **statistiques** : temps de jeu total, temps moyen de réponse, réponse la plus rapide, quiz joués (et durée moyenne), bonnes réponses et taux de réussite, quiz sans faute, série en cours et record, meilleur combo, jours d'entraînement, points gagnés et solde, badges, cours préféré. Les dernières parties sont dans le fil d'actualité.
- **Temps mesurés** : le temps de jeu est compté quand l'écran est visible et que le doigt a bougé dans la dernière minute (enregistré dans le profil, champ `stats`). Le temps de réponse est le temps entre l'affichage d'une question et l'apparition de la correction (les réponses de moins d'un quart de seconde ou de plus de deux minutes sont ignorées). Ces mesures démarrent avec la v0.1.25.
- **Paramètres** (petite fenêtre) : interrupteurs **son**, **professeur** et **mode nuit** ; **changer de profil** ; **exporter** et **importer** un profil ; **discuter avec le professeur** ; **journal des mises à jour** (toutes les versions avec leur date, lues dans `data/changelog.json`) ; zone sensible : remettre le profil à zéro ou le supprimer.
- **Discussion avec le professeur** : un petit chatbot qui répond tout seul, sans internet ni service extérieur, à partir de mots-clés (« mes stats », « mon temps de jeu », « ma série », « une blague », « un mot de khmer », « motivation », « aide »…). La conversation (30 derniers messages) est gardée dans le profil. Les réponses se règlent dans `js/chat.js`.
- **Professeur flottant** : son visage est dans une petite **bulle ronde** qui flotte sur tous les écrans et qu'on peut déplacer avec le doigt. Un toucher fait apparaître son **commentaire dans une bulle de BD**, avec un message lié à l'écran en cours ; un second toucher (ou un toucher sur la bulle) la ferme. Pendant un quiz, il parle tout seul, commente les réponses et taquine un peu. On peut le désactiver dans les paramètres.
- **Barre du bas** (icônes arrondies, sans texte, 5 onglets) : maison (parcours) · livre ouvert (apprendre) · **cloche : fil d'actualité, au milieu** · quêtes · badges.
- **Fil d'actualité** : un journal de toute l'activité, du plus récent au plus ancien, groupé par jour, avec l'heure de chaque entrée : quiz terminés avec leur score et les points, badges, niveaux, personnages, récompenses, quêtes, séries, points gagnés et bonus de connexion. Un badge de couleur indique le score (or = sans faute, vert = 80 % ou plus, orange = 60 % ou plus, gris = moins de 60 %). Un point orange sur l'onglet signale les nouveautés non lues. Le journal est conservé dans le profil (150 entrées au plus).
- **Barre du haut** (icônes sobres et arrondies) : l'avatar ouvre le profil et montre l'expérience ; le **bouton du cours** (icône du cours avec un anneau de progression et le pourcentage) ouvre un menu qui descend pour choisir son cours ; le **cadeau** affiche le solde de récompenses ; la **flamme** affiche la série et ouvre la série, les objectifs de série et le calendrier.
- **Points d'alerte** : un petit point orange apparaît sur Quêtes (quête ou bonus à encaisser), Badges (nouveau badge pas encore vu), le cadeau (récompense devenue accessible), la flamme (objectif de série à récupérer), le fil d'actualité (notification non lue) et l'avatar (nouveau personnage, avec un effet qui gigote).
- **Notifications** : un bandeau arrondi descend en haut de l'écran quand on débloque un personnage, une récompense, une quête, un badge ou un niveau. Chaque notification importante est aussi gardée dans le fil d'actualité.
- **Nouveautés** : une fenêtre arrondie, au centre de l'écran, avec le numéro de version et la liste des changements, s'affiche une fois par version (bloc `release` de `data/config.json`). Toucher le numéro de version en bas de page la rouvre.
- **Quêtes** : 6 quêtes de la semaine avec un bonus de semaine, et 6 quêtes du mois avec un bonus du mois.
- **Série (flamme)** : jours d'affilée, record, objectifs de série récompensés et calendrier mensuel.
- **Choix du cours** : menu du bouton du cours, qui reste sur l'écran en cours (parcours ou apprendre).
- **Parcours** : chaque catégorie est une unité (leçon à lire, quiz, révision, coffre). Les icônes des ronds sont gravées dans le rond (effet incrusté).
- **Icônes** : les icônes de l'interface sont des tracés SVG sobres (`js/icons.js`). Les emojis qui restent passent en tons de gris ; les drapeaux gardent leurs couleurs.
- **Badges** : ceux de `data/badges.json` plus 22 badges supplémentaires définis dans `js/extra-badges.js`.
- **Zoom** : pincement et double toucher désactivés (`lockZoom` dans `js/ui.js`).
- **Personnages** : 26 personnages. 17 se débloquent par niveau (niveau 1 à 54), 9 se gagnent autrement :

| Personnage | Condition |
|---|---|
| Roi singe | Terminer les 2 premières unités de khmer |
| Apsara | Terminer tout le parcours khmer (23 chapitres) |
| Momie | Terminer la 1re unité d'histoire |
| Sphinx | Terminer le parcours d'histoire |
| Soldat anglais | Terminer la 1re unité d'anglais |
| Reine | Terminer le parcours d'anglais |
| Maître des quiz | Réussir 10 quiz sans faute (8 questions ou plus) |
| Légende | Réussir 20 quiz sans faute (8 questions ou plus) |
| Géant vert | Atteindre 10 000 points |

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
  khmer/
assets/
  hero.jpg
  prof-sheet.png
  avatars/
```

`js/chrome.js` construit la barre du bas (avec le fil au milieu), les boutons du haut, les points d'alerte et le menu qui descend, et lance les autres modules : le professeur (`js/prof.js`), le profil (`js/profile.js`), la mise en page des boutons (`js/layout.js`) et le bonus de connexion (`js/daily.js`). `js/stats.js` mesure le temps de jeu et de réponse. `js/chat.js` contient le chatbot. `js/feed.js` crée l'écran du fil d'actualité. `js/notify.js` gère les bandeaux de notification et la fenêtre des nouveautés. `js/icons.js` contient les icônes.

## Réglages utiles

- **Bonus de connexion** : paliers `LADDER` en haut de `js/daily.js` (10, 15, 20, 25, 30, 40, 50).
- **Mise en page des boutons** : `layout.fixedActions` dans `data/config.json`.
- **Journal des mises à jour** : `data/changelog.json` (une entrée par version : `version`, `date` ou `null` si inconnue, `items`). À compléter à chaque version, en même temps que `release` dans `data/config.json`, `sw.js` (constante `VERSION`) et `README.md`.
- **Professeur** : bloc `professor` de `data/config.json` : `idleMin` et `idleMax`, `reactChance`, `size`, `zoom` et `faceY`. Les phrases se trouvent dans `js/prof.js`.
- **Nouveautés** : bloc `release` de `data/config.json`. Changer `version` fait réapparaître la fenêtre une fois. Le champ `news` est laissé vide.
- **Journal du fil** : taille maximale `MAX` et nombre d'anciens quiz repris `OLD` en haut de `js/feed.js`.
- **Verrouillage du parcours** : `path.locked` (`true` = unités dans l'ordre, `false` = tout ouvert pour tester).
- **Ajouter un cours** : décrire le cours dans le tableau `decks` de `data/config.json` (`files` relatifs à `data/decks/`, `level`, `categories`), ou en un seul fichier comme `data/khmer/course.json` puis l'ajouter à `courseFiles`.
- **Quêtes de la semaine et objectifs de série** : `QUESTS` et `GOALS` dans `js/quests.js`. **Quêtes du mois** : `MONTHLY` et `MONTH_BONUS` dans `js/monthly.js`.
- **Personnages** : dans `data/avatars.json`, `lvl` = niveau de déblocage ; `need` = `{ "deck": "khmer", "units": 2 }`, `{ "perfect": 10 }` ou `{ "points": 10000 }` ; `hint` = texte du cadenas. `sheet` = numéro de planche en partant de 0 (4 = `sheet-5.png`).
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

Les anciennes versions 1.x ont été renumérotées en 0.1.x. Les dates ne sont indiquées que lorsqu'elles sont connues. Le détail de chaque version est aussi consultable dans l'application (Profil, Paramètres, Journal des mises à jour).

### v0.1.41 · 5 décembre 2026
- **Nouveau cours de Grandeurs (6e)** : longueurs, masses, capacités et volumes, durées, périmètre, aire et problèmes type contrôle.
- 7 unités et 120 questions, avec rappels des équivalences et des formules.
- Nouveaux fichiers : `data/decks/6e/maths/grandeurs/01.json` à `07.json`. Fichiers modifiés : `data/config.json`, `data/changelog.json`, `sw.js`, `README.md`.

### v0.1.40 · 5 décembre 2026
- Réorganisation des dossiers de questions par niveau : `6e`, `cm1` et `tous`.
- Mise à jour des chemins dans `data/config.json`.
- Mise à jour du cache dans `sw.js`.

### v0.1.39 · 5 décembre 2026
- **Badges** : les descriptions réapparaissent et les badges ne sont plus cliquables, comme dans la version de production.
- La page des badges conserve la grille et les badges non obtenus grisés.
- Fichier à modifier : `js/ui-screens.js` (fonction `showBadges`).

### v0.1.38 · 5 décembre 2026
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
