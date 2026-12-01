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
  actif?: boolean;
};

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const acces = await verifierAcces(["super_admin", "gerant"]);
    if (acces.response) return acces.response;

    const { id } = await params;
    const b = await lireJson<Corps>(req);
    const existe = await prisma.fournisseur.findUnique({ where: { id } });
    if (!existe) return fail("Fournisseur introuvable.", 404);

    const maj = await prisma.fournisseur.update({
      where: { id },
      data: {
        nom: b.nom?.trim() || undefined,
        contact: b.contact !== undefined ? b.contact.trim() || null : undefined,
        telephone: b.telephone !== undefined ? b.telephone.trim() || null : undefined,
        email: b.email !== undefined ? b.email.trim() || null : undefined,
        adresse: b.adresse !== undefined ? b.adresse.trim() || null : undefined,
        categorie: b.categorie?.trim() || undefined,
        actif: typeof b.actif === "boolean" ? b.actif : undefined,
      },
    });
    return ok(mapFournisseur(maj));
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const acces = await verifierAcces(["super_admin", "gerant"]);
    if (acces.response) return acces.response;

    const { id } = await params;
    const existe = await prisma.fournisseur.findUnique({ where: { id } });
    if (!existe) return fail("Fournisseur introuvable.", 404);

    const achats = await prisma.bonCommande.count({ where: { fournisseurId: id } });
    if (achats > 0) {
      return fail(
        "Ce fournisseur est lié à des bons de commande. Désactivez-le plutôt que de le supprimer.",
      );
    }

    await prisma.fournisseur.delete({ where: { id } });
    return ok({ ok: true });
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}
