// UN ARTICLE — même adresse que sur Wix (/post/<slug>), même titre, même
// description, même date : rien ne change pour Google.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import CarteArticle from "@/components/CarteArticle";
import CorpsArticle from "@/components/CorpsArticle";
import { BoutonRouge } from "@/components/Scene";
import BandeauIacteur from "@/components/BandeauIacteur";
import EncartIacteur from "@/components/EncartIacteur";
import { titreSansVeuve } from "@/lib/typo";
import TitreGivre, { PREFIXE_NOEL } from "@/components/TitreGivre";
import { NeigeDerriere, NeigeDevant } from "@/components/NeigeTitre";
import EncartVideoIacteur from "@/components/EncartVideoIacteur";
import LienGuide from "@/components/LienGuide";
import CtaArticle from "@/components/CtaArticle";
import VuesDavid from "@/components/VuesDavid";
import { ARTICLES, articleParSlug, corpsArticle, dateFr, decoder, estArticleActeur, estArticleMetier, estArticleReplique, estArticleMiniCoach, articlePourIacteur, moduleEncart, SLUGS_VIDEO_DEMO, pilierArticle, articlesLies, articleDesArchives, nettoyerCorps, SLUG_ARTICLE_CV, LES_PLUS_LUS, LES_PLUS_RECENTS } from "@/lib/blog";

export const dynamicParams = false;

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/post/[slug]">): Promise<Metadata> {
  const a = articleParSlug(decoder((await params).slug));
  if (!a) return {};
  return {
    title: { absolute: a.titre },
    description: a.description,
    alternates: { canonical: `/post/${a.slug}` },
    openGraph: {
      type: "article",
      title: a.titre,
      description: a.description,
      publishedTime: a.date,
      modifiedTime: a.modifie,
      authors: ["David Rousseau"],
      images: a.couverture ? [`/blog/${a.couverture}`] : undefined,
    },
  };
}

// L'ENCART DANS LE TEXTE (30/10, David) : on coupe juste après le premier vrai paragraphe (au moins 100 signes,
// ni dans une liste ni dans une citation) ; l'encart IACTEUR s'y glisse, puis la suite de l'article.
function couperApresLePremierParagraphe(html: string): [string, string] {
  const fin = /<\/p>/g;
  for (let m = fin.exec(html); m; m = fin.exec(html)) {
    const avant = html.slice(0, m.index + 4);
    const ouvre = (balise: string) => (avant.match(new RegExp(`<${balise}[ >]`, "g")) ?? []).length;
    const ferme = (balise: string) => (avant.match(new RegExp(`</${balise}>`, "g")) ?? []).length;
    if (ouvre("li") !== ferme("li") || ouvre("blockquote") !== ferme("blockquote") || ouvre("ul") !== ferme("ul") || ouvre("ol") !== ferme("ol")) continue;
    const dernier = avant.slice(avant.lastIndexOf("<p"));
    if (dernier.replace(/<[^>]+>/g, "").trim().length >= 100) return [avant, html.slice(avant.length)];
    if (avant.length > 4000) break; // rien de convenable au début : pas d'encart dans le texte
  }
  return ["", html];
}

// LA QUEUE DES ARTICLES (30/10, David : « l'article se termine, puis le guide, puis les hashtags, et ensuite seulement la pub
// de l'école ») : la plupart des articles importés de Wix finissent par un bloc promotionnel (« L'avis de nos élèves »,
// « Rejoignez nos cours… », « Vous êtes acteur ? » avec l'iPhone et le logo d'IACTEUR). On le sépare du texte pour le poser
// APRÈS le lien vers le guide et les hashtags. Seulement s'il commence dans le dernier tiers de l'article.
// (ou l'image du logo « Le Jeu de l'Acteur », qui renvoie vers /lejeudelacteur et précède souvent ce bloc)
const MARQUEUR_QUEUE = /<figure>\s*<a href="\/lejeudelacteur"|<h[1-6][^>]*>\s*(?:🎬\s*)?(?:Rejoignez nos cours|L['’]avis de nos élèves|Les avis|Vous êtes acteur|Alors, pourquoi IACTEUR)/gi;
function separerQueue(html: string): [string, string] {
  let debut = -1;
  for (const m of html.matchAll(MARQUEUR_QUEUE)) {
    if (m.index !== undefined && m.index > html.length * 0.6) {
      debut = m.index;
      break;
    }
  }
  return debut < 0 ? [html, ""] : [html.slice(0, debut), html.slice(debut)];
}

// Pour les articles « IACTEUR d'abord » : on coupe le texte vers le premier tiers, à la fin d'un
// paragraphe qui n'est ni dans une liste ni dans une citation, et le bandeau s'y glisse.
function couperVersLeTiers(html: string, part = 0.3): [string, string] {
  const debut = Math.floor(html.length * part);
  const fin = /<\/p>/g;
  fin.lastIndex = debut;
  for (let m = fin.exec(html); m; m = fin.exec(html)) {
    const avant = html.slice(0, m.index + 4);
    const ouvre = (balise: string) => (avant.match(new RegExp(`<${balise}[ >]`, "g")) ?? []).length;
    const ferme = (balise: string) => (avant.match(new RegExp(`</${balise}>`, "g")) ?? []).length;
    if (ouvre("li") === ferme("li") && ouvre("blockquote") === ferme("blockquote") && ouvre("ul") === ferme("ul") && ouvre("ol") === ferme("ol")) {
      return [avant, html.slice(avant.length)];
    }
  }
  return [html, ""];
}

// Couvertures qui ne contiennent que le titre écrit : inutiles sous le titre de la page
const COUVERTURE_TITRE_SEULEMENT = new Set(["idees-cadeaux-noel-comedien"]);
// Neige qui tombe en haut de ces articles (10/12/2026) : à vider après les fêtes
const NEIGE_SLUGS = new Set(["idees-cadeaux-noel-comedien"]);

export default async function Article({ params }: PageProps<"/post/[slug]">) {
  const a = articleParSlug(decoder((await params).slug));
  if (!a) notFound();
  const { html: htmlBrut, avaitClap } = nettoyerCorps(await corpsArticle(a));
  const [htmlComplet, queue] = separerQueue(htmlBrut);
  const moduleEnc = moduleEncart(a);
  const pilier = pilierArticle(a);
  const [intro, html] = couperApresLePremierParagraphe(htmlComplet);
  const iacteurDabord = articlePourIacteur(a);
  // CV PRO (10/10, David) : bandeau « Ton CV d'acteur Pro » sur les articles casting / métier,
  // les plus lus (ceux qui amènent du monde) et les 12 plus récents ; ailleurs, le bandeau habituel
  const metier = estArticleMetier(a) || articlePourIacteur(a) || LES_PLUS_RECENTS.some((x) => x.slug === a.slug);
  // Le bandeau IACTEUR : RÉPLIQUE pour la préparation, l'audition, le monologue (12/10), sinon CV Pro ou général
  // MINI-COACH (17/10) : le casting et sa préparation d'abord
  const versionBandeau = estArticleMiniCoach(a) ? "minicoach" : estArticleReplique(a) ? "replique" : metier ? "cv" : "public";
  const [debutHtml, suiteHtml] = iacteurDabord ? couperVersLeTiers(html, 0.45) : [html, ""];
  // MAILLAGE (10/10) : les articles du même SUJET ; le plus proche est proposé dans le texte
  // (« À lire aussi », vers les deux tiers d'un article assez long), les 3 suivants en fin d'article
  // Dans les articles casting / métier, le lien du texte mène à l'article sur le CV d'acteur (même court)
  const articleCv = estArticleMetier(a) && a.slug !== SLUG_ARTICLE_CV ? articleParSlug(SLUG_ARTICLE_CV) : undefined;
  const lies = articlesLies(a, 4).filter((x) => x.slug !== articleCv?.slug);
  const dansLeTexte = articleCv ?? (htmlComplet.length > 3500 ? lies[0] : undefined);
  const voisins = (dansLeTexte && !articleCv ? lies.slice(1) : lies).slice(0, 3);
  const archive = articleDesArchives(a, [a.slug, ...voisins.map((v) => v.slug), ...(dansLeTexte ? [dansLeTexte.slug] : [])]);
  // Dans un article « IACTEUR d'abord », le bandeau est déjà au premier tiers : le lien va dans la suite
  const [avantLien, apresLien] = dansLeTexte
    ? iacteurDabord
      ? couperVersLeTiers(suiteHtml, 0.5)
      : couperVersLeTiers(html, 0.66)
    : ["", ""];
  const aLire = dansLeTexte && apresLien ? (
    <aside className="border-l-4 border-rouge py-1 pl-4">
      <p className="font-mono text-xs font-black uppercase tracking-[0.2em] text-rouge">À lire aussi</p>
      <Link href={`/post/${encodeURIComponent(dansLeTexte.slug)}`} className="font-affiche text-xl uppercase leading-tight underline hover:text-rouge">
        {titreSansVeuve(dansLeTexte.titre)}
      </Link>
    </aside>
  ) : null;
  // Liens vers les plus lus et les plus récents (jamais l'article lui-même ni ceux déjà proposés) ;
  // la sélection tourne d'un article à l'autre pour que tous reçoivent des liens
  const dejaVus = new Set([a.slug, ...voisins.map((v) => v.slug)]);
  const rang = Math.max(0, ARTICLES.findIndex((x) => x.slug === a.slug));
  const tourner = <T,>(liste: T[], n: number) => (liste.length ? Array.from({ length: Math.min(n, liste.length) }, (_, i) => liste[(rang + i) % liste.length]) : []);
  const plusLus = tourner(LES_PLUS_LUS.filter((x) => !dejaVus.has(x.slug)), 4);
  const plusRecents = tourner(LES_PLUS_RECENTS.filter((x) => !dejaVus.has(x.slug) && !plusLus.some((y) => y.slug === x.slug)), 4);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: a.titre,
    description: a.description,
    datePublished: a.date,
    dateModified: a.modifie || a.date,
    author: { "@type": "Person", name: "David Rousseau" },
    publisher: { "@type": "Organization", name: "Le Jeu de l'Acteur", url: "https://www.lejeudelacteur.com" },
    image: a.couverture ? `https://www.lejeudelacteur.com/blog/${a.couverture}` : undefined,
    mainEntityOfPage: `https://www.lejeudelacteur.com/post/${a.slug}`,
  };
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-5 py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <header className={`flex flex-col gap-4${NEIGE_SLUGS.has(a.slug) ? " relative isolate" : ""}`}>
        {NEIGE_SLUGS.has(a.slug) && <NeigeDerriere />}
        <nav className="font-mono text-[11px] font-black uppercase tracking-[0.15em] text-secondaire">
          <Link href="/news" className="underline">
            Le blog
          </Link>
          {a.categories[0] && (
            <>
              {" · "}
              <Link href={`/news/categories/${encodeURIComponent(a.categories[0].slug)}`} className="text-rouge underline">
                {a.categories[0].nom}
              </Link>
            </>
          )}
        </nav>
        <h1 className="font-affiche text-[2.6rem] uppercase leading-[0.98] sm:text-6xl">
          {PREFIXE_NOEL.test(a.titre) ? (
            <>
              <TitreGivre />
              <span className="mt-2 block">{titreSansVeuve(a.titre.replace(PREFIXE_NOEL, ""))}</span>
            </>
          ) : (
            titreSansVeuve(a.titre)
          )}
        </h1>
        <p className="text-sm text-secondaire">
          David Rousseau · {dateFr(a.date)}
          {a.lecture && ` · ${a.lecture}`} <VuesDavid slug={a.slug} className="text-rouge" />
        </p>
        {NEIGE_SLUGS.has(a.slug) && <NeigeDevant />}
      </header>

      {/* Une couverture qui répète le titre (texte dans l'image) n'est pas montrée dans l'article : elle sert à la vignette et aux partages (09/12) */}
      {a.couverture && !COUVERTURE_TITRE_SEULEMENT.has(a.slug) && (
        <div className="relative aspect-[16/9] overflow-hidden rounded-lg bg-surface">
          <Image src={`/blog/${a.couverture}`} alt={a.titre} fill priority sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
        </div>
      )}

      {intro && (
        <>
          <CorpsArticle html={intro} titre={a.titre} />
          {SLUGS_VIDEO_DEMO.has(a.slug) ? <EncartVideoIacteur slug={a.slug} /> : moduleEnc && <EncartIacteur module={moduleEnc} slug={a.slug} />}
        </>
      )}

      {iacteurDabord ? (
        <>
          <CorpsArticle html={debutHtml} titre={a.titre} />
          <BandeauIacteur variante={versionBandeau} />
          {aLire ? (
            <>
              <CorpsArticle html={avantLien} titre={a.titre} />
              {aLire}
              <CorpsArticle html={apresLien} titre={a.titre} />
            </>
          ) : (
            suiteHtml && <CorpsArticle html={suiteHtml} titre={a.titre} />
          )}
        </>
      ) : aLire ? (
        <>
          <CorpsArticle html={avantLien} titre={a.titre} />
          {aLire}
          <CorpsArticle html={apresLien} titre={a.titre} />
        </>
      ) : (
        <CorpsArticle html={html} titre={a.titre} />
      )}

      {/* pas de doublon : neuf articles citent déjà un guide dans leur texte */}
      {pilier && !htmlBrut.includes("iacteur.com/guides") && <LienGuide pilier={pilier} slug={a.slug} />}

      {/* LES THÈMES (06/12/2026) : à la place des hashtags de Wix (657 mots-clés trop vagues, non cliquables) */}
      {a.categories.length > 0 && (
        <nav aria-label="Thèmes de l'article" className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-secondaire">{a.categories.length > 1 ? "Thèmes :" : "Thème :"}</span>
          {a.categories.map((c) => (
            <Link key={c.slug} href={`/news/categories/${encodeURIComponent(c.slug)}`} className="rounded-full border border-rouge px-3 py-1 text-rouge">
              {c.nom}
            </Link>
          ))}
        </nav>
      )}

      {/* La pub de l'école et d'IACTEUR importée de Wix, APRÈS l'article, le guide et les hashtags ; images réduites */}
      {queue && (
        <div className="queue-article">
          <CorpsArticle html={queue} titre={a.titre} />
        </div>
      )}

      {!iacteurDabord && (
      <CtaArticle
        acteur={estArticleActeur(a) || avaitClap || metier}
        ecole={
          <section className="flex flex-col gap-3 rounded-lg border-2 border-rouge p-6">
            <p className="font-affiche text-3xl uppercase leading-none">Envie de jouer ?</p>
            <p className="text-lg">Viens essayer un cours à Avignon, théâtre et cinéma : le premier cours d&apos;essai est gratuit.</p>
            <div>
              <BoutonRouge href="/cours-loisirs#contact">Mon cours d&apos;essai gratuit</BoutonRouge>
            </div>
            {/* Pour les pros (09/12, David) : le Pro du lundi, sous le cours d'essai */}
            <p className="mt-2 border-t border-rouge/40 pt-3">
              Déjà comédien ?{" "}
              <Link href="/cours-pros" className="font-bold underline hover:text-rouge">
                Le Pro du lundi
              </Link>{" "}
              : quatre heures de jeu face caméra, le lundi soir, que l&apos;on rejoint à tout moment de l&apos;année.
            </p>
          </section>
        }
        iacteur={<BandeauIacteur variante={versionBandeau} />}
      />
      )}

      {voisins.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="font-affiche text-3xl uppercase">À lire aussi</h2>
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {voisins.map((v) => (
              <CarteArticle key={v.slug} a={v} />
            ))}
          </ul>
          {archive && (
            <p className="text-secondaire">
              Dans les archives :{" "}
              <Link href={`/post/${archive.slug}`} className="text-foreground underline underline-offset-4">
                {titreSansVeuve(archive.titre)}
              </Link>
            </p>
          )}
        </section>
      )}
      <div className="grid gap-8 border-t border-secondaire/20 pt-8 sm:grid-cols-2">
        {[
          ["Les plus lus", plusLus],
          ["Les plus récents", plusRecents],
        ].map(([titre, liste]) => (
          <nav key={titre as string} aria-label={titre as string} className="flex flex-col gap-3">
            <h2 className="font-affiche text-2xl uppercase">{titre as string}</h2>
            <ul className="flex flex-col gap-2">
              {(liste as typeof plusLus).map((x) => (
                <li key={x.slug}>
                  <Link href={`/post/${encodeURIComponent(x.slug)}`} className="underline hover:text-rouge">
                    {x.titre}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </main>
  );
}
