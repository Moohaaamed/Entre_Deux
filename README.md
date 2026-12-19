# ENTRE-DEUX - Casablanca-Settat

Atlas de data storytelling en français. Le RAR contient les six sources de données de référence. Les HTML collés fournissent le design des pages ; le ZIP Stitch apporte le code de référence de l'accueil et ses images. Les sources originales sont conservées dans `sources/archive-data/` et `sources/originales/`.

## Lancer le site

Ouvrir `index.html` dans un navigateur moderne. Les mises en page utilisent Tailwind et les polices Google via CDN : une connexion Internet est nécessaire pour obtenir le rendu complet. Les images de la carte et de la page d'accueil sont locales dans `assets/images/`.

La carte d'accueil reprend le fond géographique du ZIP et place neuf repères interactifs sur Casablanca, Mohammedia, Benslimane, Médiouna, Nouaceur, Berrechid, Settat, El Jadida et Sidi Bennour. Chaque repère affiche une fiche de territoire. Le ZIP original est conservé dans `sources/stitch-reference/`.

La Méthodologie et la Vue transversale sont deux pages communes au site, reliées depuis le même menu global. Depuis l'accueil, le lien Méthodologie ouvre la même page de référence que depuis les rubriques. Urbanisation garde son emplacement 02 et son statut "En cours de finalisation" ; les graphiques sur les milieux déjà présents dans Démographie y restent.

## Sources et données

Les six HTML du RAR sont conservés sans modification dans `sources/archive-data/` et `sources/originales/`. Les déclarations de données principales extraites pour le contrôle se trouvent dans `data/`. Les pages de rubrique utilisent les gabarits fournis avec leurs graphiques, tableaux, avertissements et interactions ; `sections/<partie>/content.html` conserve aussi la page source complète extraite de l'archive.

Avant toute modification, comparer les valeurs au HTML du RAR et préserver les unités, années, territoires, populations cibles, sources et valeurs absentes. Une valeur absente reste "non disponible" ; elle ne devient pas zéro. Pour l'Éducation, les lignes `C_RAW` et la transformation d'origine sont conservées dans `data/education.js` et `sections/education/prepare.js`.

## Urbanisation

Lorsque les données validées seront disponibles :

1. Remplacer le panneau d'attente de `sections/urbanisation/index.html`.
2. Ajouter et archiver les sources, puis documenter les données et le rendu.
3. Indiquer pour chaque graphique l'année, le territoire, la population cible, l'unité, l'échelle géographique, la source et ses limites.
4. Ne pas déplacer ici les graphiques d'urbanisation présents dans le gabarit Démographie.

## Organisation

- `index.html` : accueil et parcours des sept parties.
- `sections/` : six rubriques, la page Urbanisation en attente et les pages sources de référence.
- `data/` : déclarations principales extraites pour le contrôle.
- `assets/` : styles, scripts et images locales.
- `assets/i18n/` : catalogues de traduction hors ligne FR → EN et FR → AR.
- `sources/templates/` : gabarits HTML de référence.
- `sources/stitch-reference/` : code et images du ZIP Stitch.
- `methodologie.html`, `transversal.html` : pages éditoriales communes et reliées au menu global.
- `CONTROLE.md` : tableau de contrôle et points à valider.
- `tools/build_i18n.py` : régénération des catalogues avec `DEEPL_AUTH_KEY` défini dans l'environnement local ; la clé n'est jamais inscrite dans le dépôt.
