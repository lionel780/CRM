import { prisma } from "@/lib/server/prisma";
import { mapBonCommande } from "@/lib/server/dto";
import { fail, lireJson, messageErreur, ok } from "@/lib/server/http";
import { prochainNumeroBonCommande } from "@/lib/server/queries";
import { verifierAcces } from "@/lib/server/auth-guard";
import { boutiquesAutorisees, peutAccederBoutique } from "@/lib/server/tenants";

export const runtime = "nodejs";

type LigneCorps = {
  produitId?: string;
  nom?: string;
  prixUnitaire?: number;
  quantite?: number;
};

type Corps = {
  boutiqueId?: string;
  fournisseurId?: string;
  dateLivraison?: string;
  note?: string;
  lignes?: LigneCorps[];
};

function dateOuNull(valeur?: string): Date | null {
  if (!valeur) return null;
  const d = new Date(valeur);
  return Number.isNaN(d.getTime()) ? null : d;
}

export async function GET() {
  try {
    const acces = await verifierAcces(["super_admin", "gerant"]);
    if (acces.response) return acces.response;

    const boutiqueIds = await boutiquesAutorisees(acces.session);
    const where = boutiqueIds ? { boutiqueId: { in: boutiqueIds } } : {};

    const bons = await prisma.bonCommande.findMany({
      where,
      include: { lignes: true, fournisseur: true },
      orderBy: { date: "desc" },
    });
    return ok(bons.map(mapBonCommande));
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}

export async function POST(req: Request) {
  try {
    const acces = await verifierAcces(["super_admin", "gerant"]);
    if (acces.response) return acces.response;
    const session = acces.session;

    const b = await lireJson<Corps>(req);
    if (!b.boutiqueId) return fail("Sélectionnez une boutique.");
    if (!(await peutAccederBoutique(session, b.boutiqueId))) {
      return fail("Boutique non autorisée.", 403);
    }
    if (!b.fournisseurId) return fail("Sélectionnez un fournisseur.");
    if (!b.lignes || b.lignes.length === 0) {
      return fail("Ajoutez au moins une ligne au bon de commande.");
    }

    const fournisseur = await prisma.fournisseur.findUnique({ where: { id: b.fournisseurId } });
    if (!fournisseur) return fail("Fournisseur introuvable.", 404);
    if (!fournisseur.actif) return fail("Ce fournisseur est désactivé.");

    const lignes: {
      produitId: string | null;
      nom: string;
      prixUnitaire: number;
      quantite: number;
    }[] = [];

    for (const l of b.lignes) {
      const quantite = Math.round(Number(l.quantite ?? 0));
      if (!quantite || quantite <= 0) {
        return fail("Chaque ligne doit avoir une quantité supérieure à 0.");
      }

      const produitId = l.produitId?.trim();
      if (produitId) {
        const produit = await prisma.produit.findUnique({ where: { id: produitId } });
        if (!produit || produit.boutiqueId !== b.boutiqueId) {
          return fail("Produit invalide pour cette boutique.");
        }
        lignes.push({
          produitId,
          nom: produit.nom,
          prixUnitaire: produit.prixAchat,
          quantite,
        });
      } else {
        const nom = l.nom?.trim();
        const prixUnitaire = Math.round(Number(l.prixUnitaire ?? 0));
        if (!nom) return fail("Une ligne libre doit avoir un libellé.");
        if (!prixUnitaire || prixUnitaire <= 0) {
          return fail("Une ligne libre doit avoir un prix unitaire supérieur à 0.");
        }
        lignes.push({ produitId: null, nom, prixUnitaire, quantite });
      }
    }

    const sousTotal = lignes.reduce((s, l) => s + l.prixUnitaire * l.quantite, 0);
    const parametres = await prisma.parametres.findUnique({ where: { id: 1 } });
    const tauxTva = parametres?.tva ?? 0;
    const tva = Math.round((sousTotal * tauxTva) / 100);
    const total = sousTotal + tva;

    const cree = await prisma.bonCommande.create({
      data: {
        numero: await prochainNumeroBonCommande(),
        boutiqueId: b.boutiqueId,
        fournisseurId: b.fournisseurId,
        dateLivraison: dateOuNull(b.dateLivraison),
        note: b.note?.trim() || null,
        sousTotal,
        tva,
        total,
        lignes: { create: lignes },
      },
      include: { lignes: true, fournisseur: true },
    });

    return ok(mapBonCommande(cree), 201);
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}
