# Catalogues de langue hors ligne

Le fran?ais est la source. `en.json` et `ar.json` mappent les textes exacts vers l'anglais et l'arabe ; `en.js` et `ar.js` exposent les m?mes catalogues au commutateur de langue. Le nom `ENTRE-DEUX` est prot?g? pendant la g?n?ration.

Pour mettre ? jour les catalogues apr?s une modification de texte, d?finir `DEEPL_AUTH_KEY` dans le terminal local puis lancer `python tools/build_i18n.py`. Le g?n?rateur parcourt les pages HTML, leurs cha?nes d'affichage et les textes des fichiers TS/TSX du lecteur Film. Il interroge DeepL au moment de la g?n?ration, par lots, et ne stocke pas la cl?.

Les pages et le lecteur utilisent les catalogues locaux au runtime ; aucun appel de traduction n'est requis dans le navigateur.
