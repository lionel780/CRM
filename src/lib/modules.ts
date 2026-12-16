import type { IconName } from "@/components/icons";
import type { Role } from "./types";
import { APPS_PAR_CLE } from "./apps";

export type StatutModule = "disponible" | "planifie";

export const DOMAINES = [
  "Général",
  "Ventes & Relation client",
  "Finance & Comptabilité",
  "Achats, Stock & Production",
  "Ressources humaines",
  "Marketing & Site web",
  "Services & Projets",
  "Administration",
] as const;

export type DomaineModule = (typeof DOMAINES)[number];

export interface ModuleDef {
  cle: string;
  nom: string;
  description: string;
  domaine: DomaineModule;
  icon: IconName;
  href?: string;
  roles: Role[];
  statut: StatutModule;
}

const TOUS: Role[] = ["super_admin", "gerant", "vendeur"];
const GESTION: Role[] = ["super_admin", "gerant"];
const ADMIN: Role[] = ["super_admin"];

const MODULES_BASE: ModuleDef[] = [
  {
    cle: "dashboard",
    nom: "Tableau de bord",
    description: "Vue consolidée de l'activité de vos boutiques.",
    domaine: "Général",
    icon: "dashboard",
    href: "/",
    roles: GESTION,
    statut: "disponible",
  },
  {
    cle: "rapports",
    nom: "Rapports & analyses",
    description: "Chiffre d'affaires, marges et performances.",
    domaine: "Général",
    icon: "trendUp",
    href: "/rapports",
    roles: GESTION,
    statut: "disponible",
  },
  {
    cle: "ventes",
    nom: "Caisse / Ventes",
    description: "Encaissement, panier et décrément du stock.",
    domaine: "Ventes & Relation client",
    icon: "cart",
    href: "/ventes",
    roles: TOUS,
    statut: "disponible",
  },
  {
    cle: "devis",
    nom: "Devis",
    description: "Du devis à la facture en quelques clics.",
    domaine: "Ventes & Relation client",
    icon: "file",
    href: "/devis",
    roles: GESTION,
    statut: "disponible",
  },
  {
    cle: "factures",
    nom: "Factures",
    description: "Facturation clients, TVA et relances.",
    domaine: "Ventes & Relation client",
    icon: "file",
    href: "/factures",
    roles: GESTION,
    statut: "disponible",
  },
  {
    cle: "clients",
    nom: "Clients & dettes",
    description: "Fiches clients et suivi des encours.",
    domaine: "Ventes & Relation client",
    icon: "user",
    href: "/clients",
    roles: GESTION,
    statut: "disponible",
  },
  {
    cle: "rappels",
    nom: "Rappels",
    description: "Relances WhatsApp automatiques et manuelles.",
    domaine: "Ventes & Relation client",
    icon: "bell",
    href: "/rappels",
    roles: GESTION,
    statut: "disponible",
  },
  {
    cle: "paiements",
    nom: "Paiements",
    description: "Historique Mobile Money et espèces.",
    domaine: "Ventes & Relation client",
    icon: "wallet",
    href: "/paiements",
    roles: GESTION,
    statut: "disponible",
  },
  {
    cle: "crm",
    nom: "CRM & opportunités",
    description: "Prospects, pipeline commercial et relances.",
    domaine: "Ventes & Relation client",
    icon: "target",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "pos-avance",
    nom: "Point de vente avancé",
    description: "Caisse tactile, sessions et multi-caisses.",
    domaine: "Ventes & Relation client",
    icon: "store",
    roles: TOUS,
    statut: "planifie",
  },
  {
    cle: "abonnements",
    nom: "Abonnements & Location",
    description: "Contrats récurrents et facturation périodique.",
    domaine: "Ventes & Relation client",
    icon: "repeat",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "signature",
    nom: "Signature électronique",
    description: "Signature en ligne des devis et contrats.",
    domaine: "Ventes & Relation client",
    icon: "pen",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "comptabilite",
    nom: "Comptabilité",
    description: "Grand livre, journaux et rapprochement bancaire.",
    domaine: "Finance & Comptabilité",
    icon: "coins",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "notes-frais",
    nom: "Notes de frais",
    description: "Dépenses des employés et remboursements.",
    domaine: "Finance & Comptabilité",
    icon: "receipt",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "stock",
    nom: "Stock",
    description: "Produits, seuils d'alerte et mouvements.",
    domaine: "Achats, Stock & Production",
    icon: "box",
    href: "/stock",
    roles: TOUS,
    statut: "disponible",
  },
  {
    cle: "achats",
    nom: "Achats",
    description: "Bons de commande fournisseurs et réceptions.",
    domaine: "Achats, Stock & Production",
    icon: "truck",
    href: "/achats",
    roles: GESTION,
    statut: "disponible",
  },
  {
    cle: "fournisseurs",
    nom: "Fournisseurs",
    description: "Répertoire et historique d'achats.",
    domaine: "Achats, Stock & Production",
    icon: "users",
    href: "/fournisseurs",
    roles: GESTION,
    statut: "disponible",
  },
  {
    cle: "fabrication",
    nom: "Fabrication (MRP)",
    description: "Nomenclatures et ordres de fabrication.",
    domaine: "Achats, Stock & Production",
    icon: "factory",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "maintenance",
    nom: "Maintenance",
    description: "Planification des interventions sur équipements.",
    domaine: "Achats, Stock & Production",
    icon: "wrench",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "employes",
    nom: "Employés",
    description: "Dossiers du personnel centralisés.",
    domaine: "Ressources humaines",
    icon: "briefcase",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "conges",
    nom: "Congés",
    description: "Demandes et validation des absences.",
    domaine: "Ressources humaines",
    icon: "calendar",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "recrutement",
    nom: "Recrutement",
    description: "Pipeline de recrutement et candidatures.",
    domaine: "Ressources humaines",
    icon: "users",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "evaluations",
    nom: "Évaluations",
    description: "Entretiens et performance des équipes.",
    domaine: "Ressources humaines",
    icon: "trendUp",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "site-web",
    nom: "Site web & eCommerce",
    description: "Boutique en ligne connectée au stock.",
    domaine: "Marketing & Site web",
    icon: "globe",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "email-sms",
    nom: "Email & SMS",
    description: "Campagnes marketing automatisées.",
    domaine: "Marketing & Site web",
    icon: "megaphone",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "reseaux-sociaux",
    nom: "Réseaux sociaux",
    description: "Publications et planification sociale.",
    domaine: "Marketing & Site web",
    icon: "share",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "evenements",
    nom: "Événements & Enquêtes",
    description: "Organisation d'événements et feedback.",
    domaine: "Marketing & Site web",
    icon: "calendar",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "projet",
    nom: "Projet",
    description: "Planification et suivi des tâches.",
    domaine: "Services & Projets",
    icon: "clipboard",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "feuilles-temps",
    nom: "Feuilles de temps",
    description: "Temps passé par employé et par tâche.",
    domaine: "Services & Projets",
    icon: "clock",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "helpdesk",
    nom: "Service après-vente",
    description: "Tickets d'assistance et suivi SLA.",
    domaine: "Services & Projets",
    icon: "headset",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "rendez-vous",
    nom: "Rendez-vous",
    description: "Prise de rendez-vous en ligne.",
    domaine: "Services & Projets",
    icon: "calendar",
    roles: GESTION,
    statut: "planifie",
  },
  {
    cle: "modules",
    nom: "Tous les modules",
    description: "Catalogue complet des applications disponibles.",
    domaine: "Administration",
    icon: "grid",
    href: "/modules",
    roles: TOUS,
    statut: "disponible",
  },
  {
    cle: "boutiques",
    nom: "Boutiques",
    description: "Gestion du réseau de points de vente.",
    domaine: "Administration",
    icon: "store",
    href: "/boutiques",
    roles: GESTION,
    statut: "disponible",
  },
  {
    cle: "utilisateurs",
    nom: "Utilisateurs",
    description: "Rôles, accès et affectations.",
    domaine: "Administration",
    icon: "user",
    href: "/utilisateurs",
    roles: GESTION,
    statut: "disponible",
  },
  {
    cle: "parametres",
    nom: "Paramètres",
    description: "Entreprise, TVA et opérateurs Mobile Money.",
    domaine: "Administration",
    icon: "settings",
    href: "/parametres",
    roles: ADMIN,
    statut: "disponible",
  },
  {
    cle: "services-iap",
    nom: "Services intégrés (IAP)",
    description: "OCR/IA, courrier postal et génération de prospects.",
    domaine: "Administration",
    icon: "spark",
    roles: ADMIN,
    statut: "planifie",
  },
  {
    cle: "studio",
    nom: "Personnalisation",
    description: "Studio sans code et modules métiers spécifiques.",
    domaine: "Administration",
    icon: "settings",
    roles: ADMIN,
    statut: "planifie",
  },
];

// Les modules planifiés qui disposent d'une application générique deviennent disponibles.
export const MODULES: ModuleDef[] = MODULES_BASE.map((m) => {
  if (m.statut === "planifie" && APPS_PAR_CLE.has(m.cle)) {
    return { ...m, href: `/apps/${m.cle}`, statut: "disponible" as const };
  }
  return m;
});

export const MODULES_DISPONIBLES = MODULES.filter((m) => m.statut === "disponible");

export interface NavItem {
  cle: string;
  nom: string;
  nomCourt?: string;
  href: string;
  icon: IconName;
  roles: Role[];
}

export const NAV_PRINCIPALE: NavItem[] = [
  { cle: "dashboard", nom: "Tableau de bord", nomCourt: "Accueil", href: "/", icon: "dashboard", roles: GESTION },
  { cle: "ventes", nom: "Caisse / Ventes", nomCourt: "Ventes", href: "/ventes", icon: "cart", roles: TOUS },
  { cle: "stock", nom: "Stock", nomCourt: "Stock", href: "/stock", icon: "box", roles: TOUS },
  { cle: "clients", nom: "Clients", nomCourt: "Clients", href: "/clients", icon: "user", roles: GESTION },
  { cle: "factures", nom: "Factures", nomCourt: "Factures", href: "/factures", icon: "file", roles: GESTION },
];

export const NAV_PLUS: NavItem[] = [
  { cle: "rapports", nom: "Rapports", href: "/rapports", icon: "trendUp", roles: GESTION },
  { cle: "devis", nom: "Devis", href: "/devis", icon: "clipboard", roles: GESTION },
  { cle: "paiements", nom: "Paiements", href: "/paiements", icon: "wallet", roles: GESTION },
  { cle: "achats", nom: "Achats", href: "/achats", icon: "truck", roles: GESTION },
  { cle: "fournisseurs", nom: "Fournisseurs", href: "/fournisseurs", icon: "users", roles: GESTION },
  { cle: "rappels", nom: "Rappels", href: "/rappels", icon: "bell", roles: GESTION },
  { cle: "boutiques", nom: "Boutiques", href: "/boutiques", icon: "store", roles: GESTION },
  { cle: "utilisateurs", nom: "Utilisateurs", href: "/utilisateurs", icon: "user", roles: GESTION },
  { cle: "parametres", nom: "Paramètres", href: "/parametres", icon: "settings", roles: ADMIN },
  { cle: "modules", nom: "Toutes les applications", href: "/modules", icon: "grid", roles: TOUS },
];

export function modulesParDomaine(modules: ModuleDef[]): { domaine: DomaineModule; modules: ModuleDef[] }[] {
  return DOMAINES.map((domaine) => ({
    domaine,
    modules: modules.filter((m) => m.domaine === domaine),
  })).filter((g) => g.modules.length > 0);
}
