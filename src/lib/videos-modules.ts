// LES SHORTS DES MODULES (18/11/2026, David) : un court clip YouTube (vertical, non répertorié) par module d'IACTEUR,
// montré dans l'encart IACTEUR des articles du blog (voir EncartIacteur). Au plus deux par article.
import type { ModuleEncart } from "@/lib/blog";

export type ShortModule = { id: string; titre: string };

// DÉMOS RETIRÉES (09/12/2026, David) : les shorts montrent l'ancienne interface, avant la V3 ; un lecteur qui clique puis
// arrive sur l'appli ne s'y retrouve plus. Les encarts gardent leur texte et leur bouton, sans vidéo, jusqu'aux
// nouvelles démos. Anciens identifiants : solo J_Km9mNohXs · duo 4dcVQlES_Xo · replique cHxvYuVgcI0 ·
// role qpyzDEJG3U8 · casting Qc1rlKZwDlY, oXynN2bNYyI · carriere 82oyKZORIvk, aMROLUdTaZc.
export const SHORTS_PAR_MODULE: Record<ModuleEncart, ShortModule[]> = {
  solo: [],
  duo: [],
  replique: [],
  role: [],
  casting: [],
  coach: [],
  carriere: [],
};
