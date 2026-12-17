# Refonte khmère — intégration du tableau sonore

## Périmètre
Préproduction uniquement : anatolenak/les-revisions-preprod, branche main. Aucun changement de production, suppression de MP3 ou sauvegarde par branche.

## Lot tableau sonore
- js/khmer-audio.js : lecteur MP3 réutilisable ajouté précédemment.
- js/khmer-table.js : tableau sonore spécialisé, avec écoute et entraînement séparés. Les autres matières gardent leur tableau actuel.
- data/khmer/audio-table.json : correspondances explicites et romanisations du document ONU retenu.
- js/main.js : initialisation du tableau après l’interface.

Le nouveau tableau est une étape intermédiaire. Les 23 anciens fichiers de cours restent chargés. Leur remplacement, les exercices de phrases et la migration de progression ne sont pas encore réalisés. README.md et les métadonnées de version seront actualisés ensemble lors de la livraison cohérente de la refonte. Le lot actuel ne change pas la version déclarée de l’application.

## Sources et limites
Référence : https://unstats.un.org/unsd/ungegn/working_groups/wg5/documents/wgrr4khmer.pdf
Les séries sont nommées â et ô. Les colonnes de romanisation ne sont pas des transcriptions phonétiques françaises. Les combinaisons non données dans le système principal retenu sont conservées sans leur inventer une romanisation ONU. Le caractère ឩ, absent du tableau principal, est explicitement signalé. Les chiffres affichent leur valeur numérique, pas une romanisation attribuée à l’ONU.

Le manifeste contient 121 entrées et 116 associations audio : 33 consonnes, 46 lectures vocaliques, 13 voyelles indépendantes et 24 nombres. Les entrées sans audio sont ឥ et les deux combinaisons ិះ/ឹះ dans chaque série. Les associations reposent sur les noms et la numérotation des fichiers ; une validation à l’écoute reste nécessaire. Les fichiers ne sont ni renommés ni modifiés.

## Entraînement et maîtrise
Le bouton S’entraîner réutilise uniquement les questions actuelles dont le caractère est explicitement associé. Aucun appariement approximatif de voyelle avec un mot contenant ce signe. En attendant les nouvelles questions, certaines cases n’ont pas d’entraînement. Les couleurs reflètent les réponses aux questions associées, pas la qualité de prononciation. Aucun ancien identifiant ni profil n’est effacé.

## Vérifications et limites techniques
Contrôles locaux : structure JSON, unicité des 116 chemins audio et syntaxe JavaScript si Node est disponible. Pas de test navigateur ni d’écoute des MP3 réalisé. Les chemins sont relatifs aux modules pour respecter le sous-répertoire GitHub Pages.
Le cache n’est pas refondu dans ce lot. Prévoir une première ouverture connectée ; aucune disponibilité hors ligne intégrale des MP3 n’est promise. La mise à jour coordonnée du service worker, du README et des versions reste à faire avant la livraison complète.

## Suite
Valider les sons et les interactions sur mobile ; intégrer les exercices de phrases ; rédiger les nouveaux chapitres ; définir une migration de progression ; mettre à jour les références, README, journal et cache.
