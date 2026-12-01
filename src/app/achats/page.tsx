"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { fcfa, formatDate } from "@/lib/format";
import type { BonCommande, StatutBonCommande } from "@/lib/types";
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

type FormLigne = {
  key: string;
  produitId: string;
  nom: string;
  prixUnitaire: string;
  quantite: string;
};

type FormBonCommande = {
  boutiqueId: string;
  fournisseurId: string;
  dateLivraison: string;
  note: string;
  lignes: FormLigne[];
};

function nouvelleCle(): string {
  return Math.random().toString(36).slice(2);
}

function ligneVide(): FormLigne {
  return { key: nouvelleCle(), produitId: "", nom: "", prixUnitaire: "", quantite: "1" };
}

const STATUTS: { valeur: StatutBonCommande | "tous"; label: string }[] = [
  { valeur: "tous", label: "Tous" },
  { valeur: "brouillon", label: "Brouillon" },
  { valeur: "envoye", label: "Envoyé" },
  { valeur: "recu", label: "Réceptionné" },
  { valeur: "annule", label: "Annulé" },
];

const TONS: Record<StatutBonCommande, "neutral" | "info" | "success" | "danger"> = {
  brouillon: "neutral",
  envoye: "info",
  recu: "success",
  annule: "danger",
};

const LIBELLES: Record<StatutBonCommande, string> = {
  brouillon: "Brouillon",
  envoye: "Envoyé",
  recu: "Réceptionné",
  annule: "Annulé",
};

export default function AchatsPage() {
  const { state, creerBonCommande, changerStatutBonCommande, deleteBonCommande } = useApp();
  const active = state.boutiqueActiveId;

  const boutiquesActives = useMemo(() => state.boutiques.filter((b) => b.actif), [state.boutiques]);
  const fournisseursActifs = useMemo(
    () => state.fournisseurs.filter((f) => f.actif),
    [state.fournisseurs],
  );

  const [recherche, setRecherche] = useState("");
  const [statut, setStatut] = useState<StatutBonCommande | "tous">("tous");
  const [modalOuvert, setModalOuvert] = useState(false);
  const [form, setForm] = useState<FormBonCommande>({
    boutiqueId: "",
    fournisseurId: "",
    dateLivraison: "",
    note: "",
    lignes: [ligneVide()],
  });
  const [erreur, setErreur] = useState("");
  const [aRecevoir, setARecevoir] = useState<BonCommande | null>(null);
  const [aSupprimer, setASupprimer] = useState<BonCommande | null>(null);

  const bons = useMemo(
    () => state.bonsCommande.filter((b) => (active === "all" ? true : b.boutiqueId === active)),
    [state.bonsCommande, active],
  );

  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return bons.filter((b) => {
      const okQ =
        !q || b.numero.toLowerCase().includes(q) || b.fournisseurNom.toLowerCase().includes(q);
      const okStatut = statut === "tous" || b.statut === statut;
      return okQ && okStatut;
    });
  }, [bons, recherche, statut]);

  const enAttente = bons.filter((b) => b.statut === "brouillon" || b.statut === "envoye");
  const recus = bons.filter((b) => b.statut === "recu");
  const montantEngage = bons
    .filter((b) => b.statut !== "annule")
    .reduce((s, b) => s + b.total, 0);

  const produitsForm = useMemo(
    () => state.produits.filter((p) => p.boutiqueId === form.boutiqueId),
    [state.produits, form.boutiqueId],
  );

  const totalForm = useMemo(() => {
    const sousTotal = form.lignes.reduce((s, l) => {
      const produit = produitsForm.find((p) => p.id === l.produitId);
      const prix = produit ? produit.prixAchat : Number(l.prixUnitaire) || 0;
      const qte = Number(l.quantite) || 0;
      return s + prix * qte;
    }, 0);
    const tva = Math.round((sousTotal * state.parametres.tva) / 100);
    return { sousTotal, tva, total: sousTotal + tva };
  }, [form.lignes, produitsForm, state.parametres.tva]);

  const boutiqueNom = (id: string) => state.boutiques.find((b) => b.id === id)?.nom ?? "—";

  function ouvrirAjout() {
    const bId = active !== "all" ? active : boutiquesActives[0]?.id ?? "";
    setForm({
      boutiqueId: bId,
      fournisseurId: fournisseursActifs[0]?.id ?? "",
      dateLivraison: "",
      note: "",
      lignes: [ligneVide()],
    });
    setErreur("");
    setModalOuvert(true);
  }

  function majLigne(key: string, patch: Partial<FormLigne>) {
    setForm((f) => ({
      ...f,
      lignes: f.lignes.map((l) => (l.key === key ? { ...l, ...patch } : l)),
    }));
  }

  function enregistrer() {
    if (!form.boutiqueId) return setErreur("Sélectionnez une boutique.");
    if (!form.fournisseurId) return setErreur("Sélectionnez un fournisseur.");

    const lignes = [];
    for (const l of form.lignes) {
      const quantite = Math.round(Number(l.quantite) || 0);
      if (quantite <= 0) return setErreur("Chaque ligne doit avoir une quantité supérieure à 0.");
      if (l.produitId) {
        lignes.push({ produitId: l.produitId, quantite });
      } else {
        if (!l.nom.trim()) return setErreur("Renseignez le libellé des lignes libres.");
        const prixUnitaire = Math.round(Number(l.prixUnitaire) || 0);
        if (prixUnitaire <= 0) return setErreur("Renseignez un prix unitaire pour les lignes libres.");
        lignes.push({ nom: l.nom.trim(), prixUnitaire, quantite });
      }
    }

    void creerBonCommande({
      boutiqueId: form.boutiqueId,
      fournisseurId: form.fournisseurId,
      dateLivraison: form.dateLivraison || undefined,
      note: form.note.trim() || undefined,
      lignes,
    });
    setModalOuvert(false);
  }

  return (
    <div>
      <PageHeader
        title="Achats"
        subtitle="Créez vos bons de commande et réceptionnez la marchandise pour mettre à jour le stock."
        actions={
          <Button icon="plus" onClick={ouvrirAjout}>
            Nouveau bon de commande
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Bons de commande" value={`${bons.length}`} sub="Toutes périodes" icon="truck" tone="emerald" />
        <StatCard label="En attente" value={`${enAttente.length}`} sub="Brouillon ou envoyés" icon="clock" tone="amber" />
        <StatCard label="Réceptionnés" value={`${recus.length}`} sub="Stock mis à jour" icon="check" tone="sky" />
        <StatCard label="Montant engagé" value={fcfa(montantEngage)} sub="Hors bons annulés" icon="coins" tone="violet" />
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher par numéro ou fournisseur…"
              className={`${inputClass} pl-9`}
            />
          </div>
          <select
            value={statut}
            onChange={(e) => setStatut(e.target.value as StatutBonCommande | "tous")}
            className={`${inputClass} sm:w-44`}
          >
            {STATUTS.map((s) => (
              <option key={s.valeur} value={s.valeur}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-neutral-50/70 text-[11px] uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Numéro</th>
                <th className="px-4 py-3 font-semibold">Fournisseur</th>
                <th className="px-4 py-3 font-semibold">Boutique</th>
                <th className="px-4 py-3 font-semibold">Dates</th>
                <th className="px-4 py-3 text-right font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Statut</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtres.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon="truck"
                      title="Aucun bon de commande"
                      description="Créez un bon de commande pour réapprovisionner vos boutiques."
                      action={<Button icon="plus" onClick={ouvrirAjout}>Nouveau bon de commande</Button>}
                    />
                  </td>
                </tr>
              ) : (
                filtres.map((b) => (
                  <tr key={b.id} className="hover:bg-neutral-50/60">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-neutral-800">{b.numero}</p>
                      <p className="text-[11px] text-neutral-400">{b.lignes.length} ligne(s)</p>
                    </td>
                    <td className="px-4 py-3 text-neutral-600">{b.fournisseurNom}</td>
                    <td className="px-4 py-3 text-neutral-600">{boutiqueNom(b.boutiqueId)}</td>
                    <td className="px-4 py-3 text-neutral-600">
                      <p>{formatDate(b.date)}</p>
                      {b.dateLivraison ? (
                        <p className="text-[11px] text-neutral-400">Livraison {formatDate(b.dateLivraison)}</p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-neutral-900">{fcfa(b.total)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={TONS[b.statut]}>{LIBELLES[b.statut]}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {b.statut === "brouillon" ? (
                          <button
                            onClick={() => void changerStatutBonCommande(b.id, "envoye")}
                            className="rounded-md px-2 py-1 text-[11px] font-semibold text-sky-600 hover:bg-sky-50"
                          >
                            Envoyer
                          </button>
                        ) : null}
                        {b.statut !== "recu" && b.statut !== "annule" ? (
                          <button
                            onClick={() => setARecevoir(b)}
                            className="rounded-md px-2 py-1 text-[11px] font-semibold text-emerald-600 hover:bg-emerald-50"
                          >
                            Réceptionner
                          </button>
                        ) : null}
                        <button
                          onClick={() => setASupprimer(b)}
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
        title="Nouveau bon de commande"
        description="La réception ajoute automatiquement les quantités au stock."
        wide
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOuvert(false)}>
              Annuler
            </Button>
            <Button icon="check" onClick={enregistrer}>
              Créer le bon
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Boutique</label>
            <select
              value={form.boutiqueId}
              onChange={(e) => setForm({ ...form, boutiqueId: e.target.value })}
              className={inputClass}
            >
              <option value="">Sélectionner…</option>
              {boutiquesActives.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.nom}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Fournisseur</label>
            <select
              value={form.fournisseurId}
              onChange={(e) => setForm({ ...form, fournisseurId: e.target.value })}
              className={inputClass}
            >
              <option value="">Sélectionner…</option>
              {fournisseursActifs.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nom}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Livraison prévue</label>
            <input
              type="date"
              value={form.dateLivraison}
              onChange={(e) => setForm({ ...form, dateLivraison: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Note</label>
            <input
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="Référence, conditions…"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <div className="mb-2 flex items-center justify-between">
              <label className={labelClass + " mb-0"}>Lignes</label>
              <Button
                variant="secondary"
                icon="plus"
                onClick={() => setForm((f) => ({ ...f, lignes: [...f.lignes, ligneVide()] }))}
              >
                Ajouter une ligne
              </Button>
            </div>

            <div className="space-y-2">
              {form.lignes.map((l) => {
                const produit = produitsForm.find((p) => p.id === l.produitId);
                return (
                  <div key={l.key} className="rounded-xl border border-neutral-200 p-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                      <div className="sm:col-span-6">
                        <label className={labelClass}>Produit</label>
                        <select
                          value={l.produitId}
                          onChange={(e) => majLigne(l.key, { produitId: e.target.value })}
                          className={inputClass}
                        >
                          <option value="">Autre / ligne libre</option>
                          {produitsForm.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.nom} — {fcfa(p.prixAchat)}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Quantité</label>
                        <input
                          type="number"
                          min={1}
                          value={l.quantite}
                          onChange={(e) => majLigne(l.key, { quantite: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        {produit ? (
                          <>
                            <label className={labelClass}>Prix d&apos;achat</label>
                            <div className={inputClass + " bg-neutral-50 text-neutral-500"}>{fcfa(produit.prixAchat)}</div>
                          </>
                        ) : (
                          <>
                            <label className={labelClass}>Libellé</label>
                            <input
                              value={l.nom}
                              onChange={(e) => majLigne(l.key, { nom: e.target.value })}
                              placeholder="Article"
                              className={inputClass}
                            />
                          </>
                        )}
                      </div>
                      <div className="flex items-end justify-end sm:col-span-1">
                        <button
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              lignes: f.lignes.length > 1 ? f.lignes.filter((x) => x.key !== l.key) : f.lignes,
                            }))
                          }
                          className="rounded-md p-2 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                          aria-label="Retirer la ligne"
                        >
                          <Icon name="trash" className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    {!produit ? (
                      <div className="mt-2 max-w-[200px]">
                        <label className={labelClass}>Prix unitaire (FCFA)</label>
                        <input
                          type="number"
                          inputMode="numeric"
                          value={l.prixUnitaire}
                          onChange={(e) => majLigne(l.key, { prixUnitaire: e.target.value })}
                          className={inputClass}
                        />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="sm:col-span-2 rounded-xl bg-neutral-50 px-4 py-3 text-sm">
            <div className="flex justify-between text-neutral-600">
              <span>Sous-total</span>
              <span>{fcfa(totalForm.sousTotal)}</span>
            </div>
            <div className="mt-1 flex justify-between text-neutral-600">
              <span>TVA ({state.parametres.tva}%)</span>
              <span>{fcfa(totalForm.tva)}</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-neutral-200 pt-2 font-bold text-neutral-900">
              <span>Total</span>
              <span>{fcfa(totalForm.total)}</span>
            </div>
          </div>

          {erreur ? (
            <p className="sm:col-span-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{erreur}</p>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={!!aRecevoir}
        onClose={() => setARecevoir(null)}
        title="Réceptionner le bon de commande"
        description="Les quantités seront ajoutées au stock de la boutique."
        footer={
          <>
            <Button variant="secondary" onClick={() => setARecevoir(null)}>
              Annuler
            </Button>
            <Button
              icon="check"
              onClick={() => {
                if (aRecevoir) void changerStatutBonCommande(aRecevoir.id, "recu");
                setARecevoir(null);
              }}
            >
              Confirmer la réception
            </Button>
          </>
        }
      >
        <p className="text-sm text-neutral-600">
          Confirmer la réception de <span className="font-semibold text-neutral-900">{aRecevoir?.numero}</span> auprès de{" "}
          <span className="font-semibold text-neutral-900">{aRecevoir?.fournisseurNom}</span> ? Le stock sera
          incrémenté de {aRecevoir?.lignes.length} ligne(s).
        </p>
      </Modal>

      <Modal
        open={!!aSupprimer}
        onClose={() => setASupprimer(null)}
        title="Supprimer le bon de commande"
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
                if (aSupprimer) void deleteBonCommande(aSupprimer.id);
                setASupprimer(null);
              }}
            >
              Supprimer
            </Button>
          </>
        }
      >
        <p className="text-sm text-neutral-600">
          Voulez-vous vraiment supprimer <span className="font-semibold text-neutral-900">{aSupprimer?.numero}</span> ?
        </p>
      </Modal>
    </div>
  );
}
