import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminShell, AdminTable, AdminPagination, fmtDate } from "@/components/admin/AdminShell";
import { getAdminLeadsFn, type AdminLeadRow } from "@/lib/admin-master.functions";
import { checkAdminAccessFn } from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/leads")({
  component: AdminLeadsPage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

function AdminLeadsPage() {
  const [leads, setLeads] = useState<AdminLeadRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const PAGE_SIZE = 20;

  const load = (p: number, s: string) => {
    setLoading(true);
    setError(null);
    void getAdminLeadsFn({ data: { page: p, pageSize: PAGE_SIZE, search: s || undefined } })
      .then((res) => {
        setLeads(res.leads);
        setTotal(res.total);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(1, ""); }, []);

  return (
    <AdminShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">Admin</p>
          <h1 className="mt-1 text-2xl font-semibold text-white">Leads & Enquiries</h1>
          <p className="mt-1 text-sm text-slate-500">{total} total</p>
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); setPage(1); load(1, search); }}
          className="flex gap-2"
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, email, phone…"
            className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 outline-none focus:border-sky-500"
          />
          <button type="submit" className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium hover:bg-sky-500">
            Search
          </button>
        </form>
      </div>

      {error ? <p className="mb-4 text-sm text-red-400">{error}</p> : null}

      {!loading && total === 0 && !error ? (
        <div className="rounded-xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm font-semibold text-slate-300">No leads found</p>
          <p className="mt-1 text-xs text-slate-500">
            Leads submitted through public VynkCards will appear here.
            <span className="ml-1 text-slate-600">Requires MySQL to be configured.</span>
          </p>
        </div>
      ) : loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : (
        <>
          <AdminTable
            columns={["Name", "Contact", "Message", "Card", "Date"]}
            rows={leads.map((l) => [
              l.name || "—",
              <div key="c">
                <p className="text-xs text-slate-300">{l.email || "—"}</p>
                <p className="text-xs text-slate-500">{l.phone || "—"}</p>
              </div>,
              <p key="m" className="max-w-xs truncate text-xs text-slate-400">
                {l.message || "—"}
              </p>,
              l.cardSlug ? (
                <a key="s" href={`/card/${l.cardSlug}`} target="_blank" rel="noreferrer"
                  className="text-xs text-sky-400 hover:underline">
                  {l.cardTitle || l.cardSlug}
                </a>
              ) : (
                <span key="s" className="text-xs text-slate-500">—</span>
              ),
              fmtDate(l.created_at),
            ])}
            emptyMessage="No leads found."
          />
          <AdminPagination page={page} total={total} pageSize={PAGE_SIZE}
            onPage={(p) => { setPage(p); load(p, search); }} />
        </>
      )}
    </AdminShell>
  );
}
