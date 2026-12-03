# Les révisions d'Anatole

Application de révision familiale, en français : parcours par unités, leçons à lire, quiz, quêtes, badges, récompenses et plusieurs profils.
Elle est écrite en HTML, CSS et JavaScript (modules ES), sans serveur ni base de données : tout est stocké dans le navigateur de chaque appareil.

**Version actuelle : v0.1.25**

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

- **Profil** (on l'ouvre en touchant l'avatar en haut à gauche) : l'avatar est dans un rond avec un **petit bouton crayon en bas à droite** pour le modifier ; en dessous, le niveau et la barre d'expérience ; en haut à droite, deux boutons : **discuter avec le professeur** et **paramètres**. Plus bas, les **statistiques** : temps de jeu total, temps moyen de réponse, réponse la plus rapide, quiz joués (et durée moyenne), bonnes réponses et taux de réussite, quiz sans faute, série en cours et record, meilleur combo, jours d'entraînement, points gagnés et solde, badges, cours préféré. Les dernières parties ne sont plus listées dans le profil : elles sont dans le fil d'actualité.
- **Temps mesurés** : le temps de jeu est compté quand l'écran est visible et que le doigt a bougé dans la dernière minute (il est enregistré dans le profil, champ `stats`). Le temps de réponse est le temps entre l'affichage d'une question et l'apparition de la correction (les réponses de moins d'un quart de seconde ou de plus de deux minutes sont ignorées). Ces mesures démarrent avec la v0.1.25 : les parties plus anciennes n'ont pas de durée.
- **Paramètres** (petite fenêtre) : interrupteurs **son**, **professeur** et **mode nuit** ; **changer de profil** ; **exporter** et **importer** un profil ; **discuter avec le professeur** ; **journal des mises à jour** (toutes les versions avec leur date, lues dans `data/changelog.json`) ; zone sensible : remettre le profil à zéro ou le supprimer.
- **Discussion avec le professeur** : un petit chatbot qui répond tout seul, sans internet ni service extérieur. Il comprend des mots-clés (« mes stats », « mon temps de jeu », « ma série », « mes points », « mes badges », « une blague », « un mot de khmer », « motivation », « aide », la date…). La conversation (30 derniers messages) est gardée dans le profil. Les réponses se règlent dans `js/chat.js`.
- **Professeur flottant** : son visage est dans une petite **bulle ronde** qui flotte doucement sur tous les écrans et qu'on peut déplacer avec le doigt (sa place est mémorisée pour les écrans à onglets, pour les quiz et leçons, et pour les autres écrans). Un toucher fait apparaître son **commentaire dans une bulle de BD** au-dessus de lui, avec un message lié à l'écran en cours ; un second toucher (ou un toucher sur la bulle) la ferme. S'il est chatouillé trop souvent, il râle. Pendant un quiz, il parle tout seul, commente les bonnes et mauvaises réponses et taquine un peu. On peut le désactiver dans les paramètres. Si l'image de ses expressions (`assets/prof-sheet.png`) est introuvable, une icône prend sa place.
- **Barre du bas** (icônes arrondies, sans texte, 5 onglets) : maison (parcours) · livre ouvert (apprendre) · **cloche : fil d'actualité, au milieu** · quêtes · badges. Le fil est un peu plus large que les autres onglets.
- **Fil d'actualité** : un journal de toute l'activité, du plus récent au plus ancien, groupé par jour, avec l'heure de chaque entrée : quiz terminés avec leur score et les points, badges, niveaux, personnages, récompenses, quêtes, séries et points gagnés. Un badge de couleur indique le score (or = sans faute, vert = 80 % ou plus, orange = 60 % ou plus, gris = moins de 60 %). Un point orange sur l'onglet signale les nouveautés non lues. Le journal est conservé dans le profil (150 entrées au plus).
- **Barre du haut** (icônes sobres et arrondies) : l'avatar ouvre le profil et montre l'expérience ; le **bouton du cours** (icône du cours avec un anneau de progression et le pourcentage) ouvre un menu qui descend pour choisir son cours ; le **cadeau** affiche le solde de récompenses ; la **flamme** affiche la série et ouvre la série, les objectifs de série et le calendrier.
- **Points d'alerte** : un petit point orange apparaît sur Quêtes (quête ou bonus à encaisser), Badges (nouveau badge pas encore vu), le cadeau (récompense devenue accessible), la flamme (objectif de série à récupérer), le fil d'actualité (notification non lue) et l'avatar (nouveau personnage, avec un effet qui gigote). Chaque point s'éteint quand on ouvre l'écran concerné.
- **Notifications** : un bandeau arrondi descend en haut de l'écran quand on débloque un personnage, une récompense, une quête, un badge ou un niveau. Un toucher le ferme ; les suivantes attendent leur tour (3 à l'écran au maximum). Chaque notification importante est aussi gardée dans le fil d'actualité.
- **Nouveautés** : une fenêtre arrondie, au centre de l'écran, avec le numéro de version et la liste des changements, s'affiche une fois par version (bloc `release` de `data/config.json`). Toucher le numéro de version en bas de page la rouvre.
- **Quêtes** : 6 quêtes de la semaine avec un bonus de semaine, et 6 quêtes du mois avec un bonus du mois.
- **Série (flamme)** : jours d'affilée, record, objectifs de série récompensés et calendrier mensuel.
- **Choix du cours** : menu du bouton du cours, qui reste sur l'écran en cours (parcours ou apprendre).
- **Parcours** : chaque catégorie est une unité (leçon à lire, quiz, révision, coffre). Les icônes des ronds sont gravées dans le rond (effet incrusté).
- **Icônes** : les icônes de l'interface sont des tracés SVG sobres (`js/icons.js`). Les emojis qui restent (icônes des unités, des badges…) passent en tons de gris ; les drapeaux gardent leurs couleurs.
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
js/                  ui.js, chrome.js, profile.js, stats.js, chat.js, feed.js, prof.js, icons.js, notify.js, course-loader.js, quests.js, monthly.js, extra-badges.js, decors.js, khmer-decor.js, avatars.js, ...
data/
  config.json        cours, niveaux, réglages du parcours, professeur, nouveautés (release), fichiers de cours, version
  changelog.json     journal des mises à jour affiché dans les paramètres (version, date, changements)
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
  prof-sheet.png     expressions du professeur (3 colonnes × 2 lignes)
  avatars/           planches de personnages (sheet-1.png à sheet-5.png)
```

`js/chrome.js` construit la barre du bas (avec le fil au milieu), les boutons du haut, les points d'alerte et le menu qui descend, et lance le professeur et le profil. `js/profile.js` remplace l'affichage de l'écran du profil (l'ancien contenu reste dans la page, masqué, pour que `js/ui.js` continue de fonctionner) ; il gère aussi la fenêtre des paramètres. `js/stats.js` mesure le temps de jeu et le temps de réponse et calcule les statistiques. `js/chat.js` contient le chatbot. `js/prof.js` gère le professeur flottant (toutes ses classes CSS commencent par `tch`). `js/feed.js` crée l'écran du fil d'actualité. `js/notify.js` gère les bandeaux de notification et la fenêtre des nouveautés. `js/icons.js` contient les icônes.

## Réglages utiles

- **Journal des mises à jour** : `data/changelog.json` (une entrée par version : `version`, `date` ou `null` si inconnue, `items`). À compléter à chaque version, en même temps que ce fichier et que `release` dans `data/config.json`.
- **Professeur** : bloc `professor` de `data/config.json` : `idleMin` et `idleMax` (secondes entre deux remarques spontanées pendant un quiz), `reactChance` (probabilité de commenter une réponse), `size`, `zoom` et `faceY` (taille de la bulle ronde et cadrage du visage). Les phrases se trouvent dans `js/prof.js`.
- **Nouveautés** : bloc `release` de `data/config.json` (`version`, `date`, `title`, `items`). Changer `version` fait réapparaître la fenêtre une fois. Le champ `news` est laissé vide.
- **Journal du fil** : taille maximale `MAX` et nombre d'anciens quiz repris `OLD` en haut de `js/feed.js`.
- **Verrouillage du parcours** : `path.locked` (`true` = unités dans l'ordre, `false` = tout ouvert pour tester).
- **Ajouter un cours en un seul fichier** : le décrire comme `data/khmer/course.json` puis l'ajouter à `courseFiles`.
- **Quêtes de la semaine et objectifs de série** : `QUESTS` et `GOALS` dans `js/quests.js`. **Quêtes du mois** : `MONTHLY` et `MONTH_BONUS` dans `js/monthly.js`.
- **Personnages** : dans `data/avatars.json`, `lvl` = niveau de déblocage ; `need` = `{ "deck": "khmer", "units": 2 }`, `{ "perfect": 10 }` ou `{ "points": 10000 }` ; `hint` = texte du cadenas. `sheet` = numéro de planche en partant de 0 (4 = `sheet-5.png`).
- **Décor d'un cours** : champ `decor`. **Icônes** : constante `P` de `js/icons.js` ; onglets du bas dans `TABS` de `js/chrome.js`.

## Mise en ligne

L'application est publiée avec GitHub Pages :

- `les-revisions` : version de production.
- `les-revisions-test` : version de test.

À chaque mise à jour, on remplace uniquement les fichiers concernés. L'adresse publique ne change pas, ce qui préserve les profils enregistrés sur chaque appareil.

Règles à respecter :

- Ne jamais supprimer un identifiant dans `data/ids.lock.json` : la progression des enfants en dépend.
- Le paramètre `unlockAll` de `data/config.json` doit rester à `false` pour appliquer les conditions de déblocage.

## Historique des versions

Les anciennes versions 1.x ont été renumérotées en 0.1.x. Les dates ne sont indiquées que lorsqu'elles sont connues. Le détail de chaque version est aussi consultable dans l'application (Profil, Paramètres, Journal des mises à jour).

### v0.1.25 · 3 décembre 2026
- **Profil refait** : le grand bandeau vert disparaît. Un petit bouton crayon, en bas à droite de l'avatar, permet de le modifier. Le niveau et l'expérience restent sous l'avatar.
- **Statistiques détaillées** : temps de jeu total, temps moyen de réponse, réponse la plus rapide, quiz joués, bonnes réponses et taux de réussite, quiz sans faute, série, meilleur combo, jours d'entraînement, points, badges, cours préféré. Les dernières parties sont retirées du profil (elles sont dans le fil d'actualité).
- **Paramètres** (petite fenêtre) : son, professeur, mode nuit, changer de profil, exporter et importer, journal des mises à jour avec leurs dates, remise à zéro et suppression du profil.
- **Discussion avec le professeur** : chatbot local (stats, série, points, blagues, mots de khmer, motivation, aide).
- Nouveaux fichiers : `js/profile.js`, `js/stats.js`, `js/chat.js`, `data/changelog.json`. Fichiers modifiés : `js/chrome.js`, `data/config.json`, `sw.js`, `README.md`.

### v0.1.24 · 3 décembre 2026
- Correction du professeur (conflit de styles avec le reste de l'application) : il est dans une bulle ronde et son commentaire apparaît dans une bulle de BD. Toutes ses classes CSS commencent par `tch`.

### v0.1.23 · 3 décembre 2026
- Retour du professeur flottant sur tous les écrans (déplaçable, messages adaptés à chaque écran, remarques spontanées et réactions pendant les quiz). Nouveau fichier `js/prof.js`.

### v0.1.22 · 3 décembre 2026
- Fil d'actualité au milieu de la barre du bas : journal de toute l'activité groupé par jour et avec l'heure. Nouveau fichier `js/feed.js` (remplace `js/inbox.js`).

### v0.1.21 · 3 décembre 2026
- Centre de notifications : cloche en haut à droite, panneau qui glisse depuis la droite. Remplacé par le fil d'actualité en v0.1.22.

### v0.1.20 · 3 décembre 2026
- Notifications en bandeau, fenêtre des nouveautés, points d'alerte à la place des compteurs, avatar qui gigote, trois personnages à mériter (Maître des quiz, Légende, Géant vert), icônes sobres partout et gravées dans les ronds du parcours. Nouveaux fichiers `js/icons.js` et `js/notify.js`.

### v0.1.19 · 3 décembre 2026
- Titres des unités khmères harmonisés (« Voyelles : ◌ា à ◌ឿ »…), icônes du haut harmonisées, onglet Quêtes (semaine et mois), flamme = série, objectifs de série et calendrier. Nouveau fichier `js/monthly.js`.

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
