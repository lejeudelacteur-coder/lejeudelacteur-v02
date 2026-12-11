// PAGE DES LIENS (11/12/2026, David : « liens en bio » Instagram / Facebook) : une seule adresse à mettre dans la bio
// (lejeudelacteur.com/liens). Pour changer ce qui est mis en avant, on ne touche qu'à la liste LIENS ci-dessous
// (le blog et le dernier article se mettent à jour tout seuls). Mobile d'abord. Non référencée par Google.
import type { Metadata } from "next";
import Link from "next/link";
import { ARTICLES } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Les liens du Jeu de l'Acteur",
  robots: { index: false, follow: false },
};

type Lien = { titre: string; sous?: string; href: string };

// Le blog (carte mise en avant) et, juste dessous, le DERNIER article publié : lu dans la liste des articles,
// il change tout seul à chaque publication (rien à modifier ici).
const LIENS: Lien[] = [
  { titre: "Cours d'essai gratuit", sous: "Théâtre et cinéma à Avignon", href: "/cours-loisirs#contact" },
  { titre: "Le Pro du lundi", sous: "Quatre heures de jeu face caméra", href: "/cours-pros" },
  { titre: "Devenir acteur en 10 mois", sous: "La formation intensive", href: "/cours-intensif" },
  {
    titre: "IACTEUR, l'espace de l'acteur",
    sous: "Gratuit : textes, coaching, castings",
    href: "https://iacteur.com/go/ecole?m=bio&c=liens",
  },
  {
    titre: "Ton CV d'acteur pro, gratuit",
    sous: "En un clic, en 3 modèles",
    href: "https://iacteur.com/go/ecole/cv-acteur?m=bio&c=liens",
  },
];

const CLASSE = "block w-full rounded-lg border-2 border-rouge px-5 py-4 text-center transition-colors hover:bg-rouge";

export default function Liens() {
  const dernier = ARTICLES[0];
  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-center gap-4 px-5 py-12">
      <h1 className="font-affiche text-4xl uppercase leading-none">
        Le Jeu de l&apos;<span className="text-rouge">A</span>cteur
      </h1>
      <p className="mb-4 font-mono text-[11px] font-black uppercase tracking-[0.2em] text-secondaire">Théâtre &amp; cinéma · Avignon</p>

      <Link href="/news" className={`${CLASSE} bg-rouge/15`}>
        <span className="block font-affiche text-3xl uppercase leading-tight">Le blog</span>
        <span className="mt-1 block text-sm text-secondaire">Articles, brèves de l&apos;acteur, idées</span>
      </Link>
      {dernier && (
        <Link href={`/post/${dernier.slug}`} className="-mt-1 mb-2 block w-full px-2 text-center text-sm underline underline-offset-4 hover:text-rouge">
          <span className="font-mono text-[11px] font-black uppercase tracking-[0.15em] text-rouge">Dernier article</span>
          <span className="mt-0.5 block">{dernier.titre}</span>
        </Link>
      )}

      {LIENS.map((l) => {
        const interne = l.href.startsWith("/");
        const contenu = (
          <>
            <span className="block font-affiche text-xl uppercase leading-tight">{l.titre}</span>
            {l.sous && <span className="mt-1 block text-sm text-secondaire">{l.sous}</span>}
          </>
        );
        return interne ? (
          <Link key={l.href} href={l.href} className={CLASSE}>
            {contenu}
          </Link>
        ) : (
          <a key={l.href} href={l.href} className={CLASSE}>
            {contenu}
          </a>
        );
      })}
    </main>
  );
}
