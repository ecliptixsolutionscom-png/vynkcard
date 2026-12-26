// ============================================================
// VynkCard — Master Admin Shell
// Layout component used by all /admin/* route pages.
// Auth state is fetched server-side; this component handles
// the redirect-to-login pattern for unauthorized users.
// ============================================================

import { Link, useRouterState } from "@tanstack/react-router";
import React from "react";
import {
  Activity,
  BarChart3,
  BotMessageSquare,
  ChevronRight,
  CreditCard,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  MessageSquareMore,
  Settings,
  ShieldCheck,
  Users,
  FileText,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "@/components/vynk/Logo";
import { logoutFn } from "@/lib/auth.functions";
import { getAdminCurrentUserFn, type AdminAuthResult } from "@/lib/admin-master.functions";

// ─── Navigation definition ────────────────────────────────────

/** Secure admin route prefix — not an obvious path. */
const ADMIN_PREFIX = "/vc-console-7f3k92";

const nav: { label: string; to: string; icon: React.ComponentType<{ className?: string }>; exact?: boolean }[] = [
  { label: "Overview", to: `${ADMIN_PREFIX}`, icon: LayoutDashboard, exact: true },
  { label: "Customers", to: `${ADMIN_PREFIX}/customers`, icon: Users },
  { label: "Cards", to: `${ADMIN_PREFIX}/cards`, icon: FileText },
  { label: "Payments", to: `${ADMIN_PREFIX}/payments`, icon: CreditCard },
  { label: "Analytics", to: `${ADMIN_PREFIX}/analytics`, icon: BarChart3 },
  { label: "Leads", to: `${ADMIN_PREFIX}/leads`, icon: MessageSquareMore },
  { label: "AI Usage", to: `${ADMIN_PREFIX}/ai-usage`, icon: BotMessageSquare },
  { label: "Assets", to: `${ADMIN_PREFIX}/assets`, icon: FolderOpen },
  { label: "Audit Log", to: `${ADMIN_PREFIX}/activity`, icon: Activity },
  { label: "Settings", to: `${ADMIN_PREFIX}/settings`, icon: Settings },
];

// ─── Shared UI primitives ─────────────────────────────────────

export function AdminStatCard({
  label,
  value,
  sub,
  to,
}: {
  label: string;
  value: string | number;
  sub?: string;
  to?: string;
}) {
  const inner = (
    <>
      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">{label}</p>
      <p className="mt-3 text-3xl font-semibold text-white">{value}</p>
      {sub ? <p className="mt-1 text-xs text-slate-500">{sub}</p> : null}
    </>
  );
  if (to) {
    return (
      <Link
        to={to}
        className="block rounded-xl border border-white/10 bg-white/5 p-5 transition-colors hover:border-sky-500/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        aria-label={`View ${label}`}
      >
        {inner}
      </Link>
    );
  }
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-5">
      {inner}
    </div>
  );
}

export function AdminTable({
  columns,
  rows,
  emptyMessage = "No data available.",
}: {
  columns: string[];
  rows: React.ReactNode[][];
  emptyMessage?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-white/10 bg-white/5">
            {columns.map((col) => (
              <th
                key={col}
                className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-slate-400"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-sm text-slate-500">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((cells, i) => (
              <tr
                key={i}
                className="border-b border-white/5 last:border-0 hover:bg-white/[0.03] transition-colors"
              >
                {cells.map((cell, j) => (
                  <td key={j} className="px-4 py-3 text-slate-200">
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function AdminPagination({
  page,
  total,
  pageSize,
  onPage,
}: {
  page: number;
  total: number;
  pageSize: number;
  onPage: (p: number) => void;
}) {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;
  return (
    <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
      <span>
        {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, total)} of {total}
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page === 1}
          onClick={() => onPage(page - 1)}
          className="rounded-lg border border-white/10 px-3 py-1.5 disabled:opacity-40 hover:bg-white/10"
        >
          ← Prev
        </button>
        <button
          type="button"
          disabled={page >= pages}
          onClick={() => onPage(page + 1)}
          className="rounded-lg border border-white/10 px-3 py-1.5 disabled:opacity-40 hover:bg-white/10"
        >
          Next →
        </button>
      </div>
    </div>
  );
}

export function AdminBadge({
  value,
  color = "default",
}: {
  value: string;
  color?: "green" | "red" | "yellow" | "blue" | "default";
}) {
  const colors: Record<string, string> = {
    green: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/20",
    red: "bg-red-500/15 text-red-300 ring-red-500/20",
    yellow: "bg-amber-500/15 text-amber-300 ring-amber-500/20",
    blue: "bg-sky-500/15 text-sky-300 ring-sky-500/20",
    default: "bg-white/10 text-slate-300 ring-white/10",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${colors[color]}`}
    >
      {value}
    </span>
  );
}

export function statusColor(status: string): "green" | "red" | "yellow" | "blue" | "default" {
  if (["published", "active", "paid", "captured"].includes(status)) return "green";
  if (["suspended", "inactive", "failed", "archived"].includes(status)) return "red";
  if (["draft", "created", "pending"].includes(status)) return "yellow";
  return "default";
}

export function fmtDate(value: string | null): string {
  if (!value) return "—";
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
  } catch {
    return value;
  }
}

export function fmtAmount(paise: number, currency = "INR"): string {
  if (!paise) return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

// ─── Main shell component ─────────────────────────────────────

export function AdminShell({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<AdminAuthResult | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    void getAdminCurrentUserFn()
      .then((result) => {
        if (!result.authenticated) {
          window.location.href = "/admin-login?redirect=" + encodeURIComponent(ADMIN_PREFIX);
        } else {
          setAuth(result);
        }
      })
      .catch(() => {
        window.location.href = "/admin-login?redirect=" + encodeURIComponent(ADMIN_PREFIX);
      });
  }, []);

  const handleLogout = async () => {
    await logoutFn();
    window.location.href = "/";
  };

  if (!auth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400 text-sm">
        Verifying admin access…
      </div>
    );
  }

  if (!auth.authenticated) return null;

  const isActive = (to: string, exact?: boolean) =>
    exact ? pathname === to : pathname.startsWith(to);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 lg:flex">
      {/* ── Sidebar (desktop) ── */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-white/10 lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-white/10 px-4">
          <ShieldCheck className="size-5 text-sky-400" />
          <span className="text-sm font-semibold tracking-wide">Admin Panel</span>
        </div>

        <nav className="flex-1 overflow-y-auto py-3" aria-label="Admin navigation">
          {nav.map(({ label, to, icon: Icon, exact }) => (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${
                isActive(to, exact)
                  ? "bg-sky-500/15 text-sky-300"
                  : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
              }`}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {label}
              {isActive(to, exact) && (
                <ChevronRight className="ml-auto size-3.5 text-sky-400" aria-hidden="true" />
              )}
            </Link>
          ))}
        </nav>

        <div className="border-t border-white/10 p-4">
          <p className="truncate text-xs font-medium text-slate-300">
            {auth.authenticated ? auth.user.name || auth.user.email : ""}
          </p>
          <p className="truncate text-[11px] text-slate-500">
            {auth.authenticated ? auth.user.email : ""}
          </p>
          <div className="mt-3 flex gap-2">
            <a
              href="/"
              className="flex-1 rounded-lg border border-white/10 py-1.5 text-center text-xs hover:bg-white/5"
            >
              ← Site
            </a>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs hover:bg-white/5"
            >
              <LogOut className="size-3" />
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* ── Mobile header ── */}
      <div className="flex h-14 items-center justify-between border-b border-white/10 px-4 lg:hidden">
        <div className="flex items-center gap-2">
          <ShieldCheck className="size-5 text-sky-400" />
          <span className="text-sm font-semibold">Admin</span>
        </div>
        <div className="flex items-center gap-2">
          <a href="/" className="text-xs text-slate-400 hover:text-slate-200">
            ← Site
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded-lg border border-white/10 px-3 py-1.5 text-xs"
          >
            Menu
          </button>
        </div>
      </div>

      {/* ── Mobile nav ── */}
      {mobileOpen && (
        <div className="border-b border-white/10 bg-slate-900 lg:hidden">
          <nav className="grid grid-cols-2 gap-1 p-3">
            {nav.map(({ label, to, icon: Icon, exact }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
                  isActive(to, exact)
                    ? "bg-sky-500/15 text-sky-300"
                    : "text-slate-400 hover:bg-white/5"
                }`}
              >
                <Icon className="size-4 shrink-0" />
                {label}
              </Link>
            ))}
          </nav>
          <div className="border-t border-white/10 px-4 py-3">
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200"
            >
              <LogOut className="size-3.5" />
              Logout
            </button>
          </div>
        </div>
      )}

      {/* ── Main content ── */}
      <main className="flex-1 overflow-x-hidden">
        <div className="hidden h-16 items-center justify-between border-b border-white/10 px-6 lg:flex">
          <div />
          <div className="flex items-center gap-4">
            <Logo compact />
            <span className="text-xs text-slate-500">|</span>
            <span className="text-xs text-slate-400">
              {auth.authenticated ? auth.user.email : ""}
            </span>
          </div>
        </div>
        <div className="p-5 md:p-7">{children}</div>
      </main>
    </div>
  );
}
