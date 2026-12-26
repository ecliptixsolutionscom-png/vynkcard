import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AdminShell,
  AdminTable,
  AdminBadge,
  AdminPagination,
  fmtDate,
} from "@/components/admin/AdminShell";
import { getAdminAssetsFn, type AdminAssetRow } from "@/lib/admin-master.functions";
import { checkAdminAccessFn } from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/assets")({
  component: AdminAssetsPage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

function AdminAssetsPage() {
  const [assets, setAssets] = useState<AdminAssetRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const PAGE_SIZE = 20;

  const load = (p: number) => {
    setLoading(true);
    setError(null);
    void getAdminAssetsFn({ data: { page: p, pageSize: PAGE_SIZE } })
      .then((res) => {
        setAssets(res.assets);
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
        <h1 className="mt-1 text-2xl font-semibold text-white">Assets</h1>
        <p className="mt-1 text-sm text-slate-500">{total} total assets stored</p>
      </div>

      {error ? <p className="mb-4 text-sm text-red-400">{error}</p> : null}

      {!loading && total === 0 && !error ? (
        <div className="rounded-xl border border-dashed border-white/10 p-8 text-center">
          <p className="text-sm font-semibold text-slate-300">No assets found</p>
          <p className="mt-1 text-xs text-slate-500">
            Logos, profile photos, and gallery images uploaded by customers will appear here.
            <span className="ml-1 text-slate-600">Requires MySQL to be configured.</span>
          </p>
        </div>
      ) : loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : (
        <>
          <AdminTable
            columns={["ID", "Type", "Alt / Description", "Owner", "Card", "Uploaded"]}
            rows={assets.map((a) => [
              <span key="i" className="font-mono text-xs text-slate-500">{a.id}</span>,
              <AdminBadge key="t" value={a.type} color="default" />,
              <span key="a" className="text-xs text-slate-400">{a.alt || "—"}</span>,
              <span key="o" className="text-xs text-slate-400">{a.ownerEmail || "—"}</span>,
              a.cardSlug ? (
                <a key="c" href={`/card/${a.cardSlug}`} target="_blank" rel="noreferrer"
                  className="text-xs text-sky-400 hover:underline">
                  {a.cardSlug}
                </a>
              ) : (
                <span key="c" className="text-xs text-slate-500">—</span>
              ),
              fmtDate(a.created_at),
            ])}
            emptyMessage="No assets found."
          />
          <AdminPagination page={page} total={total} pageSize={PAGE_SIZE}
            onPage={(p) => { setPage(p); load(p); }} />
        </>
      )}
    </AdminShell>
  );
}
