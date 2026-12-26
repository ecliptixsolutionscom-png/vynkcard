import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminShell, AdminStatCard, AdminTable } from "@/components/admin/AdminShell";
import { getAdminAnalyticsFn, type AdminAnalyticsResult } from "@/lib/admin-master.functions";
import { checkAdminAccessFn } from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/analytics")({
  component: AdminAnalyticsPage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminAnalyticsResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getAdminAnalyticsFn()
      .then(setData)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"));
  }, []);

  return (
    <AdminShell>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">Admin</p>
        <h1 className="mt-1 text-2xl font-semibold text-white">Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">
          Aggregated event tracking across all published VynkCards.
        </p>
      </div>

      {error ? <p className="text-sm text-red-400">{error}</p> : null}

      {!data ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : data.totalViews === 0 && data.totalLeads === 0 && data.eventBreakdown.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm font-semibold text-slate-300">No analytics data yet</p>
          <p className="mt-1 text-xs text-slate-500">
            View and interaction events will appear here once VynkCards receive traffic.
            <span className="ml-1 text-slate-600">Requires MySQL to be configured.</span>
          </p>
        </div>
      ) : (
        <>
          <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard label="Total Views" value={data.totalViews} />
            <AdminStatCard label="Total Leads" value={data.totalLeads} />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-white/10 bg-white/5 p-5">
              <h2 className="mb-4 text-sm font-semibold text-slate-200">Event Breakdown</h2>
              <AdminTable
                columns={["Event", "Count"]}
                rows={data.eventBreakdown.map((e) => [
                  <span key="e" className="font-mono text-xs text-slate-300">{e.event}</span>,
                  e.total,
                ])}
                emptyMessage="No events tracked yet."
              />
            </section>
            <section className="rounded-xl border border-white/10 bg-white/5 p-5">
              <h2 className="mb-4 text-sm font-semibold text-slate-200">Top Cards by Views</h2>
              <AdminTable
                columns={["Card", "Views"]}
                rows={data.topCards.map((c) => [
                  <div key="c">
                    <p className="text-sm text-slate-200">{c.title || c.slug}</p>
                    <a href={`/card/${c.slug}`} target="_blank" rel="noreferrer"
                      className="text-xs text-sky-400 hover:underline">
                      /card/{c.slug}
                    </a>
                  </div>,
                  c.views,
                ])}
                emptyMessage="No view data yet."
              />
            </section>
          </div>
        </>
      )}
    </AdminShell>
  );
}
