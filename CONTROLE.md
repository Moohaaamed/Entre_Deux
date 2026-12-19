# Tableau de contrôle

| Partie | Éléments repris | Écarts ou incohérences signalés |
|---|---|---|
| Démographie | Modèle de page fourni appliqué ; trajectoires des neuf préfectures/provinces, données par milieu, comparaisons avec projection, sources et avertissements ; constantes principales séparées dans `data/demographie.js`. | La source regroupe démographie et éléments d’urbanisation. À la demande de l’utilisateur, ses graphiques d’urbanisation restent dans Démographie ; la partie 02 dédiée demeure en attente. Le comparateur Lyon et les références d’échelle de la page source sont conservés tels quels. |
| Urbanisation | Question, place 02 dans la navigation, statut « En cours de finalisation » et emplacement de données. | Aucune donnée ni aucun graphique n’a été ajouté à cette page dédiée. Les éléments déjà présents dans la source démographique restent dans cette source, conformément à la décision reçue. |
| Ménages & âges | Pyramide, groupes d’âge, vieillissement, taille des ménages et ventilations territoriales ; distinction recensement/estimations/projections maintenue ; constantes principales dans `data/menages.js`. | Le titre source couvre 2014–2026 et la partie combine observations, estimations intercensitaires et projections. Ces périodes sont conservées. La mise à l’échelle des diapositives ne bloque plus les petits écrans sur une largeur minimale de 0,35. |
| Éducation | Communes de référence, indicateurs régionaux, scolarisation, alphabétisation, cycles, effectifs, avertissements et sources ; constantes principales dans `data/education.js`. | Neuf communes de référence ≠ moyennes provinciales ; agrégats régionaux ≠ données provinciales ; effectifs ≠ taux. Le numéro 04 de la page collée ne correspond pas à l’ordre du projet ; l’ordre de navigation suit le brief, le titre source reste intact. |
| Santé & AMO | Offre de soins, écarts territoriaux, AMO, sources et précautions ; constantes principales dans `data/sante.js`. | Le numéro 04 de la page collée chevauche celui de l’Éducation et ne correspond pas à l’ordre du brief. La navigation suit l’ordre des sept parties ; le contenu source est conservé. La mise à l’échelle des diapositives s’adapte aux petits écrans. |
| Marché du travail | Séries temporelles, enquête, RGPH local, explorer/tableaux et avertissements ; constantes principales dans `data/travail.js`. | Le nom de fichier contient 2020–2025, alors que le titre embarqué indique 2019–2025 ; le titre embarqué et les périodes des données sont conservés. Enquête et recensement ne sont pas fusionnés. |
| Conditions de vie | Graphiques, tableau territorial, sources, avertissements et conclusions propres à la page ; constantes `T`, `H` et `RM` dans `data/conditions.js`. | La page source comporte la mention « Carte territoriale : non réalisée » ; elle est conservée. Les données régionales et territoriales gardent leur périmètre. |
| Accueil / pages transversales | Accueil basé directement sur le HTML modèle fourni, avec carte et interactions conservées ; parcours mis à jour vers les sept parties ; pages Méthodologie et Vue transversale. | Le modèle regroupait Démographie et Urbanisation dans une ligne, numérotait six parties dans la navigation haute et laissait un « Chapitre 07 » générique. Les chemins et numéros suivent désormais l’ordre à sept parties du brief ; Urbanisation est indiquée en finalisation. Accueil : fond cartographique et photographies du ZIP Stitch en fichiers locaux, neuf repères territoriaux interactifs. Méthodologie et Vue transversale partagent maintenant la navigation globale et un style assorti au site. |

## Points à valider avec les autres étudiants

1. Confirmer que l’archive RAR est la version finale des six sources de données. Les copies extraites sont conservées dans `sources/archive-data/`.
2. Valider la séparation des graphiques d’urbanisation déjà présents dans la page démographique et la création ultérieure d’une partie Urbanisation autonome.
3. Vérifier les titres et numéros incohérents entre les pages collées (Éducation et Santé portent chacune le numéro 04 ; le projet comporte sept parties).
4. Confirmer les périodes signalées dans les sources (notamment 2014–2026 pour les ménages et 2019–2025 dans le titre du marché du travail, malgré le nom de fichier 2020–2025).
5. Confirmer le statut de la carte territoriale des conditions de vie, notée « non réalisée » dans le HTML source.
6. Demander aux auteurs des pages Ménages et Santé les liens externes directs vers les références citées : leurs HTML nomment les sources, mais ne fournissent pas de lien cliquable.

## Comparabilité transversale

Les pages documentent des écarts au sein de plusieurs domaines, mais les territoires, années, populations cibles et unités ne coïncident pas systématiquement. La synthèse ne présente donc pas une inégalité centre/périphérie comme confirmée par plusieurs mesures comparables et ne déduit aucune causalité. Voir `transversal.html` et `methodologie.html`.
