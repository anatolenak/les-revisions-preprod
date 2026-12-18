# Configuration de presentation khmere

- `js/khmer-ui-config.js` est la reference des tailles, couleurs clair/sombre,
  espacements, reperes et contextes d'aide. Aucun texte de reponse n'y figure.
- `js/khmer-ui.js` applique cette configuration aux lecons et quiz. Le classement
  des consonnes est lu dans `data/khmer/audio-table.json`, sans recopier la liste.
- `css/khmer.css` conserve le chargement de police et ses regles de rendu.
- Le tableau valide reste exclu des nouveaux selecteurs.

Les signes des lecons et des modeles guides sont agrandis. Les lettres des choix
et associations sont agrandies sans agrandir les boutons audio ou le francais.
Les mots longs restent plus petits que les signes isoles.
Les modeles de saisie utilisent seulement les signes deja presents dans la
consigne : jamais `orders`, `show` ou une reponse cachee.
La serie d'une voyelle depend du contexte ; une voyelle seule reste neutre si
la serie n'est pas connue. Les groupes complexes et modificateurs restent neutres.

Les aides colorees sont actives dans les lecons et modeles guides. Les choix et
associations d'evaluation restent neutres. Les etats correct/incorrect gardent
leurs couleurs et leur logique. Les marqueurs a/o sont affiches comme â/ô et
la serie figure aussi dans les libelles accessibles des lettres de lecon.

Le module est charge par l'import existant de `khmer-writing.js`, sans nouvelle
requete de configuration. Le manifeste ne sert qu'au classement : son echec
laisse les signes neutres sans bloquer la saisie ou les exercices.
Le score, les MP3, les questions et les reponses ne sont pas modifies.

Recette requise sur iPhone/ordinateur : taille des lettres, voyelles composees,
clavier ouvert, assos audio sans indice, marqueurs et mode sombre. Le CSS de
transition historique et la police du canvas restent a centraliser separement.
