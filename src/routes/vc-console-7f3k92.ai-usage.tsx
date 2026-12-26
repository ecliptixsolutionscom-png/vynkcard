import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AdminShell,
  AdminTable,
  AdminBadge,
  AdminStatCard,
  AdminPagination,
  fmtDate,
} from "@/components/admin/AdminShell";
import { getAdminAiUsageFn, type AdminAiLogRow } from "@/lib/admin-master.functions";
import { checkAdminAccessFn } from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/ai-usage")({
  component: AdminAiUsagePage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

function AdminAiUsagePage() {
  const [logs, setLogs] = useState<AdminAiLogRow[]>([]);
  const [total, setTotal] = useState(0);
  const [successRate, setSuccessRate] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const PAGE_SIZE = 20;

  const load = (p: number) => {
    setLoading(true);
    setError(null);
    void getAdminAiUsageFn({ data: { page: p, pageSize: PAGE_SIZE } })
      .then((res) => {
        setLogs(res.logs);
        setTotal(res.total);
        setSuccessRate(res.successRate);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(1); }, []);

  return (
    <AdminShell>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">Admin</p>
        <h1 className="mt-1 text-2xl font-semibold text-white">AI Usage</h1>
        <p className="mt-1 text-sm text-slate-500">
          AI builder request history and success metrics.
        </p>
      </div>

      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <AdminStatCard label="Total AI Requests" value={total} />
        <AdminStatCard label="Success Rate" value={`${successRate}%`} />
      </div>

      {error ? <p className="mb-4 text-sm text-red-400">{error}</p> : null}

      {!loading && total === 0 && !error ? (
        <div className="rounded-xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm font-semibold text-slate-300">No AI usage recorded</p>
          <p className="mt-1 text-xs text-slate-500">
            AI builder requests will be logged here.
            <span className="ml-1 text-slate-600">Requires MySQL to be configured.</span>
          </p>
        </div>
      ) : loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : (
        <>
          <AdminTable
            columns={["Request ID", "Provider", "Model", "Success", "Latency", "Date"]}
            rows={logs.map((l) => [
              <span key="r" className="font-mono text-xs text-slate-400">
                {l.request_id.slice(0, 12)}…
              </span>,
              l.provider,
              <span key="m" className="text-xs text-slate-400">{l.model || "—"}</span>,
              <AdminBadge
                key="s"
                value={l.success ? "✓ OK" : "✗ Fail"}
                color={l.success ? "green" : "red"}
              />,
              l.latency_ms ? `${l.latency_ms}ms` : "—",
              fmtDate(l.created_at),
            ])}
            emptyMessage="No AI usage recorded."
          />
          <AdminPagination page={page} total={total} pageSize={PAGE_SIZE}
            onPage={(p) => { setPage(p); load(p); }} />
        </>
      )}
    </AdminShell>
  );
}
