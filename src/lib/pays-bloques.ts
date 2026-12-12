// PAYS BLOQUÉS (12/12/2026, David : « on bloque l'Asie, ça sert à rien que l'Asie vienne nous bouffer nos statistiques »).
// Singapour et Hong Kong visitaient le site chaque jour (robots, hébergeurs) et faussaient les chiffres.
// Le pays vient de Vercel (en-tête x-vercel-ip-country), lu dans src/proxy.ts : la page ne s'affiche pas, donc rien n'est compté. Pour le site de l'école : même blocage (12/12/2026).
// Même liste que sur IACTEUR (iacteur-v02/src/lib/pays-bloques.ts). Pour débloquer un pays : retirer son code de la liste. Codes ISO.
// Gardés ouverts exprès : Turquie, Chypre, Israël, Caucase (Arménie, Géorgie, Azerbaïdjan) et LIBAN (francophone),
// car proches de l'Europe ou de la francophonie. Dis-moi si tu veux les bloquer aussi.
export const PAYS_BLOQUES = new Set([
  // Asie de l'Est
  "CN", "HK", "MO", "TW", "JP", "KR", "KP", "MN",
  // Asie du Sud-Est
  "SG", "MY", "TH", "VN", "KH", "LA", "MM", "ID", "PH", "BN", "TL",
  // Asie du Sud
  "IN", "PK", "BD", "LK", "NP", "BT", "MV", "AF",
  // Asie centrale
  "KZ", "UZ", "TM", "KG", "TJ",
  // Moyen-Orient (hors Liban, Israël, Turquie, Chypre)
  "IR", "IQ", "SY", "JO", "SA", "AE", "QA", "KW", "BH", "OM", "YE", "PS",
]);
