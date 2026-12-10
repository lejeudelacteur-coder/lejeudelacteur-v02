// NEIGE SUR LE TITRE (10/12/2026, David : « des flocons qui tombent derrière et devant SPÉCIAL NOËL ») : seulement
// en haut de l'article Spécial Noël (voir NEIGE_SLUGS dans la page de l'article ; à retirer après les fêtes).
// CSS pur (aucun script) : chaque flocon est dans un « couloir » de la hauteur du haut de page qu'on fait glisser de
// haut en bas ; le flocon lui-même se balance un peu de gauche à droite. Deux couches : « derrière » (petits, nets,
// sous le titre) et « devant » (quelques gros, flous, très transparents, au-dessus du titre sans gêner la lecture).
// Les styles sont dans globals.css (.neige-…). « Réduire les animations » : les flocons restent immobiles.

type Flocon = { gauche: number; taille: number; duree: number; retard: number; balance: number; opacite: number; forme: "etoile" | "point" };

// tirage fixe (même résultat au serveur et au navigateur)
function tirage(graine: number) {
  let s = graine;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function flocons(n: number, graine: number, devant: boolean): Flocon[] {
  const r = tirage(graine);
  return Array.from({ length: n }, (_, i) => {
    const duree = devant ? 9 + r() * 6 : 8 + r() * 9;
    return {
      gauche: (i / n) * 100 + r() * (100 / n),
      taille: devant ? 18 + r() * 12 : 6 + r() * 10,
      duree,
      retard: -r() * duree,
      balance: (devant ? 18 : 10) + r() * 16,
      opacite: devant ? 0.35 + r() * 0.2 : 0.45 + r() * 0.45,
      forme: devant || r() > 0.45 ? "etoile" : "point",
    };
  });
}

const DERRIERE = flocons(26, 1207, false);
const DEVANT = flocons(7, 2512, true);

function Etoile() {
  return (
    <svg viewBox="-12 -12 24 24" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 -11V11M0 -6.5l-3 -3M0 -6.5l3 -3M0 6.5l-3 3M0 6.5l3 3" />
        </g>
      ))}
    </svg>
  );
}

function Couche({ liste, devant }: { liste: Flocon[]; devant: boolean }) {
  return (
    <div aria-hidden className={`neige-couche ${devant ? "neige-devant" : "neige-derriere"}`}>
      {liste.map((f, i) => (
        <div key={i} className="neige-couloir" style={{ left: `${f.gauche}%`, animationDuration: `${f.duree}s`, animationDelay: `${f.retard}s` }}>
          <div
            className={`neige-flocon ${f.forme === "point" ? "neige-point" : ""}`}
            style={{
              width: f.taille,
              height: f.taille,
              opacity: f.opacite,
              ["--balance" as string]: `${f.balance}px`,
              animationDuration: `${3 + (i % 4)}s`,
              animationDelay: `${f.retard / 3}s`,
            }}
          >
            {f.forme === "etoile" && <Etoile />}
          </div>
        </div>
      ))}
    </div>
  );
}

export function NeigeDerriere() {
  return <Couche liste={DERRIERE} devant={false} />;
}

export function NeigeDevant() {
  return <Couche liste={DEVANT} devant />;
}
