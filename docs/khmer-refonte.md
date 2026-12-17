# Refonte khmère — tableau sonore compact

## Périmètre
Préproduction uniquement, branche main de anatolenak/les-revisions-preprod. Aucun changement de production, de MP3, de profil ou de questions.

## Présentation
Disposition inspirée de https://ecolekhmereparis.fr/alphabet-khmer/ : consonnes en cinq colonnes, lignes Gutturales, Palatales, Rétroflexes, Dentales, Labiales, Semi-voyelles et Divers. Les deux dernières lignes gardent une case vide en fin de ligne. Cartes bleues pour â et rouges pour ô. Deux sélecteurs colorés permettent de basculer entre les lectures des voyelles. Les voyelles indépendantes et les nombres restent accessibles en dessous.

Les cartes affichent uniquement le caractère et sa romanisation ou sa valeur numérique. Pas de libellé de série visible, de texte Écouter, de mention de romanisation absente ou de bouton S’entraîner. Une romanisation absente reste vide. Les fichiers absents gardent une carte désactivée. Les libellés accessibles restent présents pour les lecteurs d’écran. Les couleurs sont désormais liées aux séries, jamais aux scores. Les exercices et leur progression restent conservés dans le reste de l’application.

## Données
Le manifeste data/khmer/audio-table.json est inchangé : 121 entrées dont 116 associations audio. Les noms et les numérotations ont servi à établir les correspondances ; une validation à l’écoute reste nécessaire. Les romanisations renseignées suivent le système ONU retenu, pas la transcription simplifiée du site de référence visuelle.
Source de romanisation : https://unstats.un.org/unsd/ungegn/working_groups/wg5/documents/wgrr4khmer.pdf

## Fichiers
js/khmer-table.js remplace uniquement la présentation du tableau khmer. js/khmer-audio.js et js/main.js restent inchangés. Le parcours ancien n’est pas encore remplacé. Les exercices de phrases, la migration du parcours, la mise à jour coordonnée README/version/journal/cache restent à réaliser.

## Vérification
Syntaxe JavaScript vérifiée localement avec Node ; pas de test visuel navigateur ni de test des sons sur mobile. L’intégration du cache hors ligne des MP3 n’est pas garantie dans ce lot.
