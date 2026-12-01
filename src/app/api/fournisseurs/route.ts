import { prisma } from "@/lib/server/prisma";
import { mapFournisseur } from "@/lib/server/dto";
import { fail, lireJson, messageErreur, ok } from "@/lib/server/http";
import { verifierAcces } from "@/lib/server/auth-guard";

export const runtime = "nodejs";

type Corps = {
  nom?: string;
  contact?: string;
  telephone?: string;
  email?: string;
  adresse?: string;
  categorie?: string;
};

export async function GET() {
  try {
    const acces = await verifierAcces(["super_admin", "gerant"]);
    if (acces.response) return acces.response;

    const fournisseurs = await prisma.fournisseur.findMany({ orderBy: { nom: "asc" } });
    return ok(fournisseurs.map(mapFournisseur));
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}

export async function POST(req: Request) {
  try {
    const acces = await verifierAcces(["super_admin", "gerant"]);
    if (acces.response) return acces.response;

    const b = await lireJson<Corps>(req);
    const nom = b.nom?.trim();
    if (!nom) return fail("Le nom du fournisseur est obligatoire.");

    const cree = await prisma.fournisseur.create({
      data: {
        nom,
        contact: b.contact?.trim() || null,
        telephone: b.telephone?.trim() || null,
        email: b.email?.trim() || null,
        adresse: b.adresse?.trim() || null,
        categorie: b.categorie?.trim() || "Divers",
      },
    });
    return ok(mapFournisseur(cree), 201);
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}
