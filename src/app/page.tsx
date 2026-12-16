"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useApp } from "@/lib/store";
import { addDays, dayKey, fcfa, formatDateCourt, formatHeure, jourSemaine } from "@/lib/format";
import { downloadCsv } from "@/lib/export";
import { Card, PageHeader, StatCard } from "@/components/ui";
import { RevenueChart } from "@/components/Charts";
import { Icon, type IconName } from "@/components/icons";

const ACCES_RAPIDE: {
  href: string;
  label: string;
  description: string;
  icon: IconName;
  tone: string;
}[] = [
  {
    href: "/ventes",
    label: "Nouvelle vente",
    description: "Encaisser un client",
    icon: "cart",
    tone: "bg-emerald-50 text-emerald-600",
  },
  {
    href: "/stock",
    label: "Gérer le stock",
    description: "Produits et inventaire",
    icon: "box",
    tone: "bg-sky-50 text-sky-600",
  },
  {
    href: "/factures",
    label: "Créer une facture",
    description: "Facturer un client",
    icon: "file",
    tone: "bg-amber-50 text-amber-600",
  },
  {
    href: "/rapports",
    label: "Voir les rapports",
    description: "Analyser l'activité",
    icon: "trendUp",
    tone: "bg-violet-50 text-violet-600",
  },
];

export default function DashboardPage() {
  const { state } = useApp();
  const active = state.boutiqueActiveId;

  const produits = useMemo(
    () => state.produits.filter((p) => active === "all" || p.boutiqueId === active),
    [state.produits, active],
  );
  const ventes = useMemo(
    () => state.ventes.filter((v) => active === "all" || v.boutiqueId === active),
    [state.ventes, active],
  );
  const factures = useMemo(
    () => state.factures.filter((f) => active === "all" || f.boutiqueId === active),
    [state.factures, active],
  );

  const today = useMemo(() => new Date(), []);
  const todayKey = dayKey(today);
  const hierKey = dayKey(addDays(today, -1));

  const ventesJour = ventes.filter((v) => dayKey(new Date(v.date)) === todayKey);
  const ventesHier = ventes.filter((v) => dayKey(new Date(v.date)) === hierKey);

  const caJour = ventesJour.reduce((s, v) => s + v.total, 0);
  const caHier = ventesHier.reduce((s, v) => s + v.total, 0);
  const evolution = caHier > 0 ? Math.round(((caJour - caHier) / caHier) * 100) : null;

  const prixAchat = useMemo(() => {
    const m = new Map<string, number>();
    state.produits.forEach((p) => m.set(p.id, p.prixAchat));
    return m;
  }, [state.produits]);

  const margeJour = ventesJour.reduce(
    (s, v) =>
      s +
      v.lignes.reduce(
        (ls, l) => ls + (l.prixUnitaire - (prixAchat.get(l.produitId) ?? l.prixUnitaire * 0.7)) * l.quantite,
        0,
      ),
    0,
  );

  const creances =
    factures.filter((f) => f.statut !== "payee" && f.statut !== "brouillon").reduce((s, f) => s + f.total, 0) +
    ventes.filter((v) => v.statut === "credit").reduce((s, v) => s + v.total, 0);

  const alertes = useMemo(
    () =>
      produits
        .filter((p) => p.stock <= p.seuil)
        .sort((a, b) => a.stock / Math.max(1, a.seuil) - b.stock / Math.max(1, b.seuil)),
    [produits],
  );

  const serie7j = useMemo(
    () =>
      Array.from({ length: 7 }).map((_, idx) => {
        const i = 6 - idx;
        const d = addDays(today, -i);
        const key = dayKey(d);
        const value = ventes.filter((v) => dayKey(new Date(v.date)) === key).reduce((s, v) => s + v.total, 0);
        return { label: jourSemaine(d), value, highlight: i === 0 };
      }),
    [ventes, today],
  );

  const total7j = serie7j.reduce((s, d) => s + d.value, 0);

  const dernieresVentes = useMemo(
    () => [...ventes].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5),
    [ventes],
  );

  const boutiqueNom = (id: string) => state.boutiques.find((b) => b.id === id)?.nom ?? "—";

  function exporter() {
    const rows: (string | number)[][] = [["Jour", "Chiffre d'affaires (FCFA)"]];
    serie7j.forEach((d) => rows.push([d.label, d.value]));
    rows.push([], ["Total 7 jours", total7j]);
    downloadCsv("boutika-ca-7jours.csv", rows);
  }

  return (
    <div className="space-y-7">
      <PageHeader
        title={`Bonjour, ${state.utilisateur?.nom ?? state.parametres.entreprise}`}
        subtitle={
          state.utilisateur?.role === "super_admin"
            ? "Voici l'activité de votre réseau aujourd'hui."
            : "Voici l'activité de vos boutiques aujourd'hui."
        }
        actions={
          <Link
            href="/ventes"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
          >
            <Icon name="plus" className="h-4 w-4" /> Nouvelle vente
          </Link>
        }
      />

      {alertes.length > 0 ? (
        <Link
          href="/stock"
          className="flex items-center gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 px-4 py-3 text-sm text-amber-900 transition hover:bg-amber-50"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
            <Icon name="alert" className="h-4 w-4" />
          </span>
          <span className="flex-1 font-medium">
            {alertes.length} produit{alertes.length > 1 ? "s" : ""} à réapprovisionner
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
            Voir le stock <Icon name="arrowRight" className="h-3.5 w-3.5" />
          </span>
        </Link>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Ventes du jour"
          value={fcfa(caJour)}
          sub={`${ventesJour.length} vente${ventesJour.length > 1 ? "s" : ""} aujourd'hui`}
          icon="trendUp"
          tone="emerald"
          trend={
            evolution !== null
              ? { value: `${evolution >= 0 ? "+" : ""}${evolution}% vs hier`, up: evolution >= 0 }
              : undefined
          }
        />
        <StatCard
          label="Marge du jour"
          value={fcfa(margeJour)}
          sub={caJour > 0 ? `${Math.round((margeJour / caJour) * 100)}% de marge` : "Aucune vente"}
          icon="cash"
          tone="sky"
        />
        <StatCard
          label="À encaisser"
          value={fcfa(creances)}
          sub="Factures et crédits clients"
          icon="file"
          tone="amber"
        />
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-neutral-500">Accès rapide</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {ACCES_RAPIDE.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group flex items-center gap-3 rounded-2xl border border-neutral-200/70 bg-white p-4 shadow-[0_1px_2px_rgba(16,24,20,0.04)] transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
            >
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${action.tone}`}>
                <Icon name={action.icon} className="h-5 w-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-neutral-900">{action.label}</span>
                <span className="hidden truncate text-xs text-neutral-500 sm:block">{action.description}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="p-5 sm:p-6 xl:col-span-2">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-neutral-900">Chiffre d&apos;affaires</h2>
              <p className="mt-0.5 text-xs text-neutral-500">
                7 derniers jours · Total {fcfa(total7j)}
              </p>
            </div>
            <button
              onClick={exporter}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800"
            >
              <Icon name="download" className="h-3.5 w-3.5" /> CSV
            </button>
          </div>
          <RevenueChart data={serie7j} height={200} />
        </Card>

        <Card className="overflow-hidden">
          <div className="flex items-center justify-between px-5 py-5">
            <h2 className="text-base font-bold text-neutral-900">Dernières ventes</h2>
            <Link href="/ventes" className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
              Tout voir
            </Link>
          </div>
          <div className="divide-y divide-neutral-100 border-t border-neutral-100">
            {dernieresVentes.length === 0 ? (
              <p className="px-5 py-10 text-center text-sm text-neutral-400">Aucune vente enregistrée.</p>
            ) : (
              dernieresVentes.map((v) => (
                <div key={v.id} className="flex items-center gap-3 px-5 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-neutral-800">{v.numero}</p>
                    <p className="truncate text-[11px] text-neutral-500">
                      {formatDateCourt(v.date)} · {formatHeure(v.date)} · {boutiqueNom(v.boutiqueId)}
                    </p>
                  </div>
                  <p className="shrink-0 text-xs font-bold text-neutral-900">{fcfa(v.total)}</p>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
