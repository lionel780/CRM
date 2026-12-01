"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { fcfa } from "@/lib/format";
import type { Fournisseur } from "@/lib/types";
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

type FormFournisseur = {
  id?: string;
  nom: string;
  contact: string;
  telephone: string;
  email: string;
  adresse: string;
  categorie: string;
};

const formVide: FormFournisseur = {
  nom: "",
  contact: "",
  telephone: "",
  email: "",
  adresse: "",
  categorie: "Divers",
};

export default function FournisseursPage() {
  const { state, addFournisseur, updateFournisseur, deleteFournisseur } = useApp();

  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("Toutes");
  const [modalOuvert, setModalOuvert] = useState(false);
  const [form, setForm] = useState<FormFournisseur>(formVide);
  const [erreur, setErreur] = useState("");
  const [aSupprimer, setASupprimer] = useState<Fournisseur | null>(null);

  const categories = useMemo(
    () => ["Toutes", ...Array.from(new Set(state.fournisseurs.map((f) => f.categorie)))],
    [state.fournisseurs],
  );

  const achatsParFournisseur = useMemo(() => {
    const map = new Map<string, { commandes: number; montant: number }>();
    for (const bc of state.bonsCommande) {
      const courant = map.get(bc.fournisseurId) ?? { commandes: 0, montant: 0 };
      courant.commandes += 1;
      if (bc.statut === "recu") courant.montant += bc.total;
      map.set(bc.fournisseurId, courant);
    }
    return map;
  }, [state.bonsCommande]);

  const filtres = useMemo(() => {
    const q = recherche.trim().toLowerCase();
    return state.fournisseurs.filter((f) => {
      const okQ =
        !q ||
        f.nom.toLowerCase().includes(q) ||
        (f.contact ?? "").toLowerCase().includes(q) ||
        (f.telephone ?? "").includes(q);
      const okCat = categorie === "Toutes" || f.categorie === categorie;
      return okQ && okCat;
    });
  }, [state.fournisseurs, recherche, categorie]);

  const actifs = state.fournisseurs.filter((f) => f.actif).length;
  const totalAchats = state.bonsCommande
    .filter((b) => b.statut === "recu")
    .reduce((s, b) => s + b.total, 0);

  function ouvrirAjout() {
    setForm(formVide);
    setErreur("");
    setModalOuvert(true);
  }

  function ouvrirEdition(f: Fournisseur) {
    setForm({
      id: f.id,
      nom: f.nom,
      contact: f.contact ?? "",
      telephone: f.telephone ?? "",
      email: f.email ?? "",
      adresse: f.adresse ?? "",
      categorie: f.categorie,
    });
    setErreur("");
    setModalOuvert(true);
  }

  function enregistrer() {
    if (!form.nom.trim()) return setErreur("Le nom du fournisseur est obligatoire.");

    const payload = {
      nom: form.nom.trim(),
      contact: form.contact.trim() || undefined,
      telephone: form.telephone.trim() || undefined,
      email: form.email.trim() || undefined,
      adresse: form.adresse.trim() || undefined,
      categorie: form.categorie.trim() || "Divers",
    };

    if (form.id) void updateFournisseur(form.id, payload);
    else void addFournisseur(payload);
    setModalOuvert(false);
  }

  return (
    <div>
      <PageHeader
        title="Fournisseurs"
        subtitle="Centralisez vos partenaires et suivez le volume d'achats de chaque fournisseur."
        actions={
          <Button icon="plus" onClick={ouvrirAjout}>
            Nouveau fournisseur
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard label="Fournisseurs" value={`${state.fournisseurs.length}`} sub="Répertoire total" icon="users" tone="emerald" />
        <StatCard label="Actifs" value={`${actifs}`} sub="Disponibles pour les achats" icon="check" tone="sky" />
        <StatCard label="Bons de commande" value={`${state.bonsCommande.length}`} sub="Toutes périodes" icon="truck" tone="violet" />
        <StatCard label="Achats réceptionnés" value={fcfa(totalAchats)} sub="Montant total reçu" icon="coins" tone="amber" />
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Rechercher un fournisseur, contact ou téléphone…"
              className={`${inputClass} pl-9`}
            />
          </div>
          <select value={categorie} onChange={(e) => setCategorie(e.target.value)} className={`${inputClass} sm:w-44`}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-neutral-50/70 text-[11px] uppercase tracking-wide text-neutral-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Fournisseur</th>
                <th className="px-4 py-3 font-semibold">Coordonnées</th>
                <th className="px-4 py-3 font-semibold">Catégorie</th>
                <th className="px-4 py-3 text-right font-semibold">Commandes</th>
                <th className="px-4 py-3 text-right font-semibold">Achats</th>
                <th className="px-4 py-3 font-semibold">Statut</th>
                <th className="px-4 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtres.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon="users"
                      title="Aucun fournisseur trouvé"
                      description="Ajoutez vos partenaires pour créer des bons de commande."
                      action={<Button icon="plus" onClick={ouvrirAjout}>Nouveau fournisseur</Button>}
                    />
                  </td>
                </tr>
              ) : (
                filtres.map((f) => {
                  const stats = achatsParFournisseur.get(f.id);
                  return (
                    <tr key={f.id} className="hover:bg-neutral-50/60">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-neutral-800">{f.nom}</p>
                        {f.contact ? <p className="text-[11px] text-neutral-400">{f.contact}</p> : null}
                      </td>
                      <td className="px-4 py-3 text-neutral-600">
                        <p>{f.telephone || "—"}</p>
                        {f.email ? <p className="text-[11px] text-neutral-400">{f.email}</p> : null}
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone="neutral">{f.categorie}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right text-neutral-700">{stats?.commandes ?? 0}</td>
                      <td className="px-4 py-3 text-right font-semibold text-neutral-900">{fcfa(stats?.montant ?? 0)}</td>
                      <td className="px-4 py-3">
                        {f.actif ? <Badge tone="success">Actif</Badge> : <Badge tone="neutral">Inactif</Badge>}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => void updateFournisseur(f.id, { actif: !f.actif })}
                            className="rounded-md px-2 py-1 text-[11px] font-semibold text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
                          >
                            {f.actif ? "Désactiver" : "Activer"}
                          </button>
                          <button
                            onClick={() => ouvrirEdition(f)}
                            className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800"
                            aria-label="Modifier"
                          >
                            <Icon name="edit" className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setASupprimer(f)}
                            className="rounded-md p-1.5 text-neutral-400 hover:bg-red-50 hover:text-red-600"
                            aria-label="Supprimer"
                          >
                            <Icon name="trash" className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        open={modalOuvert}
        onClose={() => setModalOuvert(false)}
        title={form.id ? "Modifier le fournisseur" : "Nouveau fournisseur"}
        description="Ces informations sont partagées avec les bons de commande."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOuvert(false)}>
              Annuler
            </Button>
            <Button icon="check" onClick={enregistrer}>
              Enregistrer
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelClass}>Nom du fournisseur</label>
            <input
              value={form.nom}
              onChange={(e) => setForm({ ...form, nom: e.target.value })}
              placeholder="Ex : Grossiste Sahel SARL"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Personne de contact</label>
            <input
              value={form.contact}
              onChange={(e) => setForm({ ...form, contact: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Téléphone</label>
            <input
              value={form.telephone}
              onChange={(e) => setForm({ ...form, telephone: e.target.value })}
              placeholder="+237…"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Catégorie</label>
            <input
              value={form.categorie}
              onChange={(e) => setForm({ ...form, categorie: e.target.value })}
              list="fournisseurs-categories"
              className={inputClass}
            />
            <datalist id="fournisseurs-categories">
              {categories.filter((c) => c !== "Toutes").map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>Adresse</label>
            <input
              value={form.adresse}
              onChange={(e) => setForm({ ...form, adresse: e.target.value })}
              className={inputClass}
            />
          </div>
          {erreur ? (
            <p className="sm:col-span-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{erreur}</p>
          ) : null}
        </div>
      </Modal>

      <Modal
        open={!!aSupprimer}
        onClose={() => setASupprimer(null)}
        title="Supprimer le fournisseur"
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
                if (aSupprimer) void deleteFournisseur(aSupprimer.id);
                setASupprimer(null);
              }}
            >
              Supprimer
            </Button>
          </>
        }
      >
        <p className="text-sm text-neutral-600">
          Voulez-vous vraiment supprimer <span className="font-semibold text-neutral-900">{aSupprimer?.nom}</span> ?
        </p>
      </Modal>
    </div>
  );
}
