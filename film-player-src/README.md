# ENTRE-DEUX - Lecteur documentaire

Application React/Vite embarqu?e dans `sections/film/index.html`. Le lecteur est servi sur la m?me origine que l'atlas afin que le commutateur FR / EN / AR puisse aussi traduire ses commandes, chapitres et textes de sc?ne.

## Build

```powershell
npm ci
npm run build
```

Vite produit le lecteur statique dans `../sections/film/player/`. Ce dossier est le build publi? par GitHub Pages, pas un cache de d?veloppement. Conserver les fichiers source ici et r?g?n?rer le build apr?s toute modification des sc?nes, des donn?es ou du style.

Le lecteur comprend sept s?quences anim?es, audio g?n?r? dans le navigateur, commandes de lecture, raccourcis, panneau des sources et export MP4 WebCodecs pour les navigateurs compatibles. Aucun fichier MP4 pr?-rendu n'est fourni dans l'archive d'origine.
