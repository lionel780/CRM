import { prisma } from "@/lib/server/prisma";
import { appParCle } from "@/lib/apps";
import { fail, lireJson, messageErreur, ok } from "@/lib/server/http";
import { verifierAcces } from "@/lib/server/auth-guard";
import { peutAccederBoutique } from "@/lib/server/tenants";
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

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ module: string; id: string }> },
) {
  try {
    const { module: cle, id } = await params;
    const app = appParCle(cle);
    if (!app) return fail("Module introuvable.", 404);

    const acces = await verifierAcces(app.roles);
    if (acces.response) return acces.response;
    const session = acces.session;

    const existe = await prisma.moduleRecord.findUnique({ where: { id } });
    if (!existe || existe.module !== cle) return fail("Enregistrement introuvable.", 404);
    if (existe.boutiqueId && !(await peutAccederBoutique(session, existe.boutiqueId))) {
      return fail("Enregistrement non autorisé.", 403);
    }

    const b = await lireJson<Corps>(req);

    let boutiqueId = existe.boutiqueId;
    if (b.boutiqueId !== undefined) {
      if (b.boutiqueId === "") {
        boutiqueId = null;
      } else {
        if (!(await peutAccederBoutique(session, b.boutiqueId))) {
          return fail("Boutique non autorisée.", 403);
        }
        boutiqueId = b.boutiqueId;
      }
    }

    const actuelles = (existe.donnees ?? {}) as Record<string, string | number>;
    const source = b.valeurs ? { ...actuelles, ...b.valeurs } : actuelles;
    const { valeurs, erreur } = sanitizeValeurs(app, source);
    if (erreur) return fail(erreur);

    if (b.statut && !app.statuts.includes(b.statut)) return fail("Statut invalide.");

    const maj = await prisma.moduleRecord.update({
      where: { id },
      data: {
        boutiqueId,
        titre: texteValeur(app, valeurs),
        montant: montantValeur(app, valeurs),
        date: dateValeur(app, valeurs),
        donnees: jsonValeurs(valeurs),
        statut: b.statut ?? existe.statut,
      },
    });

    return ok(mapRecord(maj));
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ module: string; id: string }> },
) {
  try {
    const { module: cle, id } = await params;
    const app = appParCle(cle);
    if (!app) return fail("Module introuvable.", 404);

    const acces = await verifierAcces(app.roles);
    if (acces.response) return acces.response;

    const existe = await prisma.moduleRecord.findUnique({ where: { id } });
    if (!existe || existe.module !== cle) return fail("Enregistrement introuvable.", 404);
    if (existe.boutiqueId && !(await peutAccederBoutique(acces.session, existe.boutiqueId))) {
      return fail("Enregistrement non autorisé.", 403);
    }

    await prisma.moduleRecord.delete({ where: { id } });
    return ok({ ok: true });
  } catch (e) {
    return fail(messageErreur(e), 500);
  }
}
