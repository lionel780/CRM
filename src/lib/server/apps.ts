import type { ModuleRecord as PModuleRecord, Prisma } from "@prisma/client";
import type { AppDef, AppRecord } from "../apps";

export function mapRecord(r: PModuleRecord): AppRecord {
  return {
    id: r.id,
    module: r.module,
    boutiqueId: r.boutiqueId ?? undefined,
    titre: r.titre,
    statut: r.statut,
    montant: r.montant ?? undefined,
    date: r.date.toISOString(),
    donnees: (r.donnees ?? {}) as Record<string, string | number>,
    createdAt: r.createdAt.toISOString(),
  };
}

export function sanitizeValeurs(
  app: AppDef,
  valeurs: Record<string, unknown> | undefined,
): { valeurs: Record<string, string | number>; erreur?: string } {
  const resultat: Record<string, string | number> = {};
  const source = valeurs ?? {};

  for (const champ of app.champs) {
    const brut = source[champ.cle];

    if (champ.type === "nombre" || champ.type === "montant") {
      if (brut === undefined || brut === null || brut === "") {
        if (champ.requis) return { valeurs: resultat, erreur: `Le champ « ${champ.label} » est obligatoire.` };
        continue;
      }
      const n = Math.round(Number(brut));
      if (Number.isNaN(n)) {
        return { valeurs: resultat, erreur: `Le champ « ${champ.label} » doit être un nombre.` };
      }
      resultat[champ.cle] = champ.type === "montant" ? Math.max(0, n) : n;
      continue;
    }

    const texte = typeof brut === "string" ? brut.trim() : brut === undefined || brut === null ? "" : String(brut).trim();
    if (!texte) {
      if (champ.requis) return { valeurs: resultat, erreur: `Le champ « ${champ.label} » est obligatoire.` };
      continue;
    }
    if (champ.type === "select" && champ.options && !champ.options.includes(texte)) {
      return { valeurs: resultat, erreur: `Valeur invalide pour « ${champ.label} ».` };
    }
    resultat[champ.cle] = texte;
  }

  return { valeurs: resultat };
}

export function dateValeur(app: AppDef, valeurs: Record<string, string | number>): Date {
  const brut = valeurs[app.champDate];
  if (brut) {
    const d = new Date(String(brut));
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date();
}

export function texteValeur(app: AppDef, valeurs: Record<string, string | number>): string {
  const brut = valeurs[app.champTitre];
  return brut === undefined || brut === "" ? "Sans titre" : String(brut);
}

export function montantValeur(app: AppDef, valeurs: Record<string, string | number>): number | null {
  if (!app.champMontant) return null;
  const brut = valeurs[app.champMontant];
  if (brut === undefined || brut === "") return null;
  const n = Number(brut);
  return Number.isFinite(n) ? Math.round(n) : null;
}

export function jsonValeurs(valeurs: Record<string, string | number>): Prisma.InputJsonValue {
  return valeurs as Prisma.InputJsonValue;
}
