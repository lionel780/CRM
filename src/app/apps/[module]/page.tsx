"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { useApp } from "@/lib/store";
import { appParCle, tonStatut, type AppDef, type AppRecord } from "@/lib/apps";
import { fcfa, formatDate } from "@/lib/format";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  PageHeader,
  StatCard,
  inputClass,
  labelClass,
} from "@/components/ui";
import { Icon } from "@/components/icons";

function dateDuJour(): string {
  return new Date().toISOString().slice(0, 10);
}

function formVide(app: AppDef, boutiqueId: string): Record<string, string> {
  const valeurs: Record<string, string> = {};
  for (const champ of app.champs) {
    if (champ.type === "date") valeurs[champ.cle] = dateDuJour();
    else if (champ.type === "select") valeurs[champ.cle] = champ.options?.[0] ?? "";
    else valeurs[champ.cle] = "";
  }
  return { ...valeurs, __boutiqueId: boutiqueId };
}

function formDepuis(app: AppDef, record: AppRecord, boutiqueId: string): Record<string, string> {
  const valeurs: Record<string, string> = {};
  for (const champ of app.champs) {
    const brut = record.donnees?.[champ.cle];
    valeurs[champ.cle] = brut === undefined || brut === null ? "" : String(brut);
  }
  return { ...valeurs, __boutiqueId: record.boutiqueId ?? boutiqueId };
}

export default function AppModulePage() {
  const params = useParams<{ module: string }>();
  const cle = Array.isArray(params?.module) ? params.module[0] : (params?.module ?? "");
  const app = appParCle(cle);

  const { state } = useApp();
  const role = state.utilisateur?.role ?? "gerant";
  const boutiquesActives = useMemo(() => state.boutiques.filter((b) => b.actif), [state.boutiques]);
  const active = state.boutiqueActiveId;

  const [records, setRecords] = useState<AppRecord[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreurChargement, setErreurChargement] = useState<string | null>(null);
  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState("Tous");
  const [modalOuvert, setModalOuvert] = useState(false);
  const [editionId, setEditionId] = useState<string | null>(null);
  const [form, setForm] = useState<Record<string, string>>({});
  const [statutForm, setStatutForm] = useState("");
  const [erreur, setErreur] = useState("");
  const [aSupprimer, setASupprimer] = useState<AppRecord | null>(null);

  const autorise = !!app && app.roles.includes(role);

  async function recharger() {
    if (!app || !app.roles.includes(role)) return;
    try {
      const res = await fetch(`/api/apps/${app.cle}`, { cache: "no-store" });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data && typeof data === "object" && "error" in data ? String(data.error) : "Erreur serveur");
      }
      setRecords(Array.isArray(data) ? (data as AppRecord[]) : []);
      setErreurChargement(null);
    } catch (e) {
      setErreurChargement(e instanceof Error ? e.message : "Erreur de chargement");
    } finally {
      setChargement(false);
    }
  }

  useEffect(() => {
    if (!app || !app.roles.includes(role)) return;
    let annule = false;
    (async () => {
      try {
        const res = await fetch(`/api/apps/${app.cle}`, { cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (!annule) {
          setRecords(res.ok && Array.isArray(data) ? (data as AppRecord[]) : []);
          setErreurChargement(
            res.ok
              ? null
              : data && typeof data === "object" && "error" in data
                ? String(data.error)
                : "Erreur de chargement",
          );
        }
      } catch (e) {
        if (!annule) setErreurChargement(e instanceof Error ? e.message : "Erreur de chargement");
      } finally {
        if (!annule) setChargement(false);
      }
    })();
    return () => {
      annule = true;
    };
  }, [app, role]);

  const visibles = useMemo(() => {
    if (!app) return [];
    const q = recherche.trim().toLowerCase();
    return records.filter((r) => {
      if (active !== "all" && r.boutiqueId && r.boutiqueId !== active) return false;
      if (statut !== "Tous" && r.statut !== statut) return false;
      if (!q) return true;
      const dansDonnees = Object.values(r.donnees ?? {}).some((v) => String(v).toLowerCase().includes(q));
      return r.titre.toLowerCase().includes(q) || dansDonnees;
    });
  }, [app, records, recherche, statut, active]);

  const totalMontant = visibles.reduce((s, r) => s + (r.montant ?? 0), 0);
  const realises = visibles.filter((r) => tonStatut(r.statut) === "success").length;

  const champSecondaire = app?.champs.find(
    (c) => c.cle !== app.champTitre && (c.type === "texte" || c.type === "select"),
  );

  const boutiqueNom = (id?: string) => (id ? state.boutiques.find((b) => b.id === id)?.nom ?? "—" : "Toutes");

  function ouvrirAjout() {
    if (!app) return;
    const bId = active !== "all" ? active : boutiquesActives[0]?.id ?? "";
    setEditionId(null);
    setForm(formVide(app, bId));
    setStatutForm(app.statuts[0]);
    setErreur("");
    setModalOuvert(true);
  }

  function ouvrirEdition(r: AppRecord) {
    if (!app) return;
    const bId = active !== "all" ? active : boutiquesActives[0]?.id ?? "";
    setEditionId(r.id);
    setForm(formDepuis(app, r, bId));
    setStatutForm(r.statut);
    setErreur("");
    setModalOuvert(true);
  }

  async function enregistrer() {
    if (!app) return;
    for (const champ of app.champs) {
      if (champ.requis && !form[champ.cle]?.trim()) {
        return setErreur(`Le champ « ${champ.label} » est obligatoire.`);
      }
    }

    const { __boutiqueId, ...valeurs } = form;
    const corps = {
      boutiqueId: __boutiqueId || "",
      statut: statutForm,
      valeurs,
    };

    try {
      const url = editionId ? `/api/apps/${app.cle}/${editionId}` : `/api/apps/${app.cle}`;
      const res = await fetch(url, {
        method: editionId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corps),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data && typeof data === "object" && "error" in data ? String(data.error) : "Erreur serveur");
      }
      setModalOuvert(false);
      await recharger();
    } catch (e) {
      setErreur(e instanceof Error ? e.message : "Erreur serveur");
    }
  }

  async function supprimer(id: string) {
    if (!app) return;
    setASupprimer(null);
    try {
      await fetch(`/api/apps/${app.cle}/${id}`, { method: "DELETE" });
      await recharger();
    } catch {
      // silencieux : le rechargement affiche l'état réel
    }
  }

  if (!app) {
    return (
      <Card>
        <EmptyState icon="grid" title="Module introuvable" description="Cette application n'existe pas." />
      </Card>
    );
  }

  if (!autorise) {
    return (
      <Card>
        <EmptyState
          icon="alert"
          title="Accès non autorisé"
          description={`L'application « ${app.nom} » est réservée à un autre rôle.`}
        />
      </Card>
    );
  }

  return (
    <div>
      <PageHeader
        title={app.nom}
        subtitle={app.description}
        actions={
          <Button icon="plus" onClick={ouvrirAjout}>
            Nouvel enregistrement
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Enregistrements" value={`${visibles.length}`} sub="Vue filtrée" icon={app.icon} tone="emerald" />
        <StatCard
          label="Clôturés"
          value={`${realises}`}
          sub={app.statuts[app.statuts.length - 1]}
          icon="check"
          tone="sky"
        />
        <StatCard
          label="En cours"
          value={`${visibles.length - realises}`}
          sub="À traiter"
          icon="clock"
          tone="amber"
        />
        {app.champMontant ? (
          <StatCard label="Montant cumulé" value={fcfa(totalMontant)} sub="Sur la vue filtrée" icon="coins" tone="violet" />
        ) : (
          <StatCard label="Statuts" value={`${app.statuts.length}`} sub="Étapes du flux" icon="target" tone="violet" />
        )}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher…"
              className={`${inputClass} pl-9`}
            />
          </div>
          <select value={statut} onChange={(e) => setStatut(e.target.value)} className={`${inputClass} sm:w-48`}>
            <option>Tous</option>
            {app.statuts.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-neutral-50/70 text-[11px] uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-3 font-semibold">{app.champs.find((c) => c.cle === app.champTitre)?.label ?? "Intitulé"}</th>
                {champSecondaire ? <th className="px-4 py-3 font-semibold">{champSecondaire.label}</th> : null}
                <th className="px-4 py-3 font-semibold">Boutique</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                {app.champMontant ? <th className="px-4 py-3 text-right font-semibold">Montant</th> : null}
                <th className="px-4 py-3 font-semibold">Statut</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {chargement ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-sm text-neutral-500">
                    Chargement…
                  </td>
                </tr>
              ) : erreurChargement ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState icon="alert" title="Impossible de charger les données" description={erreurChargement} />
                  </td>
                </tr>
              ) : visibles.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={app.icon}
                      title="Aucun enregistrement"
                      description="Créez votre premier enregistrement pour démarrer."
                      action={<Button icon="plus" onClick={ouvrirAjout}>Nouvel enregistrement</Button>}
                    />
                  </td>
                </tr>
              ) : (
                visibles.map((r) => (
                  <tr key={r.id} className="hover:bg-neutral-50/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-neutral-800">{r.titre}</p>
                    </td>
                    {champSecondaire ? (
                      <td className="px-4 py-3 text-neutral-600">
                        {r.donnees?.[champSecondaire.cle] ? String(r.donnees[champSecondaire.cle]) : "—"}
                      </td>
                    ) : null}
                    <td className="px-4 py-3 text-neutral-600">{boutiqueNom(r.boutiqueId)}</td>
                    <td className="px-4 py-3 text-neutral-600">{formatDate(r.date)}</td>
                    {app.champMontant ? (
                      <td className="px-4 py-3 text-right font-semibold text-neutral-900">{fcfa(r.montant ?? 0)}</td>
                    ) : null}
                    <td className="px-4 py-3">
                      <Badge tone={tonStatut(r.statut)}>{r.statut}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => ouvrirEdition(r)}
                          className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
                          aria-label="Modifier"
                        >
                          <Icon name="edit" className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setASupprimer(r)}
                          className="rounded-md p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                          aria-label="Supprimer"
                        >
                          <Icon name="trash" className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={modalOuvert}
        onClose={() => setModalOuvert(false)}
        title={editionId ? "Modifier l'enregistrement" : "Nouvel enregistrement"}
        description={app.description}
        wide
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOuvert(false)}>
              Annuler
            </Button>
            <Button icon="check" onClick={() => void enregistrer()}>
              Enregistrer
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Statut</label>
            <select value={statutForm} onChange={(e) => setStatutForm(e.target.value)} className={inputClass}>
              {app.statuts.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Boutique</label>
            <select
              value={form.__boutiqueId ?? ""}
              onChange={(e) => setForm({ ...form, __boutiqueId: e.target.value })}
              className={inputClass}
            >
              <option value="">Toutes les boutiques</option>
              {boutiquesActives.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nom}
                </option>
              ))}
            </select>
          </div>

          {app.champs.map((champ) => (
            <div key={champ.cle} className={champ.type === "textarea" ? "sm:col-span-2" : ""}>
              <label className={labelClass}>
                {champ.label}
                {champ.requis ? <span className="text-red-500"> *</span> : null}
              </label>
              {champ.type === "select" ? (
                <select
                  value={form[champ.cle] ?? ""}
                  onChange={(e) => setForm({ ...form, [champ.cle]: e.target.value })}
                  className={inputClass}
                >
                  <option value="">—</option>
                  {champ.options?.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : champ.type === "textarea" ? (
                <textarea
                  value={form[champ.cle] ?? ""}
                  onChange={(e) => setForm({ ...form, [champ.cle]: e.target.value })}
                  placeholder={champ.placeholder}
                  rows={3}
                  className={inputClass}
                />
              ) : (
                <input
                  type={
                    champ.type === "date"
                      ? "date"
                      : champ.type === "nombre" || champ.type === "montant"
                        ? "number"
                        : champ.type === "email"
                          ? "email"
                          : champ.type === "telephone"
                            ? "tel"
                            : "text"
                  }
                  inputMode={champ.type === "montant" ? "numeric" : undefined}
                  value={form[champ.cle] ?? ""}
                  onChange={(e) => setForm({ ...form, [champ.cle]: e.target.value })}
                  placeholder={champ.placeholder}
                  className={inputClass}
                />
              )}
            </div>
          ))}

          {erreur ? (
            <p className="sm:col-span-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{erreur}</p>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={!!aSupprimer}
        onClose={() => setASupprimer(null)}
        title="Supprimer l'enregistrement"
        description="Cette action est définitive."
        footer={
          <>
            <Button variant="secondary" onClick={() => setASupprimer(null)}>
              Annuler
            </Button>
            <Button
              variant="danger"
              icon="trash"
              onClick={() => {
                if (aSupprimer) void supprimer(aSupprimer.id);
              }}
            >
              Supprimer
            </Button>
          </>
        }
      >
        <p className="text-sm text-neutral-600">
          Voulez-vous vraiment supprimer{" "}
          <span className="font-semibold text-neutral-900">{aSupprimer?.titre}</span> ?
        </p>
      </Modal>
    </div>
  );
}
