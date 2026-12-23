# ENTRE-DEUX - Atlas territorial Casablanca-Settat

Site de data storytelling sur les disparit?s territoriales de Casablanca-Settat. Le site est statique et peut ?tre publi? avec GitHub Pages.

## Lancer le site en local

? la racine du d?p?t, lancer un serveur statique :

```powershell
py -m http.server 5500
```

Ouvrir ensuite `http://127.0.0.1:5500/`. Un serveur local est recommand? : la page Film int?gre un lecteur dans une iframe et la traduction doit pouvoir acc?der au document de ce lecteur sur la m?me origine.

Le rendu complet utilise Tailwind et des polices charg?es depuis Google Fonts. Une connexion Internet est n?cessaire pour ces ressources externes. Les photographies, cartes, pages et donn?es sont stock?es dans le d?p?t.

## Pages du site

- `index.html` : accueil, carte des neuf territoires, parcours des sept dimensions et comparateur.
- `sections/demographie/` : d?mographie et graphiques urbains/ruraux conserv?s ? la demande de l'utilisateur.
- `sections/urbanisation/` : page autonome construite avec le gabarit fourni et les donn?es RGPH 2014/2024.
- `sections/menages/`, `education/`, `sante/`, `travail/`, `conditions/` : chapitres de l'atlas.
- `sections/film/` : page de pr?sentation, lecteur documentaire interactif de deux minutes, guide des sept s?quences et rep?res de l'?tude.
- `methodologie.html` et `transversal.html` : pages communes de m?thodologie et de lecture transversale.

Les pages de chapitre partagent la navigation, le pied de page, les polices et le changement de langue. Le menu Film est disponible depuis l'accueil et les autres pages.

## Organisation

- `sections/<chapitre>/index.html` : page publi?e du chapitre.
- `sections/film/player/` : sortie statique du lecteur React/Vite, servie par GitHub Pages et int?gr?e dans `sections/film/index.html`.
- `film-player-src/` : code source du lecteur, ses m?dias, donn?es et configuration de build. `node_modules/` est ignor? par Git.
- `data/` : d?clarations de donn?es externalis?es pour les chapitres et leur documentation.
- `assets/css/`, `assets/js/`, `assets/images/`, `assets/i18n/` : styles, interactions partag?es, m?dias de l'atlas et catalogues hors ligne.
- `sources/archive-data/` : fichiers de donn?es d'origine et rapports de r?f?rence, dont le rapport ?ducation qui documente la comparaison r?gionale 2014?2024.
- `sources/originales/` : HTML auteur conserv?s pour r?f?rence.
- `sources/templates/` : gabarits fournis pour les pages.
- `sources/stitch-reference/` : r?f?rence Stitch conserv?e avec le d?p?t.
- `tools/build_i18n.py` : g?n?ration des catalogues de langue.
- `CONTROLE.md` : p?rim?tres, sources et points d'attention ?ditoriaux.

## Navigation et libell?s des chapitres

Les pages publi?es sont des fichiers HTML statiques. Les en-t?tes et les liens de pied de page sont donc pr?sents dans chaque page. Apr?s un changement de nom ou d'ordre, garder synchronis?s `index.html`, `methodologie.html`, `transversal.html`, les chapitres dans `sections/` et leurs copies dans `sources/templates/`. Les pages de r?f?rence Stitch suivent aussi l'accueil.

Ordre de r?f?rence : 01 D?mographie, 02 Urbanisation, 03 M?nages, 04 ?ducation, 05 Sant?, 06 March? du travail, 07 Conditions de vie. La D?mographie et l'Urbanisation ont chacune leur propre carte et leur propre page. Les HTML de `sources/originales/` et `sources/archive-data/` sont des archives de r?f?rence, pas des pages publi?es.

## Recompiler le lecteur Film

Depuis `film-player-src/` :

```powershell
npm ci
npm run build
```

Vite ?crit les fichiers statiques dans `sections/film/player/`. Ces fichiers de production doivent rester dans le d?p?t pour que GitHub Pages serve le lecteur. Les m?dias source demeurent dans `film-player-src/src/assets/images/`.

Le lecteur anime sept s?quences, permet la navigation par chapitre et propose l'export MP4 depuis les navigateurs compatibles. L'archive fournie ne contenait pas de fichier MP4 pr?-rendu.

## Traductions

Le fran?ais est la langue source. `assets/i18n/en.json` et `ar.json` contiennent les correspondances hors ligne utilis?es par le commutateur FR / EN / AR. Le g?n?rateur prend en compte les pages HTML et les textes de l'interface React du lecteur.

Pour r?g?n?rer les catalogues, d?finir `DEEPL_AUTH_KEY` dans l'environnement local puis lancer :

```powershell
python tools/build_i18n.py
```

La cl? API n'est jamais ?crite dans les fichiers du d?p?t. La traduction au runtime fonctionne sans appel ? l'API.

## Donn?es et prudence de lecture

Les donn?es sont rattach?es ? leur source, p?riode, territoire, population cible et unit?. Distinguer les recensements, enqu?tes, estimations et projections. Une valeur absente reste indisponible et ne devient pas z?ro. Le milieu urbain/rural est une cat?gorie statistique et administrative ; il ne mesure pas directement l'artificialisation des sols.
