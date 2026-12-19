# Offline language packs

The French pages remain the source layout. `en.json` and `ar.json` contain exact French-to-English and French-to-Arabic text mappings; the matching `.js` files expose those catalogs to the language switch without a translation API request at runtime. The site name `ENTRE-DEUX` is protected during catalog generation.

To refresh the packs after editing page copy, set `DEEPL_AUTH_KEY` in the current shell and run `python tools/build_i18n.py`. The builder scans the published pages and their inline display strings, calls DeepL in batches, and writes local catalogs. It does not save the API key.
