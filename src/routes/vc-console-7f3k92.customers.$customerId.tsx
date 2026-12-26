// ============================================================
// /vc-console-7f3k92/customers/$customerId
// Customer detail page — admin only.
// Shows real data for the specific customer identified by ID.
// ============================================================

import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AdminShell,
  AdminBadge,
  statusColor,
  fmtDate,
  fmtAmount,
} from "@/components/admin/AdminShell";
import {
  getAdminCustomerDetailFn,
  checkAdminAccessFn,
  type AdminCustomerDetail,
} from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/customers/$customerId")({
  component: CustomerDetailPage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

function CustomerDetailPage() {
  const { customerId } = Route.useParams();
  const [detail, setDetail] = useState<AdminCustomerDetail | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getAdminCustomerDetailFn({ data: { customerId } })
      .then(setDetail)
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg === "Forbidden" || msg === "Unauthenticated") {
          window.location.href = "/admin-login";
        } else {
          setError("Unable to load customer details.");
        }
      });
  }, [customerId]);

  // Loading
  if (detail === undefined && !error) {
    return (
      <AdminShell>
        <p className="text-sm text-slate-500">Loading customer…</p>
      </AdminShell>
    );
  }

  // Not found
  if (detail === null) {
    return (
      <AdminShell>
        <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center">
          <p className="text-lg font-semibold text-slate-300">Customer not found</p>
          <p className="mt-1 text-sm text-slate-500">
            No customer exists with ID: <span className="font-mono text-slate-400">{customerId}</span>
          </p>
          <Link
            to="/vc-console-7f3k92/customers"
            className="mt-4 inline-block text-sm text-sky-400 hover:underline"
          >
            ← Back to Customers
          </Link>
        </div>
      </AdminShell>
    );
  }

  // Error
  if (error) {
    return (
      <AdminShell>
        <p className="text-sm text-red-400">{error}</p>
        <Link
          to="/vc-console-7f3k92/customers"
          className="mt-4 inline-block text-sm text-sky-400 hover:underline"
        >
          ← Back to Customers
        </Link>
      </AdminShell>
    );
  }

  const { user, cards, payments } = detail as NonNullable<typeof detail>;

  return (
    <AdminShell>
      {/* Breadcrumb */}
      <nav className="mb-5 flex items-center gap-2 text-xs text-slate-500">
        <Link to="/vc-console-7f3k92" className="hover:text-slate-300">Overview</Link>
        <span>/</span>
        <Link to="/vc-console-7f3k92/customers" className="hover:text-slate-300">Customers</Link>
        <span>/</span>
        <span className="text-slate-300">{user.name || user.email}</span>
      </nav>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">Customer</p>
          <h1 className="mt-1 text-2xl font-semibold text-white">{user.name || user.email}</h1>
          <p className="mt-0.5 text-sm text-slate-400">{user.email}</p>
        </div>
        <AdminBadge value={user.status} color={statusColor(user.status)} />
      </div>

      {/* Info grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Customer ID", value: <span className="font-mono text-xs">{user.id}</span> },
          { label: "Account Status", value: <AdminBadge value={user.status} color={statusColor(user.status)} /> },
          { label: "Registered", value: fmtDate(user.created_at) },
          { label: "Last Updated", value: fmtDate(user.updated_at) },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</p>
            <div className="mt-2 text-sm text-slate-200">{value}</div>
          </div>
        ))}
      </div>

      {/* Cards owned */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-200">
            Cards ({cards.length})
          </h2>
          <Link
            to="/vc-console-7f3k92/cards"
            className="text-xs text-sky-400 hover:underline"
          >
            View all cards →
          </Link>
        </div>

        {cards.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-500">
            No cards yet.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cards.map((card: AdminCustomerDetail["cards"][number]) => (
              <div
                key={card.slug}
                className="rounded-xl border border-white/10 bg-white/5 p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      to="/vc-console-7f3k92/cards/$cardId"
                      params={{ cardId: card.id }}
                      className="truncate font-medium text-sky-400 hover:underline"
                    >
                      {card.title}
                    </Link>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-slate-500">
                      /card/{card.slug}
                    </p>
                  </div>
                  <AdminBadge value={card.status} color={statusColor(card.status)} />
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <Link
                    to="/vc-console-7f3k92/cards/$cardId"
                    params={{ cardId: card.id }}
                    className="text-xs text-sky-400 hover:underline"
                  >
                    Details
                  </Link>
                  {card.status === "published" && (
                    <a
                      href={`/card/${card.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs text-slate-400 hover:text-sky-400 hover:underline"
                    >
                      Open card ↗
                    </a>
                  )}
                  <span className="ml-auto text-[11px] text-slate-600">
                    {fmtDate(card.created_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Payments */}
      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold text-slate-200">
          Payments ({payments.length})
        </h2>

        {payments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-500">
            No payment records.
            {!payments.length && (
              <span className="ml-1 text-slate-600">(Payments require MySQL + Razorpay.)</span>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 bg-white/5">
                  {["Payment ID", "Order ID", "Amount", "Status", "Date"].map((h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-slate-400"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {payments.map((p: AdminCustomerDetail["payments"][number]) => (
                  <tr key={p.id} className="border-b border-white/5 last:border-0">
                    <td className="px-4 py-3 font-mono text-xs text-slate-300">
                      {p.payment_id || "—"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {p.order_id || "—"}
                    </td>
                    <td className="px-4 py-3 text-slate-200">
                      {fmtAmount(p.amount, p.currency)}
                    </td>
                    <td className="px-4 py-3">
                      <AdminBadge value={p.status} color={statusColor(p.status)} />
                    </td>
                    <td className="px-4 py-3 text-slate-500">{fmtDate(p.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Back */}
      <div className="mt-8">
        <Link
          to="/vc-console-7f3k92/customers"
          className="text-sm text-slate-400 hover:text-slate-200 hover:underline"
        >
          ← Back to Customers
        </Link>
      </div>
    </AdminShell>
  );
}
