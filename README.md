# Les révisions d’Anatole

Préproduction v0.1.47 — 17 décembre 2026. Application familiale en HTML, CSS et JavaScript : parcours, leçons, exercices, quêtes, badges et profils stockés dans le navigateur.

## Environnements
- `anatolenak/les-revisions` : production, non modifiée par cette refonte.
- `anatolenak/les-revisions-preprod/main` : préproduction utilisée ici.
- `anatolenak/les-revisions-test` : autre environnement de test.

Conserver le stockage local et les identifiants historiques. Le seuil reste à 80 %, le parcours verrouillé, et `avatarBuilder.unlockAll` à `false`.

## Cours
Les cours d’Histoire, d’Anglais et de Grandeurs en 6e, ainsi que les Mathématiques CM1, restent configurés comme précédemment. Le khmer reste un cours direct de « Pour tous ».

## Bloc khmer refondu
Ce premier bloc comporte quatre chapitres, désormais regroupés en quatre unités, avec 96 questions et dix entraînements :

| Unité | Questions | Entraînements |
|---|---:|---|
| Découvrir le système | 6 | Vérifier les premiers repères |
| Première ligne ក ខ គ ឃ ង | 40 | Lettres et romanisations ; sons et consonnes ; lettres dans les mots ; bilan |
| Premiers signes vocaliques | 30 | Observer et assembler ; écouter ; compléter et comparer |
| Premières phrases guidées | 20 | Repérer et comprendre ; construire et réutiliser |

Huit questions sont des associations de plusieurs paires ; huit autres proposent un repérage dans un mot ou une phrase, et onze une lettre ou un signe manquant. Les 69 questions précédentes sont conservées avec le même identifiant et la même réponse. Les trois unités regroupées ont de nouveaux identifiants : leurs validations ne sont pas héritées des anciennes micro-unités. Points, historique et statistiques des anciennes questions sont conservés. L’introduction garde son identifiant.

Les révisions identiques systématiques sont masquées pour ces unités ; l’introduction n’a pas de coffre. Les reprises de notions sont intégrées aux entraînements suivants. Il n’y a pas encore de planificateur de révision espacée.

Les exercices en contexte sont guidés : reconnaître une lettre connue ou compléter un modèle ne signifie pas que tous les mots affichés sont déjà déchiffrables. Aucun audio de mot ou de phrase n’est synthétisé à partir des lettres.

## Modules et données
- `js/course-loader.js` : chargement et fusion des chapitres, y compris les fragments sans fiche de cours.
- `js/ui.js`, `js/ui-screens.js` : structure partagée des unités et écrans, non modifiée dans cette refonte.
- `js/ui-quiz.js` : intégration des QCM, saisies, tracés, tuiles et associations.
- `js/question-widgets.js` : composants des exercices et audio des leçons.
- `js/matching.js` : associations, correction et contrôle d’écoute des sons.
- `js/khmer-activities.js` : intitulés des entraînements et visibilité des révisions/coffres, limités au parcours khmer.
- `js/word-order.js` : correction des tuiles sans suppression des caractères khmers.
- `js/khmer-audio.js` : lecteur des MP3 ; `js/khmer-table.js` : tableau compact validé.
- `data/decks/tous/khmer/v3/01.json` à `04.json` : chapitres actifs. Les anciens chapitres 01 à 23 et les fragments du dossier `v2` restent conservés, mais ne sont pas chargés.
- `data/khmer/audio-table.json` et `assets/audio/khmer/` : correspondances et enregistrements, inchangés.
- `data/config.json`, `data/changelog.json`, `data/ids.lock.json` : configuration, journal et registre des identifiants.
- `data/lessons/grandeurs.json`, `data/tables/grandeurs.json` : leçons et tableau des conversions de Grandeurs.
- `js/chrome.js`, `store.js`, `quests.js`, `monthly.js`, `extra-badges.js` : navigation, profils, quêtes et badges. Les autres fonctions restent disponibles : récompenses, personnages, mode nuit, professeur, bonus quotidien, calendrier, export/import et historique.

Le découpage partagé des quiz est conservé. Pour ce bloc, l’ordre des questions et les groupes de dix sont contrôlés par les tests afin de correspondre aux entraînements annoncés. Ne pas changer `path.lessonSize` sans adapter ces groupes et leurs tests.

## Associations et tests
Les deux colonnes sont mélangées indépendamment. Cliquer à gauche, puis à droite ; les paires restent modifiables avant validation. Chaque son doit avoir été lancé avec succès. Une panne audio invalide sa paire et permet de réessayer ; quitter ou passer reste possible. Les interactions utilisent des boutons accessibles au clavier, et ne nécessitent pas de glisser-déposer.

Tests : `node tests/matching.mjs`, `node tests/khmer-v3-data.mjs`, `node tests/course-loader.mjs`, `node tests/khmer-activities.mjs` et `node tests/word-order.mjs`. Les tests d’interactions utilisent une interface simulée : ils ne constituent pas une recette navigateur ni une vérification d’affichage mobile. Les enregistrements et les textes restent à relire/écouter par un locuteur compétent.

Le service worker garde un cache isolé par déploiement. Les MP3 ne sont pas tous préchargés ; vérifier séparément l’usage hors ligne sur les navigateurs mobiles. À chaque version, synchroniser README, configuration, journal et service worker. Ne jamais retirer un identifiant publié du registre.

## Sources
Romanisation ONU : https://unstats.un.org/unsd/ungegn/working_groups/wg5/documents/wgrr4khmer.pdf

Phrases guidées, Basic Khmer, Michigan State University : https://openbooks.lib.msu.edu/basickhmer/chapter/verb-to-be-in-khmer/

La référence ONU concerne la romanisation, pas la progression pédagogique.

## Historique
- v0.1.47 : regroupement des unités, associations multiples et exercices en contexte ; tableau et MP3 conservés.
- v0.1.46 : activation des quatre chapitres V2, audio et tuiles ; correction du chargement des fragments.
- v0.1.45 : leçons de Grandeurs et retour du khmer dans le menu.
- v0.1.44 : tableau des conversions et menu matières/thèmes.
- v0.1.43 : seuil de 80 % et badges Grandeurs.

L’historique détaillé antérieur reste dans Git et dans le README précédant la refonte : https://github.com/anatolenak/les-revisions-preprod/blob/e02754dd7c59304dc64b6275080bfa4ee11a46b6/README.md
