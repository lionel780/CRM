"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useApp } from "@/lib/store";
import { MODULES, modulesParDomaine } from "@/lib/modules";
import { Badge, PageHeader } from "@/components/ui";
import { Icon } from "@/components/icons";

export default function ModulesPage() {
  const { state } = useApp();
  const role = state.utilisateur?.role ?? "gerant";

  const groupes = useMemo(
    () => modulesParDomaine(MODULES.filter((m) => m.roles.includes(role))),
    [role],
  );

  const disponibles = MODULES.filter((m) => m.statut === "disponible").length;

  return (
    <div>
      <PageHeader
        title="Tous les modules"
        subtitle={`${MODULES.length} applications métiers, ${disponibles} déjà disponibles dans votre espace.`}
      />

      <div className="space-y-7">
        {groupes.map((groupe) => (
          <section key={groupe.domaine}>
            <div className="mb-3 flex items-center gap-2">
              <h2 className="text-sm font-bold uppercase tracking-wide text-neutral-500">
                {groupe.domaine}
              </h2>
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-semibold text-neutral-500">
                {groupe.modules.length}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {groupe.modules.map((module) => {
                const actif = module.statut === "disponible" && module.href;
                const contenu = (
                  <>
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <Icon name={module.icon} className="h-5 w-5" />
                      </span>
                      {module.statut === "disponible" ? (
                        <Badge tone="success">Disponible</Badge>
                      ) : (
                        <Badge tone="warning">Bientôt</Badge>
                      )}
                    </div>
                    <p className="mt-3 text-sm font-semibold text-neutral-900">{module.nom}</p>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-500">{module.description}</p>
                    {actif ? (
                      <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                        Ouvrir <Icon name="arrowRight" className="h-3.5 w-3.5" />
                      </p>
                    ) : null}
                  </>
                );

                const classes = `rounded-2xl border p-4 transition ${
                  actif
                    ? "border-neutral-200/80 bg-white shadow-[0_1px_2px_rgba(16,24,20,0.04)] hover:border-emerald-300 hover:shadow-md"
                    : "border-dashed border-neutral-200 bg-neutral-50/50"
                }`;

                return actif ? (
                  <Link key={module.cle} href={module.href!} className={classes}>
                    {contenu}
                  </Link>
                ) : (
                  <div key={module.cle} className={classes}>
                    {contenu}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
