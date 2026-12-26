import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminShell, AdminTable, AdminPagination, fmtDate } from "@/components/admin/AdminShell";
import { getAdminAuditLogFn, type AdminAuditRow } from "@/lib/admin-master.functions";
import { checkAdminAccessFn } from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/activity")({
  component: AdminActivityPage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

/** Render a clickable link for a target resource if we know its type and ID. */
function TargetCell({ row }: { row: AdminAuditRow }) {
  const { target_type, target_id } = row;
  if (!target_type || !target_id) {
    return <span className="text-xs text-slate-600">—</span>;
  }

  const label = (
    <span className="text-xs text-slate-400">
      {target_type}
      {target_id ? ` #${target_id.slice(0, 16)}${target_id.length > 16 ? "…" : ""}` : ""}
    </span>
  );

  if (target_type === "user" || target_type === "customer") {
    return (
      <Link
        to="/vc-console-7f3k92/customers/$customerId"
        params={{ customerId: target_id }}
        className="text-xs text-sky-400 hover:underline"
      >
        customer #{target_id.slice(0, 16)}{target_id.length > 16 ? "…" : ""}
      </Link>
    );
  }

  if (target_type === "card") {
    return (
      <Link
        to="/vc-console-7f3k92/cards/$cardId"
        params={{ cardId: target_id }}
        className="text-xs text-sky-400 hover:underline"
      >
        card #{target_id.slice(0, 16)}{target_id.length > 16 ? "…" : ""}
      </Link>
    );
  }

  // Unknown target type — show label but no link
  return label;
}

function AdminActivityPage() {
  const [logs, setLogs] = useState<AdminAuditRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const PAGE_SIZE = 30;

  const load = (p: number) => {
    setLoading(true);
    setError(null);
    void getAdminAuditLogFn({ data: { page: p, pageSize: PAGE_SIZE } })
      .then((res) => {
        setLogs(res.logs);
        setTotal(res.total);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(1); }, []);

  return (
    <AdminShell>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">Admin</p>
        <h1 className="mt-1 text-2xl font-semibold text-white">Audit Log</h1>
        <p className="mt-1 text-sm text-slate-500">
          {total > 0 ? `${total} recorded admin actions` : "All admin actions are recorded here."}
        </p>
      </div>

      {error ? <p className="mb-4 text-sm text-red-400">{error}</p> : null}

      {!loading && total === 0 && !error ? (
        <div className="rounded-xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm font-semibold text-slate-300">No activity yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Admin actions such as viewing customers and moderating cards are recorded here.
          </p>
        </div>
      ) : loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : (
        <>
          <AdminTable
            columns={["Admin", "Action", "Target", "Detail", "Date"]}
            rows={logs.map((l) => [
              <div key="a">
                <p className="text-xs font-medium text-slate-300">
                  {l.adminEmail || l.admin_user_id}
                </p>
              </div>,
              <span key="ac" className="font-mono text-xs text-sky-300">
                {l.action}
              </span>,
              <TargetCell key="t" row={l} />,
              <p key="d" className="max-w-xs truncate text-xs text-slate-500">
                {l.detail || "—"}
              </p>,
              fmtDate(l.created_at),
            ])}
            emptyMessage="No admin activity recorded yet."
          />
          <AdminPagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            onPage={(p) => { setPage(p); load(p); }}
          />
        </>
      )}
    </AdminShell>
  );
}
