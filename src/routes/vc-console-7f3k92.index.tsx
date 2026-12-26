// ============================================================
// /vc-console-7f3k92/  — Master Admin Overview (index page)
//
// This file is the INDEX route for the /vc-console-7f3k92 layout.
// The parent layout (vc-console-7f3k92.tsx) renders <Outlet />,
// which injects this component when the URL is exactly
// /vc-console-7f3k92 or /vc-console-7f3k92/.
//
// Authorization is inherited from the parent layout's beforeLoad.
// ============================================================

import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AdminShell,
  AdminStatCard,
  AdminBadge,
  statusColor,
  fmtDate,
  fmtAmount,
} from "@/components/admin/AdminShell";
import {
  getAdminOverviewFn,
  type AdminOverview,
} from "@/lib/admin-master.functions";
import { ADMIN_PREFIX } from "@/lib/admin-route-prefix";

export const Route = createFileRoute("/vc-console-7f3k92/")({
  component: AdminOverviewPage,
});

function AdminOverviewPage() {
  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getAdminOverviewFn()
      .then(setOverview)
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg === "Forbidden" || msg === "Unauthenticated") {
          window.location.href = "/admin-login?redirect=" + encodeURIComponent(ADMIN_PREFIX);
        } else {
          setError("Unable to load admin overview.");
        }
      });
  }, []);

  return (
    <AdminShell>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
          VynkCard Master Admin
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">Overview</h1>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}

      {!overview ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : (
        <>
          <section
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
            aria-label="Summary statistics"
          >
            <AdminStatCard
              label="Customers"
              value={overview.counts.customers}
              to="/vc-console-7f3k92/customers"
            />
            <AdminStatCard
              label="Cards"
              value={overview.counts.cards}
              sub={`${overview.counts.publishedCards} published`}
              to="/vc-console-7f3k92/cards"
            />
            <AdminStatCard
              label="Payments"
              value={overview.counts.payments}
              sub={`${overview.counts.paidPayments} successful`}
              to="/vc-console-7f3k92/payments"
            />
            <AdminStatCard
              label="Total Revenue"
              value={fmtAmount(overview.revenue.totalPaise)}
              sub={`${fmtAmount(overview.revenue.monthPaise)} this month`}
              to="/vc-console-7f3k92/payments"
            />
            <AdminStatCard
              label="Leads"
              value={overview.counts.leads}
              to="/vc-console-7f3k92/leads"
            />
            <AdminStatCard
              label="Assets"
              value={overview.counts.assets}
              to="/vc-console-7f3k92/assets"
            />
            <AdminStatCard
              label="AI Requests"
              value={overview.counts.aiLogs}
              to="/vc-console-7f3k92/ai-usage"
            />
            <AdminStatCard
              label="Analytics Events"
              value={overview.counts.analyticsEvents}
              to="/vc-console-7f3k92/analytics"
            />
          </section>

          <div className="mt-8 grid gap-6 xl:grid-cols-3">
            {/* Recent Customers */}
            <section className="rounded-xl border border-white/10 bg-white/5 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-200">Recent Customers</h2>
                <Link to="/vc-console-7f3k92/customers" className="text-xs text-sky-400 hover:underline">
                  View all →
                </Link>
              </div>
              {overview.recentCustomers.length === 0 ? (
                <p className="text-xs text-slate-500">No customers yet.</p>
              ) : (
                <ul className="space-y-2">
                  {overview.recentCustomers.map((c) => (
                    <li key={c.id}>
                      <Link
                        to="/vc-console-7f3k92/customers/$customerId"
                        params={{ customerId: c.id }}
                        className="flex items-start justify-between gap-3 rounded-lg p-2 transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-200">
                            {c.name || c.email}
                          </p>
                          <p className="truncate text-xs text-slate-500">{c.email}</p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <AdminBadge value={c.status} color={statusColor(c.status)} />
                          <span className="text-[11px] text-slate-600">{fmtDate(c.created_at)}</span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Recent Cards */}
            <section className="rounded-xl border border-white/10 bg-white/5 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-200">Recent Cards</h2>
                <Link to="/vc-console-7f3k92/cards" className="text-xs text-sky-400 hover:underline">
                  View all →
                </Link>
              </div>
              {overview.recentCards.length === 0 ? (
                <p className="text-xs text-slate-500">No cards yet.</p>
              ) : (
                <ul className="space-y-2">
                  {overview.recentCards.map((c) => (
                    <li key={c.id}>
                      <Link
                        to="/vc-console-7f3k92/cards/$cardId"
                        params={{ cardId: c.id }}
                        className="flex items-start justify-between gap-3 rounded-lg p-2 transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-200">{c.title}</p>
                          <p className="truncate text-xs text-slate-500">/card/{c.slug}</p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <AdminBadge value={c.status} color={statusColor(c.status)} />
                          <span className="text-[11px] text-slate-600">{fmtDate(c.created_at)}</span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {/* Recent Payments */}
            <section className="rounded-xl border border-white/10 bg-white/5 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-slate-200">Recent Payments</h2>
                <Link to="/vc-console-7f3k92/payments" className="text-xs text-sky-400 hover:underline">
                  View all →
                </Link>
              </div>
              {overview.recentPayments.length === 0 ? (
                <p className="text-xs text-slate-500">No payments yet.</p>
              ) : (
                <ul className="space-y-2">
                  {overview.recentPayments.map((p) => (
                    <li key={p.id}>
                      <Link
                        to="/vc-console-7f3k92/payments/$paymentId"
                        params={{ paymentId: p.id }}
                        className="flex items-start justify-between gap-3 rounded-lg p-2 transition-colors hover:bg-white/5 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-sky-400"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-mono text-xs text-slate-300">
                            {p.payment_id || p.order_id || `#${p.id}`}
                          </p>
                          <p className="text-xs text-slate-500">{fmtAmount(p.amount, p.currency)}</p>
                        </div>
                        <div className="flex shrink-0 flex-col items-end gap-1">
                          <AdminBadge value={p.status} color={statusColor(p.status)} />
                          <span className="text-[11px] text-slate-600">{fmtDate(p.created_at)}</span>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </AdminShell>
  );
}
