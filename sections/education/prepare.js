// Transformation déjà utilisée par la page auteur : crée l'écart femmes-hommes
// à partir des deux colonnes brutes, sans changer les valeurs d'origine.
const C = C_RAW.map(r => ({ n:r[0], cm:r[1], pop:r[2], a:r[3], f:r[4], h:r[5], s:r[6], sf:r[7], gap:+(r[4]-r[5]).toFixed(1) }));
