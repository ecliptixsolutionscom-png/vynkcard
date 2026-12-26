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
import { getAdminCustomersFn, type AdminCustomerRow } from "@/lib/admin-master.functions";
import { checkAdminAccessFn } from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/customers")({
  component: AdminCustomersPage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

function AdminCustomersPage() {
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const PAGE_SIZE = 20;

  const load = (p: number, s: string) => {
    setLoading(true);
    setError(null);
    void getAdminCustomersFn({ data: { page: p, pageSize: PAGE_SIZE, search: s || undefined } })
      .then((res) => {
        setCustomers(res.customers);
        setTotal(res.total);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load(1, "");
  }, []);

  return (
    <AdminShell>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">Admin</p>
          <h1 className="mt-1 text-2xl font-semibold text-white">Customers</h1>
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
            placeholder="Search name or email…"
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

      {error ? <p className="mb-4 text-sm text-red-400">{error}</p> : null}
      {loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : (
        <>
          <AdminTable
            columns={["Name / Email", "Status", "Cards", "Published", "Paid", "Joined", ""]}
            rows={customers.map((c) => [
              <div key="n">
                <Link
                  to="/vc-console-7f3k92/customers/$customerId"
                  params={{ customerId: c.id }}
                  className="font-medium text-sky-400 hover:underline"
                >
                  {c.name || c.email}
                </Link>
                <p className="text-xs text-slate-500">{c.email}</p>
              </div>,
              <AdminBadge key="s" value={c.status} color={statusColor(c.status)} />,
              c.cardCount,
              c.publishedCardCount,
              <AdminBadge
                key="p"
                value={c.hasPaid ? "Paid" : "Unpaid"}
                color={c.hasPaid ? "green" : "yellow"}
              />,
              fmtDate(c.created_at),
              <Link
                key="view"
                to="/vc-console-7f3k92/customers/$customerId"
                params={{ customerId: c.id }}
                className="text-xs text-sky-400 hover:underline"
              >
                View →
              </Link>,
            ])}
            emptyMessage="No customers found."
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
