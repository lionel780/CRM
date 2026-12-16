"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { useApp } from "@/lib/store";
import { formatDate } from "@/lib/format";
import type { Role } from "@/lib/types";
import { MODULES_DISPONIBLES, NAV_PLUS, NAV_PRINCIPALE, type NavItem } from "@/lib/modules";
import { Brand } from "./Logo";
import { Icon } from "./icons";

function titrePour(pathname: string): string {
  const nav = [...NAV_PRINCIPALE, ...NAV_PLUS].find((item) => item.href === pathname);
  return nav?.nom ?? MODULES_DISPONIBLES.find((m) => m.href === pathname)?.nom ?? "Boutika";
}

function libelleRole(role: Role): string {
  if (role === "super_admin") return "Super administrateur";
  if (role === "gerant") return "Gérant";
  return "Vendeur";
}

function BoutiqueSelect() {
  const { state, setBoutiqueActive } = useApp();
  const role = state.utilisateur?.role ?? "gerant";
  return (
    <div className="relative">
      <Icon name="store" className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
      <select
        value={state.boutiqueActiveId}
        onChange={(e) => setBoutiqueActive(e.target.value)}
        aria-label="Boutique active"
        disabled={state.boutiques.length <= 1}
        className="w-[138px] appearance-none rounded-xl border border-neutral-200 bg-white py-2 pl-8 pr-8 text-xs font-semibold text-neutral-700 outline-none transition hover:border-neutral-300 focus:border-emerald-500 disabled:opacity-70 sm:w-[190px]"
      >
        {role !== "vendeur" ? <option value="all">Toutes les boutiques</option> : null}
        {state.boutiques.map((b) => (
          <option key={b.id} value={b.id}>
            {b.nom}
          </option>
        ))}
      </select>
      <Icon name="chevronDown" className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
    </div>
  );
}

function NavLink({
  item,
  active,
  badge,
  onNavigate,
}: {
  item: NavItem;
  active: boolean;
  badge?: number;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
        active ? "bg-emerald-500/15 text-white" : "text-neutral-400 hover:bg-white/[0.06] hover:text-neutral-100"
      }`}
    >
      <Icon
        name={item.icon}
        className={`h-[18px] w-[18px] ${active ? "text-emerald-400" : "text-neutral-500 group-hover:text-neutral-300"}`}
      />
      <span className="flex-1 truncate">{item.nom}</span>
      {badge && badge > 0 ? (
        <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
          {badge}
        </span>
      ) : null}
    </Link>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { state, deconnexion } = useApp();
  const role = state.utilisateur?.role ?? "gerant";

  const principal = useMemo(() => NAV_PRINCIPALE.filter((item) => item.roles.includes(role)), [role]);
  const plus = useMemo(() => NAV_PLUS.filter((item) => item.roles.includes(role)), [role]);
  const plusActif = plus.some((item) => item.href === pathname);
  const [plusEtat, setPlusEtat] = useState<{ path: string; open: boolean }>({ path: pathname, open: plusActif });
  const showPlus = plusEtat.path === pathname ? plusEtat.open : plusActif;

  const alertesStock = state.produits.filter((p) => p.stock <= p.seuil).length;
  const facturesRetard = state.factures.filter((f) => f.statut === "retard").length;
  const badgePour = (cle: string) => (cle === "stock" ? alertesStock : cle === "factures" ? facturesRetard : 0);

  return (
    <div className="flex h-full flex-col">
      <Brand className="px-5 pb-5 pt-6" />

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-neutral-500/70">Menu</p>
        <div className="space-y-1">
          {principal.map((item) => (
            <NavLink
              key={item.cle}
              item={item}
              active={pathname === item.href}
              badge={badgePour(item.cle)}
              onNavigate={onNavigate}
            />
          ))}
        </div>

        <div className="mt-5 border-t border-white/[0.07] pt-4">
          <button
            onClick={() => setPlusEtat({ path: pathname, open: !showPlus })}
            className="flex w-full items-center justify-between px-3 pb-2 text-[10px] font-bold uppercase tracking-widest text-neutral-500/70 transition hover:text-neutral-400"
            aria-expanded={showPlus}
          >
            Plus d&apos;outils
            <Icon name="chevronDown" className={`h-3.5 w-3.5 transition-transform ${showPlus ? "rotate-180" : ""}`} />
          </button>
          {showPlus ? (
            <div className="space-y-1">
              {plus.map((item) => (
                <NavLink key={item.cle} item={item} active={pathname === item.href} onNavigate={onNavigate} />
              ))}
            </div>
          ) : null}
        </div>
      </nav>

      <div className="space-y-2 p-3">
        <a
          href="/downloads/boutika.apk"
          download
          className="flex items-center gap-2 rounded-xl px-3 py-2 text-[11px] font-medium text-neutral-500 transition hover:bg-white/5 hover:text-neutral-300"
        >
          <Icon name="download" className="h-3.5 w-3.5" /> Télécharger l&apos;application
        </a>

        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.04] p-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-[11px] font-bold text-white">
              {(state.utilisateur?.nom ?? "??").slice(0, 2).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">{state.utilisateur?.nom ?? "Utilisateur"}</p>
              <p className="text-[10px] uppercase tracking-wide text-emerald-400/80">{libelleRole(role)}</p>
            </div>
            <button
              onClick={deconnexion}
              className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Se déconnecter"
              title="Se déconnecter"
            >
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { state } = useApp();
  const role = state.utilisateur?.role ?? "gerant";
  const [mobileOpen, setMobileOpen] = useState(false);

  const titre = titrePour(pathname);
  const boutiqueLabel =
    state.boutiqueActiveId === "all"
      ? `${state.boutiques.filter((b) => b.actif).length} boutiques`
      : state.boutiques.find((b) => b.id === state.boutiqueActiveId)?.nom ?? "";

  const mobileTabs = useMemo(() => {
    if (role === "vendeur") {
      return NAV_PRINCIPALE.filter((item) => ["ventes", "stock"].includes(item.cle));
    }
    return NAV_PRINCIPALE.filter((item) => ["dashboard", "ventes", "stock", "factures"].includes(item.cle));
  }, [role]);

  const colonnesMobile = mobileTabs.length + 1;

  return (
    <div className="min-h-screen bg-[#f6f7f5] text-neutral-900">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] bg-[#0d1713] lg:block">
        <SidebarContent />
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-neutral-900/50 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 w-[272px] bg-[#0d1713] shadow-2xl">
            <SidebarContent onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-neutral-200/60 bg-[#f6f7f5]/85 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-[1280px] items-center gap-3 px-4 sm:px-6 lg:px-10">
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-bold tracking-tight text-neutral-900">{titre}</p>
              <p suppressHydrationWarning className="hidden truncate text-xs text-neutral-500 sm:block">
                {formatDate(new Date().toISOString())} · {boutiqueLabel}
              </p>
            </div>

            <BoutiqueSelect />

            <Link
              href="/ventes"
              className="hidden items-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 md:inline-flex"
            >
              <Icon name="plus" className="h-4 w-4" /> Nouvelle vente
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1280px] px-4 pb-24 pt-6 sm:px-6 lg:px-10 lg:pb-10 lg:pt-8">
          {children}
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200/80 bg-white/95 backdrop-blur-xl lg:hidden">
        <div className="grid h-16" style={{ gridTemplateColumns: `repeat(${colonnesMobile}, minmax(0, 1fr))` }}>
          {mobileTabs.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.cle}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition ${
                  active ? "text-emerald-600" : "text-neutral-500 hover:text-neutral-700"
                }`}
              >
                <Icon name={item.icon} className="h-5 w-5" />
                {item.nomCourt ?? item.nom}
              </Link>
            );
          })}
          <button
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center justify-center gap-1 text-[10px] font-semibold text-neutral-500 transition hover:text-neutral-700"
            aria-label="Ouvrir le menu"
          >
            <Icon name="menu" className="h-5 w-5" />
            Plus
          </button>
        </div>
      </nav>
    </div>
  );
}
