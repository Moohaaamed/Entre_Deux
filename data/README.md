# Données

Les fichiers JavaScript contiennent les déclarations de données extraites des HTML dans l’archive RAR. Elles ont été déplacées à l’identique et chargées avant le code d’affichage de la page correspondante. Les six fichiers extraits sans modification sont archivés dans `../sources/archive-data/`; leurs copies de contrôle sont dans `../sources/originales/`.

| Fichier | Déclarations externalisées |
|---|---|
| `demographie.js` | `D` |
| `menages.js` | `PYRAMID_DATA`, `AGE_GROUPS_SERIES`, `HOUSEHOLD_SERIES`, `TERRITORIES_SERIES` |
| `education.js` | `C_RAW`, `E`, `REG` |
| `sante.js` | `PROVINCES`, `CASA_DELS`, `AMO_SERIES`, `BENCHMARK`, `ZONE_COLORS` |
| `travail.js` | `DATA`, `IND` |
| `conditions.js` | `T`, `H`, `RM`, `CHART_DATA` |

Les données brutes sont séparées des transformations et du rendu. Pour l’Éducation, `C_RAW` conserve les lignes source ; `sections/education/prepare.js` applique la transformation d’écart femmes-hommes déjà présente dans la page auteur. Les autres constantes et fonctions de rendu restent dans le script auteur d’origine de `sections/<partie>/content.html`. Les expressions préexistantes ne sont pas réécrites.


Pour la comparaison r?gionale de l?alphab?tisation 2014?2024, le rapport `../sources/archive-data/Rapport_Education_Casablanca_Settat.pdf` donne 73,8 % en 2014 et 80,4 % en 2024. Il pr?cise que cette s?rie est la seule directement compar?e sur cette p?riode ; les autres indicateurs utilisent des ann?es, ?ges ou ?chelles diff?rents.
