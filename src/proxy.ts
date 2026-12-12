// S'exécute avant chaque page (Next.js 16 appelle ça « proxy », anciennement « middleware »).
// Asie bloquée (12/12/2026, David) : robots et visites lointaines qui faussent les statistiques.
import { NextResponse, type NextRequest } from "next/server";
import { PAYS_BLOQUES } from "@/lib/pays-bloques";

export function proxy(request: NextRequest) {
  const pays = request.headers.get("x-vercel-ip-country");
  if (pays && PAYS_BLOQUES.has(pays)) {
    return new NextResponse("Ce site n'est pas disponible depuis votre pays. / This site is not available in your country.", {
      status: 403,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  return NextResponse.next();
}

export const config = {
  // Toutes les pages, sauf les fichiers statiques (images, icônes…)
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|mp4|woff2?)$).*)"],
};
