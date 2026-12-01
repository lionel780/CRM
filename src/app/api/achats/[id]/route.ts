import { prisma } from "@/lib/server/prisma";
import { mapBonCommande } from "@/lib/server/dto";
import { fail, lireJson, messageErreur, ok } from "@/lib/server/http";
import { verifierAcces } from "@/lib/server/auth-guard";
import { peutAccederBoutique } from "@/lib/server/tenants";

export const runtime = "nodejs";

const STATUTS = ["brouillon", "envoye", "recu", "annule"] as const;
type Statut = (typeof STATUTS)[number];

type Corps = {
  statut?: Statut;
  dateLivraison?: string | null;
  note?: string;
};

function dateOuNull(valeur?: string | null): Date | null {
  if (!valeur) return null;
  const d = new Date(valeur);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const acces = await verifierAcces(["super_admin", "gerant"]);
    if (acces.response) return acces.response;

    const { id } = await params;
    const b = await lireJson<Corps>(req);
    const existe = await prisma.bonCommande.findUnique({ where: { id }, include: { lignes: true } });
    if (!existe) return fail("Bon de commande introuvable.", 404);
    if (!(await peutAccederBoutique(acces.session, existe.boutiqueId))) {
      return fail("Bon de commande non autorisé.", 403);
    }

    if (b.statut && !STATUTS.includes(b.statut)) {
      return fail("Statut invalide.");
    }

    if (existe.statut === "recu" && b.statut && b.statut !== "recu") {
      return fail("Un bon de commande déjà réceptionné ne peut plus changer de statut.");
    }

    if (b.statut === "recu" && existe.statut !== "recu") {
      const maj = await prisma.$transaction(async (tx) => {
        for (const ligne of existe.lignes) {
          if (!ligne.produitId) continue;
          await tx.produit.update({
            where: { id: ligne.produitId },
            data: { stock: { increment: ligne.quantite } },
          });
        }
        return tx.bonCommande.update({
          where: { id },
          data: { statut: "recu", recuLe: new Date() },
          include: { lignes: true, fournisseur: true },
        });
      });
      return ok(mapBonCommande(maj));
    }

    const maj = await prisma.bonCommande.update({
      where: { id },
      data: {
        statut: b.statut ?? undefined,
        dateLivraison: b.dateLivraison !== undefined ? dateOuNull(b.dateLivraison) : undefined,
        note: b.note !== undefined ? b.note.trim() || null : undefined,
      },
      include: { lignes: true, fournisseur: true },
    });
    return ok(mapBonCommande(maj));
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const acces = await verifierAcces(["super_admin", "gerant"]);
    if (acces.response) return acces.response;

    const { id } = await params;
    const existe = await prisma.bonCommande.findUnique({ where: { id } });
    if (!existe) return fail("Bon de commande introuvable.", 404);
    if (!(await peutAccederBoutique(acces.session, existe.boutiqueId))) {
      return fail("Bon de commande non autorisé.", 403);
    }
    if (existe.statut === "recu") {
      return fail("Impossible de supprimer un bon de commande déjà réceptionné.");
    }

    await prisma.bonCommande.delete({ where: { id } });
    return ok({ ok: true });
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}
