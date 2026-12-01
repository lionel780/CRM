import type { IconName } from "@/components/icons";
import type { Role } from "./types";

export type ChampType =
  | "texte"
  | "email"
  | "telephone"
  | "nombre"
  | "montant"
  | "date"
  | "select"
  | "textarea";

export interface ChampDef {
  cle: string;
  label: string;
  type: ChampType;
  options?: string[];
  requis?: boolean;
  placeholder?: string;
}

export interface AppDef {
  cle: string;
  nom: string;
  description: string;
  icon: IconName;
  roles: Role[];
  statuts: string[];
  champTitre: string;
  champMontant?: string;
  champDate: string;
  champs: ChampDef[];
}

export interface AppRecord {
  id: string;
  module: string;
  boutiqueId?: string;
  titre: string;
  statut: string;
  montant?: number;
  date: string;
  donnees: Record<string, string | number>;
  createdAt: string;
}

const TOUS: Role[] = ["super_admin", "gerant", "vendeur"];
const GESTION: Role[] = ["super_admin", "gerant"];
const ADMIN: Role[] = ["super_admin"];

export const APPS: AppDef[] = [
  {
    cle: "crm",
    nom: "CRM & opportunités",
    description: "Prospects, pipeline commercial et relances.",
    icon: "target",
    roles: GESTION,
    statuts: ["Nouveau", "Qualifié", "Proposition", "Gagné", "Perdu"],
    champTitre: "societe",
    champMontant: "valeur",
    champDate: "prochaineAction",
    champs: [
      { cle: "societe", label: "Société / prospect", type: "texte", requis: true, placeholder: "Ex : Ets Kembo" },
      { cle: "contact", label: "Contact", type: "texte", placeholder: "Nom du décideur" },
      { cle: "telephone", label: "Téléphone", type: "telephone", placeholder: "+237…" },
      { cle: "valeur", label: "Valeur estimée", type: "montant" },
      { cle: "probabilite", label: "Probabilité (%)", type: "nombre" },
      { cle: "prochaineAction", label: "Prochaine action", type: "date" },
      { cle: "notes", label: "Notes", type: "textarea", placeholder: "Besoin, historique, objections…" },
    ],
  },
  {
    cle: "pos-avance",
    nom: "Point de vente avancé",
    description: "Caisse tactile, sessions et multi-caisses.",
    icon: "store",
    roles: TOUS,
    statuts: ["Ouverte", "Fermée"],
    champTitre: "session",
    champMontant: "fondCaisse",
    champDate: "ouverture",
    champs: [
      { cle: "session", label: "Session de caisse", type: "texte", requis: true, placeholder: "Ex : Caisse 1 — Matin" },
      { cle: "caissier", label: "Caissier", type: "texte" },
      { cle: "fondCaisse", label: "Fond de caisse", type: "montant" },
      { cle: "ouverture", label: "Date d'ouverture", type: "date" },
      { cle: "ecart", label: "Écart constaté", type: "montant" },
      { cle: "note", label: "Observations", type: "textarea" },
    ],
  },
  {
    cle: "abonnements",
    nom: "Abonnements & Location",
    description: "Contrats récurrents et facturation périodique.",
    icon: "repeat",
    roles: GESTION,
    statuts: ["Actif", "Suspendu", "Résilié"],
    champTitre: "client",
    champMontant: "montant",
    champDate: "echeance",
    champs: [
      { cle: "client", label: "Client", type: "texte", requis: true },
      { cle: "offre", label: "Offre / matériel loué", type: "texte" },
      { cle: "montant", label: "Montant récurrent", type: "montant" },
      { cle: "periodicite", label: "Périodicité", type: "select", options: ["Mensuel", "Trimestriel", "Annuel"] },
      { cle: "echeance", label: "Prochaine échéance", type: "date" },
      { cle: "notes", label: "Clauses / notes", type: "textarea" },
    ],
  },
  {
    cle: "signature",
    nom: "Signature électronique",
    description: "Signature en ligne des devis et contrats.",
    icon: "pen",
    roles: GESTION,
    statuts: ["En attente", "Signé", "Refusé"],
    champTitre: "document",
    champDate: "dateEnvoi",
    champs: [
      { cle: "document", label: "Document", type: "texte", requis: true, placeholder: "Ex : Contrat de bail 2026" },
      { cle: "signataire", label: "Signataire", type: "texte" },
      { cle: "email", label: "Email du signataire", type: "email" },
      { cle: "dateEnvoi", label: "Date d'envoi", type: "date" },
      { cle: "reference", label: "Référence", type: "texte" },
    ],
  },
  {
    cle: "comptabilite",
    nom: "Comptabilité",
    description: "Grand livre, journaux et rapprochement bancaire.",
    icon: "coins",
    roles: GESTION,
    statuts: ["Brouillon", "Validé"],
    champTitre: "libelle",
    champMontant: "debit",
    champDate: "dateEcriture",
    champs: [
      { cle: "libelle", label: "Libellé de l'écriture", type: "texte", requis: true },
      { cle: "journal", label: "Journal", type: "select", options: ["Ventes", "Achats", "Banque", "Caisse", "OD"] },
      { cle: "debit", label: "Débit", type: "montant" },
      { cle: "credit", label: "Crédit", type: "montant" },
      { cle: "dateEcriture", label: "Date", type: "date" },
      { cle: "reference", label: "Référence", type: "texte" },
    ],
  },
  {
    cle: "notes-frais",
    nom: "Notes de frais",
    description: "Dépenses des employés et remboursements.",
    icon: "receipt",
    roles: GESTION,
    statuts: ["Soumise", "Approuvée", "Remboursée", "Refusée"],
    champTitre: "employe",
    champMontant: "montant",
    champDate: "dateDepense",
    champs: [
      { cle: "employe", label: "Employé", type: "texte", requis: true },
      { cle: "categorie", label: "Catégorie", type: "select", options: ["Transport", "Hébergement", "Repas", "Fournitures", "Autre"] },
      { cle: "montant", label: "Montant", type: "montant" },
      { cle: "dateDepense", label: "Date de la dépense", type: "date" },
      { cle: "justificatif", label: "Justificatif", type: "texte", placeholder: "N° reçu, facture…" },
    ],
  },
  {
    cle: "fabrication",
    nom: "Fabrication (MRP)",
    description: "Nomenclatures et ordres de fabrication.",
    icon: "factory",
    roles: GESTION,
    statuts: ["Planifié", "En cours", "Terminé"],
    champTitre: "produit",
    champDate: "dateDebut",
    champs: [
      { cle: "produit", label: "Produit fabriqué", type: "texte", requis: true },
      { cle: "quantite", label: "Quantité", type: "nombre" },
      { cle: "dateDebut", label: "Début", type: "date" },
      { cle: "dateFin", label: "Fin prévue", type: "date" },
      { cle: "atelier", label: "Atelier", type: "texte" },
    ],
  },
  {
    cle: "maintenance",
    nom: "Maintenance",
    description: "Planification des interventions sur équipements.",
    icon: "wrench",
    roles: GESTION,
    statuts: ["Planifiée", "En cours", "Résolue"],
    champTitre: "equipement",
    champMontant: "cout",
    champDate: "dateIntervention",
    champs: [
      { cle: "equipement", label: "Équipement", type: "texte", requis: true },
      { cle: "type", label: "Type", type: "select", options: ["Préventive", "Curative", "Contrôle"] },
      { cle: "technicien", label: "Technicien", type: "texte" },
      { cle: "dateIntervention", label: "Date d'intervention", type: "date" },
      { cle: "cout", label: "Coût", type: "montant" },
    ],
  },
  {
    cle: "employes",
    nom: "Employés",
    description: "Dossiers du personnel centralisés.",
    icon: "briefcase",
    roles: GESTION,
    statuts: ["Actif", "Congé", "Sortie"],
    champTitre: "nomComplet",
    champMontant: "salaire",
    champDate: "embauche",
    champs: [
      { cle: "nomComplet", label: "Nom complet", type: "texte", requis: true },
      { cle: "poste", label: "Poste", type: "texte" },
      { cle: "telephone", label: "Téléphone", type: "telephone" },
      { cle: "email", label: "Email", type: "email" },
      { cle: "embauche", label: "Date d'embauche", type: "date" },
      { cle: "salaire", label: "Salaire mensuel", type: "montant" },
    ],
  },
  {
    cle: "conges",
    nom: "Congés",
    description: "Demandes et validation des absences.",
    icon: "calendar",
    roles: GESTION,
    statuts: ["Demandé", "Approuvé", "Refusé"],
    champTitre: "employe",
    champDate: "debut",
    champs: [
      { cle: "employe", label: "Employé", type: "texte", requis: true },
      { cle: "type", label: "Type de congé", type: "select", options: ["Annuel", "Maladie", "Maternité", "Sans solde"] },
      { cle: "debut", label: "Début", type: "date" },
      { cle: "fin", label: "Fin", type: "date" },
      { cle: "motif", label: "Motif", type: "textarea" },
    ],
  },
  {
    cle: "recrutement",
    nom: "Recrutement",
    description: "Pipeline de recrutement et candidatures.",
    icon: "users",
    roles: GESTION,
    statuts: ["Candidature", "Entretien", "Offre", "Embauché", "Refusé"],
    champTitre: "candidat",
    champDate: "entretien",
    champs: [
      { cle: "candidat", label: "Candidat", type: "texte", requis: true },
      { cle: "poste", label: "Poste visé", type: "texte" },
      { cle: "telephone", label: "Téléphone", type: "telephone" },
      { cle: "email", label: "Email", type: "email" },
      { cle: "entretien", label: "Date d'entretien", type: "date" },
      { cle: "source", label: "Source", type: "texte", placeholder: "LinkedIn, recommandation…" },
    ],
  },
  {
    cle: "evaluations",
    nom: "Évaluations",
    description: "Entretiens et performance des équipes.",
    icon: "trendUp",
    roles: GESTION,
    statuts: ["Planifiée", "Réalisée"],
    champTitre: "employe",
    champDate: "dateEvaluation",
    champs: [
      { cle: "employe", label: "Employé", type: "texte", requis: true },
      { cle: "periode", label: "Période", type: "texte", placeholder: "S1 2026" },
      { cle: "evaluateur", label: "Évaluateur", type: "texte" },
      { cle: "dateEvaluation", label: "Date", type: "date" },
      { cle: "note", label: "Note / 100", type: "nombre" },
    ],
  },
  {
    cle: "site-web",
    nom: "Site web & eCommerce",
    description: "Boutique en ligne connectée au stock.",
    icon: "globe",
    roles: GESTION,
    statuts: ["Brouillon", "Publié"],
    champTitre: "page",
    champDate: "publication",
    champs: [
      { cle: "page", label: "Page", type: "texte", requis: true, placeholder: "Accueil, Catalogue…" },
      { cle: "url", label: "Lien", type: "texte" },
      { cle: "visiteurs", label: "Visiteurs", type: "nombre" },
      { cle: "publication", label: "Date de publication", type: "date" },
      { cle: "description", label: "Contenu / description", type: "textarea" },
    ],
  },
  {
    cle: "email-sms",
    nom: "Email & SMS",
    description: "Campagnes marketing automatisées.",
    icon: "megaphone",
    roles: GESTION,
    statuts: ["Brouillon", "Planifiée", "Envoyée"],
    champTitre: "campagne",
    champDate: "dateEnvoi",
    champs: [
      { cle: "campagne", label: "Campagne", type: "texte", requis: true },
      { cle: "canal", label: "Canal", type: "select", options: ["Email", "SMS", "WhatsApp"] },
      { cle: "audience", label: "Audience", type: "nombre" },
      { cle: "envoyes", label: "Envoyés", type: "nombre" },
      { cle: "dateEnvoi", label: "Date d'envoi", type: "date" },
    ],
  },
  {
    cle: "reseaux-sociaux",
    nom: "Réseaux sociaux",
    description: "Publications et planification sociale.",
    icon: "share",
    roles: GESTION,
    statuts: ["Brouillon", "Planifiée", "Publiée"],
    champTitre: "publication",
    champDate: "datePlanifiee",
    champs: [
      { cle: "publication", label: "Publication", type: "texte", requis: true },
      { cle: "reseau", label: "Réseau", type: "select", options: ["Facebook", "Instagram", "WhatsApp", "TikTok", "LinkedIn"] },
      { cle: "datePlanifiee", label: "Date planifiée", type: "date" },
      { cle: "lien", label: "Lien", type: "texte" },
    ],
  },
  {
    cle: "evenements",
    nom: "Événements & Enquêtes",
    description: "Organisation d'événements et feedback.",
    icon: "calendar",
    roles: GESTION,
    statuts: ["Planifié", "Ouvert", "Clôturé"],
    champTitre: "titreEvent",
    champMontant: "budget",
    champDate: "debut",
    champs: [
      { cle: "titreEvent", label: "Événement", type: "texte", requis: true },
      { cle: "lieu", label: "Lieu", type: "texte" },
      { cle: "debut", label: "Date", type: "date" },
      { cle: "participants", label: "Participants", type: "nombre" },
      { cle: "budget", label: "Budget", type: "montant" },
    ],
  },
  {
    cle: "projet",
    nom: "Projet",
    description: "Planification et suivi des tâches.",
    icon: "clipboard",
    roles: GESTION,
    statuts: ["À faire", "En cours", "Terminé"],
    champTitre: "tache",
    champDate: "echeance",
    champs: [
      { cle: "tache", label: "Tâche", type: "texte", requis: true },
      { cle: "responsable", label: "Responsable", type: "texte" },
      { cle: "echeance", label: "Échéance", type: "date" },
      { cle: "priorite", label: "Priorité", type: "select", options: ["Basse", "Normale", "Haute"] },
      { cle: "avancement", label: "Avancement (%)", type: "nombre" },
    ],
  },
  {
    cle: "feuilles-temps",
    nom: "Feuilles de temps",
    description: "Temps passé par employé et par tâche.",
    icon: "clock",
    roles: GESTION,
    statuts: ["Saisie", "Validée"],
    champTitre: "employe",
    champDate: "jour",
    champs: [
      { cle: "employe", label: "Employé", type: "texte", requis: true },
      { cle: "tache", label: "Tâche", type: "texte" },
      { cle: "projet", label: "Projet", type: "texte" },
      { cle: "heures", label: "Heures", type: "nombre" },
      { cle: "jour", label: "Jour", type: "date" },
    ],
  },
  {
    cle: "helpdesk",
    nom: "Service après-vente",
    description: "Tickets d'assistance et suivi SLA.",
    icon: "headset",
    roles: GESTION,
    statuts: ["Ouvert", "En cours", "Résolu", "Fermé"],
    champTitre: "sujet",
    champDate: "ouverture",
    champs: [
      { cle: "sujet", label: "Sujet", type: "texte", requis: true },
      { cle: "client", label: "Client", type: "texte" },
      { cle: "priorite", label: "Priorité", type: "select", options: ["Basse", "Normale", "Haute", "Urgente"] },
      { cle: "ouverture", label: "Date d'ouverture", type: "date" },
      { cle: "description", label: "Description", type: "textarea" },
    ],
  },
  {
    cle: "rendez-vous",
    nom: "Rendez-vous",
    description: "Prise de rendez-vous en ligne.",
    icon: "calendar",
    roles: GESTION,
    statuts: ["Planifié", "Confirmé", "Annulé", "Terminé"],
    champTitre: "client",
    champDate: "dateRdv",
    champs: [
      { cle: "client", label: "Client", type: "texte", requis: true },
      { cle: "objet", label: "Objet", type: "texte" },
      { cle: "dateRdv", label: "Date", type: "date" },
      { cle: "heure", label: "Heure", type: "texte", placeholder: "09:30" },
      { cle: "lieu", label: "Lieu", type: "texte" },
    ],
  },
  {
    cle: "services-iap",
    nom: "Services intégrés (IAP)",
    description: "OCR/IA, courrier postal et génération de prospects.",
    icon: "spark",
    roles: ADMIN,
    statuts: ["Actif", "Épuisé"],
    champTitre: "service",
    champMontant: "cout",
    champDate: "dateActivation",
    champs: [
      { cle: "service", label: "Service", type: "texte", requis: true, placeholder: "OCR, Snailmail, Lead generation…" },
      { cle: "fournisseur", label: "Fournisseur", type: "texte" },
      { cle: "credits", label: "Crédits restants", type: "nombre" },
      { cle: "cout", label: "Coût engagé", type: "montant" },
      { cle: "dateActivation", label: "Date d'activation", type: "date" },
    ],
  },
  {
    cle: "studio",
    nom: "Personnalisation",
    description: "Studio sans code et modules métiers spécifiques.",
    icon: "settings",
    roles: ADMIN,
    statuts: ["Brouillon", "Actif"],
    champTitre: "personnalisation",
    champDate: "dateCreation",
    champs: [
      { cle: "personnalisation", label: "Personnalisation", type: "texte", requis: true },
      { cle: "moduleLie", label: "Module lié", type: "texte" },
      { cle: "type", label: "Type", type: "select", options: ["Champ", "Vue", "Automatisation", "Workflow"] },
      { cle: "dateCreation", label: "Date", type: "date" },
      { cle: "description", label: "Description", type: "textarea" },
    ],
  },
];

export const APPS_PAR_CLE = new Map(APPS.map((a) => [a.cle, a]));

export function appParCle(cle: string): AppDef | undefined {
  return APPS_PAR_CLE.get(cle);
}

type Ton = "success" | "warning" | "danger" | "info" | "neutral" | "violet";

export function tonStatut(statut: string): Ton {
  const s = statut.toLowerCase();
  if (/(gagn|termin|sign|actif|approuv|valid|publi|résol|resol|reçu|recu|rembours|confirm|embauch)/.test(s)) {
    return "success";
  }
  if (/(perdu|refus|annul|épuis|epuis|sortie)/.test(s)) return "danger";
  if (/(en cours|envoy|planifi|ouvert|offre|entretien)/.test(s)) return "info";
  if (/(brouillon|saisie|soumis|demand|à faire|a faire|nouveau|candidature)/.test(s)) {
    return "warning";
  }
  return "neutral";
}
