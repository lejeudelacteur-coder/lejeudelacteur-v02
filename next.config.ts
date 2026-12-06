import type { NextConfig } from "next";
import { ANCIENNES_CATEGORIES } from "./src/lib/themes";

// Les adresses de Wix avec un accent (ex. /équipe) sont gardées telles
// quelles pour le référencement : la page vit dans un dossier sans accent
// (Next.js ne gère pas les accents dans les noms de dossiers), et l'adresse
// accentuée y mène sans changer dans la barre du navigateur.
const ADRESSES_ACCENTUEES: [string, string][] = [
  ["/%C3%A9quipe", "/equipe"],
  ["/book-vid%C3%A9o", "/book-video"],
  ["/th%C3%A9%C3%A2tredeloriflamme", "/theatre"],
];

// L'aperçu (adresses en .vercel.app) reste fermé aux moteurs de recherche,
// même après la bascule : seul lejeudelacteur.com est référencé.
const APERCU = [{ type: "host" as const, value: ".*\\.vercel\\.app" }];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", has: APERCU, headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
  async rewrites() {
    return {
      beforeFiles: [{ source: "/robots.txt", has: APERCU, destination: "/robots-apercu" }],
      afterFiles: ADRESSES_ACCENTUEES.map(([source, destination]) => ({ source, destination })),
      fallback: [],
    };
  },
  async redirects() {
    return [
      // L'adresse sans accent renvoie vers l'adresse officielle (une seule
      // adresse par page pour Google)
      ...ADRESSES_ACCENTUEES.map(([source, destination]) => ({ source: destination, destination: source, permanent: true })),
      // Les anciennes catégories du blog (Wix) : remplacées par les thèmes le 06/12/2026 (lib/themes.ts)
      ...ANCIENNES_CATEGORIES.flatMap((c) =>
        [...new Set([c, encodeURIComponent(c)])].map((x) => ({ source: `/news/categories/${x}`, destination: "/news", permanent: true }))
      ),
      // Anciennes pages Wix regroupées
      { source: "/stages", destination: "/stages-casting", permanent: true },
      { source: "/formations", destination: "/", permanent: true },
      // Les anciennes pages de l'app IACTEUR sur Wix : l'app a déménagé sur iacteur.com
      ...[
        "loge", "solo", "duo", "coach", "repet", "mes-textes", "mes-evenements", "mes-coachings",
        "mes-annonces", "mon-pass", "mon-interview", "ma-regie", "annonce",
      ].map((p) => ({ source: `/${p}`, destination: `https://iacteur.com/${p}`, permanent: true })),
      { source: "/iacteur", destination: "https://iacteur.com", permanent: true },
      { source: "/creer", destination: "https://iacteur.com/loge", permanent: true },
      { source: "/ma-carriere", destination: "https://iacteur.com/carriere", permanent: true },
      { source: "/casting", destination: "https://iacteur.com/casting-call", permanent: true },
      // Lien cassé par la newsletter Substack du 13/10 (le « ç » est devenu « &?#231; » : le « # »
      // coupe l'adresse après le « & ») : on renvoie vers le bon article
      ...["%26", "&"].map((fin) => ({
        source: `/post/casting-call-dans-iacteur-comment-${fin}`,
        destination: "/post/casting-call-dans-iacteur-comment-%C3%A7a-marche",
        permanent: true,
      })),
      // Anciennes pages du site Wix
      { source: "/copie-de-rgpd", destination: "/rgpd", permanent: true },
      { source: "/actualit%C3%A9", destination: "/news", permanent: true },
      { source: "/saison-2019-2020", destination: "/news", permanent: true },
      { source: "/saison-2020-2021", destination: "/news", permanent: true },
      { source: "/saison-2021-2022", destination: "/news", permanent: true },
      { source: "/saison-2022-2023", destination: "/news", permanent: true },
      { source: "/cursus-pro-saison-2023-2024", destination: "/cours-pros", permanent: true },
      { source: "/loisirs-saison-2023-2024", destination: "/cours-loisirs", permanent: true },
      { source: "/faq", destination: "/", permanent: true },
      { source: "/en-ligne", destination: "/", permanent: true },
      { source: "/ancienne-page", destination: "/", permanent: true },
      { source: "/copie-de-app", destination: "/", permanent: true },
      { source: "/essai-boite-scrolle", destination: "/", permanent: true },
      // Adresses en erreur 404 relevées dans la Search Console (18/10)
      { source: "/post/sp%C3%A9cial-", destination: "/post/sp%C3%A9cial-book-photos", permanent: true },
      { source: "/post/cas-d-ecole-01-monologue-solo", destination: "/post/comment-choisir-un-monologue", permanent: true },
      { source: "/copie-de-le-jeu-de-l-acteur", destination: "/", permanent: true },
      { source: "/i-acteur-duo", destination: "https://iacteur.com/duo", permanent: true },
      { source: "/et-si", destination: "https://iacteur.com", permanent: true },
      // Catégorie du blog sans aucun article : retour à la liste
      { source: "/news/categories/sacr%C3%A9-coeur", destination: "/news", permanent: true },
    ];
  },
};

export default nextConfig;
