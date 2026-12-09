// « SPÉCIAL NOËL » GIVRÉ (09/12/2026, David : « sur toute la largeur, sans les deux points, en rouge, avec un petit
// effet glacé ») : en tête du titre des articles « Spécial Noël : … » (voir la page de l'article). Un SVG étiré sur
// toute la largeur ; le rouge, puis une couche de givre blanc granuleux qui couvre le haut des lettres et s'efface vers
// le bas, et quelques petites stalactites. SVG pur, rien ne bouge (rien à couper pour « réduire les animations »).
export const PREFIXE_NOEL = /^spécial noël\s*:\s*/i;

export default function TitreGivre() {
  return (
    <span className="block">
      <span className="sr-only">Spécial Noël </span>
      <svg aria-hidden viewBox="0 -18 600 130" className="mt-2 block w-[80%] overflow-visible font-affiche">
        <defs>
          <linearGradient id="givre-rouge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff3b3f" />
            <stop offset="1" stopColor="#b80f13" />
          </linearGradient>
          {/* le givre : du bruit, gardé seulement en haut des lettres */}
          <filter id="givre-grain" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="bruit" />
            <feColorMatrix in="bruit" type="matrix" values="0 0 0 0 0.9  0 0 0 0 0.96  0 0 0 0 1  0 0 0 3.2 -1.75" />
          </filter>
          {/* la neige posée sur le haut de chaque lettre : la lettre moins elle-même décalée vers le bas */}
          <filter id="givre-neige" x="-5%" y="-20%" width="110%" height="140%">
            <feOffset in="SourceAlpha" dy="5" result="bas" />
            <feComposite in="SourceAlpha" in2="bas" operator="out" result="bord" />
            <feGaussianBlur in="bord" stdDeviation="0.6" result="doux" />
            <feFlood floodColor="#f4f9ff" />
            <feComposite in2="doux" operator="in" />
          </filter>
          <linearGradient id="givre-fondu" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.38" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="0.7" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="givre-masque" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="112">
            <rect width="600" height="112" fill="url(#givre-fondu)" />
          </mask>
          <clipPath id="givre-lettres">
            <text x="0" y="100" textLength="600" lengthAdjust="spacingAndGlyphs" fontSize="118">
              SPÉCIAL NOËL
            </text>
          </clipPath>
        </defs>
        <text x="0" y="100" textLength="600" lengthAdjust="spacingAndGlyphs" fontSize="118" fill="url(#givre-rouge)">
          SPÉCIAL NOËL
        </text>
        {/* le givre, dans les lettres seulement */}
        <g clipPath="url(#givre-lettres)">
          <rect width="600" height="112" filter="url(#givre-grain)" mask="url(#givre-masque)" opacity="0.95" />
        </g>
        {/* la neige sur le haut des lettres */}
        <text x="0" y="100" textLength="600" lengthAdjust="spacingAndGlyphs" fontSize="118" filter="url(#givre-neige)">
          SPÉCIAL NOËL
        </text>
        {/* fines lignes de lumière froide sur le bord */}
        <text x="0" y="100" textLength="600" lengthAdjust="spacingAndGlyphs" fontSize="118" fill="none" stroke="#f3ede4" strokeOpacity="0.35" strokeWidth="0.8">
          SPÉCIAL NOËL
        </text>
      </svg>
    </span>
  );
}
