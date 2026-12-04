LOT UX GLOBAL — fichiers à uploader
==================================

1) css/ux.css  -> NOUVEAU fichier (design unifié de toutes les pages/menus)
2) js/menus.js -> REMPLACER tout le contenu de l'ancien fichier
3) index.html  -> ajouter une seule ligne dans <head>, juste après :
   <link rel="stylesheet" href="css/style.css">

   Ajouter :
   <link rel="stylesheet" href="css/ux.css">

Puis vider le cache / hard refresh (le service worker peut garder l'ancienne version).

Contenu du zip :
- css/ux.css
- js/menus.js
- README.txt
