"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { MODULES, type ModuleDef } from "@/lib/modules";
import { Badge, PageHeader } from "@/components/ui";
import { Icon } from "@/components/icons";

function CarteModule({ module, actif }: { module: ModuleDef; actif: boolean }) {
  const contenu = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
            actif ? "bg-emerald-50 text-emerald-600" : "bg-neutral-100 text-neutral-400"
          }`}
        >
          <Icon name={module.icon} className="h-5 w-5" />
        </span>
        {actif ? null : <Badge tone="neutral">Bientôt</Badge>}
      </div>
      <p className={`mt-4 text-sm font-semibold ${actif ? "text-neutral-900" : "text-neutral-500"}`}>
        {module.nom}
      </p>
      <p className="mt-1 text-xs leading-relaxed text-neutral-500">{module.description}</p>
      {actif ? (
        <p className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
          Ouvrir <Icon name="arrowRight" className="h-3.5 w-3.5" />
        </p>
      ) : null}
    </>
  );

  const classes = `block rounded-2xl border p-4 transition ${
    actif
      ? "border-neutral-200/70 bg-white shadow-[0_1px_2px_rgba(16,24,20,0.04)] hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
      : "border-dashed border-neutral-200 bg-neutral-50/60"
  }`;

  return actif && module.href ? (
    <Link href={module.href} className={classes}>
      {contenu}
    </Link>
  ) : (
    <div className={classes}>{contenu}</div>
  );
}

export default function ModulesPage() {
  const { state } = useApp();
  const role = state.utilisateur?.role ?? "gerant";
  const [voirPlanifies, setVoirPlanifies] = useState(false);

  const accessibles = useMemo(() => MODULES.filter((m) => m.roles.includes(role)), [role]);
  const disponibles = useMemo(() => accessibles.filter((m) => m.statut === "disponible"), [accessibles]);
  const planifies = useMemo(() => accessibles.filter((m) => m.statut === "planifie"), [accessibles]);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Applications"
        subtitle="Tous les outils de gestion disponibles pour votre entreprise."
      />

      <section>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {disponibles.map((module) => (
            <CarteModule key={module.cle} module={module} actif />
          ))}
        </div>
      </section>

      {planifies.length > 0 ? (
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-neutral-700">Modules à venir</h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                {planifies.length} application{planifies.length > 1 ? "s" : ""} en préparation.
              </p>
            </div>
            <button
              onClick={() => setVoirPlanifies((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50"
              aria-expanded={voirPlanifies}
            >
              {voirPlanifies ? "Masquer" : "Afficher"}
              <Icon
                name="chevronDown"
                className={`h-3.5 w-3.5 transition-transform ${voirPlanifies ? "rotate-180" : ""}`}
              />
            </button>
          </div>

          {voirPlanifies ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {planifies.map((module) => (
                <CarteModule key={module.cle} module={module} actif={false} />
              ))}
            </div>
          ) : null}
        </section>
      ) : null}
    </div>
  );
}
