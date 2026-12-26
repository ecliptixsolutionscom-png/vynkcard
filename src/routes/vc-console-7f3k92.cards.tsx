import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AdminShell,
  AdminTable,
  AdminBadge,
  AdminPagination,
  statusColor,
  fmtDate,
} from "@/components/admin/AdminShell";
import {
  getAdminCardsFn,
  adminSuspendCardFn,
  type AdminCardRow,
} from "@/lib/admin-master.functions";
import { checkAdminAccessFn } from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/cards")({
  component: AdminCardsPage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

function AdminCardsPage() {
  const [cards, setCards] = useState<AdminCardRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const PAGE_SIZE = 20;

  const load = (p: number, s: string) => {
    setLoading(true);
    setError(null);
    void getAdminCardsFn({ data: { page: p, pageSize: PAGE_SIZE, search: s || undefined } })
      .then((res) => {
        setCards(res.cards);
        setTotal(res.total);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(1, "");
  }, []);

  const handleAction = async (cardId: string, action: "suspend" | "restore" | "unpublish") => {
    if (!window.confirm(`${action} this card?`)) return;
    try {
      const result = await adminSuspendCardFn({ data: { cardId, action } });
      setActionMsg(result.message);
      load(page, search);
    } catch (err) {
      setActionMsg(err instanceof Error ? err.message : "Action failed");
    }
  };

  return (
    <AdminShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">Admin</p>
          <h1 className="mt-1 text-2xl font-semibold text-white">Cards</h1>
          <p className="mt-1 text-sm text-slate-500">{total} total</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            load(1, search);
          }}
          className="flex gap-2"
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, slug, email…"
            className="rounded-lg border border-white/10 bg-slate-900 px-3 py-2 text-sm text-slate-200 placeholder:text-slate-500 outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium hover:bg-sky-500"
          >
            Search
          </button>
        </form>
      </div>

      {actionMsg ? (
        <p className="mb-4 rounded-lg bg-sky-500/10 px-4 py-2 text-sm text-sky-300">{actionMsg}</p>
      ) : null}
      {error ? <p className="mb-4 text-sm text-red-400">{error}</p> : null}
      {loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : (
        <>
          <AdminTable
            columns={["Title / Slug", "Owner", "Status", "Published", "Actions"]}
            rows={cards.map((c) => [
              <div key="t">
                <Link
                  to="/vc-console-7f3k92/cards/$cardId"
                  params={{ cardId: c.id }}
                  className="font-medium text-sky-400 hover:underline"
                >
                  {c.title}
                </Link>
                <a
                  href={`/card/${c.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="mt-0.5 block text-xs text-slate-500 hover:text-sky-400 hover:underline"
                >
                  /card/{c.slug} ↗
                </a>
              </div>,
              <div key="o">
                <p className="text-xs text-slate-300">{c.ownerName || "—"}</p>
                <p className="text-xs text-slate-500">{c.ownerEmail || "unassigned"}</p>
              </div>,
              <AdminBadge key="s" value={c.status} color={statusColor(c.status)} />,
              fmtDate(c.published_at),
              <div key="a" className="flex gap-2">
                <Link
                  to="/vc-console-7f3k92/cards/$cardId"
                  params={{ cardId: c.id }}
                  className="rounded-md border border-white/10 px-2 py-1 text-xs hover:bg-white/5"
                >
                  Details
                </Link>
                {c.status === "published" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => void handleAction(c.id, "unpublish")}
                      className="rounded-md border border-white/10 px-2 py-1 text-xs hover:bg-white/5"
                    >
                      Unpublish
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleAction(c.id, "suspend")}
                      className="rounded-md border border-red-500/30 px-2 py-1 text-xs text-red-300 hover:bg-red-500/10"
                    >
                      Suspend
                    </button>
                  </>
                ) : c.status === "suspended" ? (
                  <button
                    type="button"
                    onClick={() => void handleAction(c.id, "restore")}
                    className="rounded-md border border-emerald-500/30 px-2 py-1 text-xs text-emerald-300 hover:bg-emerald-500/10"
                  >
                    Restore
                  </button>
                ) : null}
              </div>,
            ])}
            emptyMessage="No cards found."
          />
          <AdminPagination
            page={page}
            total={total}
            pageSize={PAGE_SIZE}
            onPage={(p) => {
              setPage(p);
              load(p, search);
            }}
          />
        </>
      )}
    </AdminShell>
  );
}
