// /vc-console-7f3k92/payments/$paymentId — admin payment detail

import React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AdminShell,
  AdminBadge,
  statusColor,
  fmtDate,
  fmtAmount,
} from "@/components/admin/AdminShell";
import { getAdminPaymentsFn, checkAdminAccessFn } from "@/lib/admin-master.functions";
import type { AdminPaymentRow } from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/payments/$paymentId")({
  component: PaymentDetailPage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

function PaymentDetailPage() {
  const { paymentId } = Route.useParams();
  // Payments list uses server-side search; we fetch page 1 and find our record
  const [payment, setPayment] = useState<AdminPaymentRow | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch with the paymentId as a search to narrow down the result
    void getAdminPaymentsFn({ data: { page: 1, pageSize: 20, search: paymentId } })
      .then((res) => {
        const found = res.payments.find((p) => p.id === paymentId);
        setPayment(found ?? null);
      })
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg === "Forbidden" || msg === "Unauthenticated") {
          window.location.href = "/admin-login";
        } else {
          setError("Unable to load payment details.");
        }
      });
  }, [paymentId]);

  if (payment === undefined && !error) {
    return (
      <AdminShell>
        <p className="text-sm text-slate-500">Loading payment…</p>
      </AdminShell>
    );
  }

  if (payment === null) {
    return (
      <AdminShell>
        <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center">
          <p className="text-lg font-semibold text-slate-300">Payment not found</p>
          <p className="mt-1 text-sm text-slate-500">
            No payment record exists with ID:{" "}
            <span className="font-mono text-slate-400">{paymentId}</span>
          </p>
          <p className="mt-2 text-xs text-slate-600">
            Note: payment records require MySQL + Razorpay to be configured.
          </p>
          <Link
            to="/vc-console-7f3k92/payments"
            className="mt-4 inline-block text-sm text-sky-400 hover:underline"
          >
            ← Back to Payments
          </Link>
        </div>
      </AdminShell>
    );
  }

  if (error) {
    return (
      <AdminShell>
        <p className="text-sm text-red-400">{error}</p>
        <Link
          to="/vc-console-7f3k92/payments"
          className="mt-4 inline-block text-sm text-sky-400 hover:underline"
        >
          ← Back to Payments
        </Link>
      </AdminShell>
    );
  }

  // Guaranteed non-null/undefined after all early-return guards
  const p: AdminPaymentRow = payment as AdminPaymentRow;

  return (
    <AdminShell>
      {/* Breadcrumb */}
      <nav className="mb-5 flex items-center gap-2 text-xs text-slate-500">
        <Link to="/vc-console-7f3k92" className="hover:text-slate-300">Overview</Link>
        <span>/</span>
        <Link to="/vc-console-7f3k92/payments" className="hover:text-slate-300">Payments</Link>
        <span>/</span>
        <span className="font-mono text-slate-300">{p.payment_id || p.id}</span>
      </nav>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">Payment</p>
          <h1 className="mt-1 font-mono text-xl font-semibold text-white">
            {p.payment_id || p.order_id || `#${p.id}`}
          </h1>
        </div>
        <AdminBadge value={p.status} color={statusColor(p.status)} />
      </div>

      {/* Details */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {([
          ["Payment ID", <span key="pid" className="font-mono text-xs">{p.payment_id || "—"}</span>],
          ["Order ID", <span key="oid" className="font-mono text-xs">{p.order_id || "—"}</span>],
          ["Internal ID", <span key="iid" className="font-mono text-xs">{p.id}</span>],
          ["Amount", <span key="amt" className="text-base font-semibold text-white">{fmtAmount(p.amount, p.currency)}</span>],
          ["Currency", p.currency],
          ["Status", <AdminBadge key="st" value={p.status} color={statusColor(p.status)} />],
          ["Customer Name", p.ownerName || "—"],
          ["Customer Email", p.ownerEmail || "—"],
          ["Date", fmtDate(p.created_at)],
        ] as [string, React.ReactNode][]).map(([label, value]) => (
          <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</p>
            <div className="mt-2 text-sm text-slate-200">{value}</div>
          </div>
        ))}
      </div>

      <p className="mt-6 text-xs text-slate-600">
        Full card numbers, CVVs, and Razorpay secrets are never stored or displayed here.
      </p>

      <div className="mt-6">
        <Link to="/vc-console-7f3k92/payments" className="text-sm text-slate-400 hover:text-slate-200 hover:underline">
          ← Back to Payments
        </Link>
      </div>
    </AdminShell>
  );
}
