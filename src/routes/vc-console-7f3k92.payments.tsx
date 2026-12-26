import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AdminShell,
  AdminTable,
  AdminBadge,
  AdminPagination,
  statusColor,
  fmtDate,
  fmtAmount,
} from "@/components/admin/AdminShell";
import { getAdminPaymentsFn, type AdminPaymentRow } from "@/lib/admin-master.functions";
import { checkAdminAccessFn } from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/payments")({
  component: AdminPaymentsPage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const PAGE_SIZE = 20;

  const load = (p: number, s: string) => {
    setLoading(true);
    setError(null);
    void getAdminPaymentsFn({ data: { page: p, pageSize: PAGE_SIZE, search: s || undefined } })
      .then((res) => {
        setPayments(res.payments);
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
          <h1 className="mt-1 text-2xl font-semibold text-white">Payments</h1>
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
            placeholder="Order ID, Payment ID, email…"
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

      {total === 0 && !loading && !error ? (
        <div className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-slate-500">
          No payment records yet.
          <span className="ml-1 text-slate-600">
            Payment records require MySQL + Razorpay to be configured.
          </span>
        </div>
      ) : loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : (
        <>
          <AdminTable
            columns={["Order / Payment ID", "Customer", "Amount", "Status", "Date", ""]}
            rows={payments.map((p) => [
              <div key="id">
                <Link
                  to="/vc-console-7f3k92/payments/$paymentId"
                  params={{ paymentId: p.id }}
                  className="font-mono text-xs text-sky-400 hover:underline"
                >
                  {p.payment_id || p.id}
                </Link>
                <p className="font-mono text-[11px] text-slate-500">{p.order_id || "—"}</p>
              </div>,
              <div key="c">
                <p className="text-xs text-slate-300">{p.ownerName || "—"}</p>
                <p className="text-xs text-slate-500">{p.ownerEmail || "—"}</p>
              </div>,
              fmtAmount(p.amount, p.currency),
              <AdminBadge key="s" value={p.status} color={statusColor(p.status)} />,
              fmtDate(p.created_at),
              <Link
                key="view"
                to="/vc-console-7f3k92/payments/$paymentId"
                params={{ paymentId: p.id }}
                className="text-xs text-sky-400 hover:underline"
              >
                View →
              </Link>,
            ])}
            emptyMessage="No payments found."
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
