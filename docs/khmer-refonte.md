# Refonte du parcours khmer

## Perimetre

Travail uniquement dans anatolenak/les-revisions-preprod. Ne pas modifier la production, supprimer les MP3 ou creer une branche de sauvegarde.

## Etat de cette premiere etape

Le module js/khmer-audio.js est ajoute comme composant reutilisable. Il n'est pas encore importe par l'application : le tableau et le parcours actifs sont inchanges. Aucun deploiement fonctionnel de la refonte n'est annonce a cette etape.

Le lecteur accepte les MP3 du repertoire assets/audio/khmer/ et utilise import.meta.url pour respecter le sous-repertoire GitHub Pages. Une nouvelle lecture arrete la precedente. La fin de lecture nettoie l'etat visuel. Un changement d'onglet ou la fermeture de page arrete la lecture. Les erreurs peuvent etre affichees par le composant appelant via onError.

API : playRecording(path, { button, onError }), stopRecording(), recordingUrl(path), isRecordingPlaying(). playRecording doit etre appele depuis une action explicite de l'utilisateur. Le bouton fourni doit etre reserve a l'ecoute : aria-pressed indique son etat actif.

## Decisions retenues

- Noms visibles : serie a circonflexe et serie o circonflexe, avec les caracteres exacts dans les donnees finales.
- Reference de romanisation : https://unstats.un.org/unsd/ungegn/working_groups/wg5/documents/wgrr4khmer.pdf
- La reference ONU concerne les noms geographiques, pas un programme complet de grammaire.
- Conserver les combinaisons i + reahmuk et y + reahmuk sans les qualifier d'obsoletes. Ne pas inventer leur audio.
- Ne pas fabriquer de phrases audio en concatenant les sons de lettres.
- Associer explicitement chaque caractere a son fichier, sans deduire la correspondance d'un indice de tableau.
- Format prevu : lecon, entrainement, quiz, revision et recompense ; seuil de reussite de 80 %.
- Prevoir un exercice a tuiles avec identifiants distincts pour les mots repetes, retrait par clic et plusieurs solutions si necessaire.
- Ne pas reutiliser les identifiants des anciennes questions pour des questions differentes. Ne pas supprimer data/ids.lock.json.

## Etapes restantes

1. Verifier toutes les correspondances caractere-MP3, notamment les voyelles independantes et les chiffres.
2. Reviser les donnees du tableau selon la reference ONU et integrer le lecteur. Separer ecoute et entrainement.
3. Ajouter le moteur de reconstruction de phrases et ses tests.
4. Rediger puis valider les nouveaux cours avant de remplacer le chargement de l'ancien parcours.
5. Definir la migration de progression khmere sans effacer les autres matieres.
6. Mettre a jour ensemble README.md, data/changelog.json, data/config.json et sw.js lors de l'activation d'une version fonctionnelle.

## Verification

Le code doit encore etre teste dans un navigateur, notamment sur mobile, pour la lecture, les erreurs, les clics rapides et les chemins GitHub Pages. La presence du module ne constitue pas un test de bout en bout.
