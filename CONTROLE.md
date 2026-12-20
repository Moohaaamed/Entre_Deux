# Controle editorial et des donnees

| Partie | Contenu integre | Perimetre et precautions |
|---|---|---|
| Accueil | Carte a neuf reperes, parcours des axes, extraits tournants et comparateur territorial. | Les indicateurs du comparateur indiquent leur periode et leur source. |
| Demographie | Trajectoires des neuf territoires, milieux urbain/rural, comparaisons et avertissements. | A la demande de l'utilisateur, les graphiques d'urbanisation fournis dans la source restent aussi dans ce chapitre. |
| Urbanisation | Page autonome avec le gabarit fourni, les donnees RGPH 2014/2024, graphiques, explorateur et sources de lecture. | Ne pas confondre le statut urbain/rural administratif avec l'artificialisation des sols. |
| Menages et ages | Pyramide, groupes d'age, vieillissement, tailles des menages et ventilations territoriales. | Les observations, estimations intercensitaires et projections gardent leurs periodes distinctes. |
| Education | Communes de reference, indicateurs regionaux, scolarisation, alphabetisation, cycles, effectifs et sources. | Les neuf communes de reference ne sont pas des moyennes provinciales ; effectifs et taux restent distingues. |
| Sante et AMO | Offre de soins, ecarts territoriaux, AMO, sources et precautions. | Conserver les echelles region, province et delegations sans les assimiler. |
| Marche du travail | Series de l'emploi, chomeurs, structures professionnelles et sources. | Le titre source 2019-2025 et les periodes des enquetes doivent etre gardes avec leurs definitions. |
| Conditions de vie | Pauvrete, depenses, inegalites, habitat et limites de couverture. | Les cartes et indicateurs conservent leurs echelles et populations cibles propres. |
| Film | Lecteur documentaire anime de deux minutes, sept sequences, guide de lecture et reperes de l'etude. | Les chiffres et scenes s'appuient sur les donnees de l'atlas ; le MP4 est genere par le lecteur dans un navigateur compatible. |
| Methodologie et vue transversale | Pages integrees au meme menu, au meme pied de page et au systeme de langues. | La synthese ne deduit pas de causalite entre indicateurs dont les periodes, unites ou populations cibles different. |

## Sources du depot

Les HTML auteur et fichiers transmis sont conserves dans `sources/originales/`, `sources/archive-data/`, `sources/templates/` et `sources/stitch-reference/`. Les declarations externalisees sont documentees dans `data/README.md`. Les catalogues de langue sont regeneres avec `tools/build_i18n.py` ; la cle DeepL reste dans l'environnement local.

## Points a confirmer lors de la revue de fond

1. Confirmer que les six HTML conserves dans `sources/archive-data/` sont les versions finales des sources de donnees.
2. Reconfirmer les titres et numeros originaux qui se chevauchent entre Education et Sante ; l'ordre de navigation du site reste celui des sept chapitres.
3. Confirmer les periodes signalees dans les sources, notamment 2014-2026 pour les menages et 2019-2025 pour le marche du travail.
4. Confirmer les limites de la carte territoriale des conditions de vie, notee comme non realisee dans le HTML source.
5. Demander aux auteurs des pages Menages et Sante les liens directs des references externes lorsqu'ils ne figurent pas dans leurs HTML.
