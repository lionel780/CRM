import { prisma } from "@/lib/server/prisma";
import { appParCle } from "@/lib/apps";
import { fail, lireJson, messageErreur, ok } from "@/lib/server/http";
import { verifierAcces } from "@/lib/server/auth-guard";
import { boutiquesAutorisees, peutAccederBoutique } from "@/lib/server/tenants";
import {
  dateValeur,
  jsonValeurs,
  mapRecord,
  montantValeur,
  sanitizeValeurs,
  texteValeur,
} from "@/lib/server/apps";

export const runtime = "nodejs";

type Corps = {
  boutiqueId?: string;
  statut?: string;
  valeurs?: Record<string, unknown>;
};

export async function GET(_req: Request, { params }: { params: Promise<{ module: string }> }) {
  try {
    const { module: cle } = await params;
    const app = appParCle(cle);
    if (!app) return fail("Module introuvable.", 404);

    const acces = await verifierAcces(app.roles);
    if (acces.response) return acces.response;

    const boutiqueIds = await boutiquesAutorisees(acces.session);
    const where = {
      module: cle,
      ...(boutiqueIds
        ? { OR: [{ boutiqueId: { in: boutiqueIds } }, { boutiqueId: null }] }
        : {}),
    };

    const records = await prisma.moduleRecord.findMany({
      where,
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });
    return ok(records.map(mapRecord));
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}

export async function POST(req: Request, { params }: { params: Promise<{ module: string }> }) {
  try {
    const { module: cle } = await params;
    const app = appParCle(cle);
    if (!app) return fail("Module introuvable.", 404);

    const acces = await verifierAcces(app.roles);
    if (acces.response) return acces.response;
    const session = acces.session;

    const b = await lireJson<Corps>(req);
    const { valeurs, erreur } = sanitizeValeurs(app, b.valeurs);
    if (erreur) return fail(erreur);

    let boutiqueId: string | null = null;
    if (b.boutiqueId) {
      if (!(await peutAccederBoutique(session, b.boutiqueId))) {
        return fail("Boutique non autorisée.", 403);
      }
      boutiqueId = b.boutiqueId;
    } else if (session.role === "vendeur") {
      boutiqueId = session.boutiqueId ?? null;
    }

    const statut = b.statut && app.statuts.includes(b.statut) ? b.statut : app.statuts[0];

    const cree = await prisma.moduleRecord.create({
      data: {
        module: cle,
        boutiqueId,
        titre: texteValeur(app, valeurs),
        statut,
        montant: montantValeur(app, valeurs),
        date: dateValeur(app, valeurs),
        donnees: jsonValeurs(valeurs),
      },
    });

    return ok(mapRecord(cree), 201);
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}
