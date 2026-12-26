// /vc-console-7f3k92/cards/$cardId  — admin card detail page

import React from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  AdminShell,
  AdminBadge,
  statusColor,
  fmtDate,
} from "@/components/admin/AdminShell";
import {
  getAdminCardDetailFn,
  checkAdminAccessFn,
  type AdminCardDetail,
} from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/cards/$cardId")({
  component: CardDetailPage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

function CardDetailPage() {
  const { cardId } = Route.useParams();
  const [detail, setDetail] = useState<AdminCardDetail | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [copyDone, setCopyDone] = useState(false);

  useEffect(() => {
    void getAdminCardDetailFn({ data: { cardId } })
      .then(setDetail)
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg === "Forbidden" || msg === "Unauthenticated") {
          window.location.href = "/admin-login";
        } else {
          setError("Unable to load card details.");
        }
      });
  }, [cardId]);

  // Loading
  if (detail === undefined && !error) {
    return <AdminShell><p className="text-sm text-slate-500">Loading card…</p></AdminShell>;
  }

  // Not found
  if (detail === null) {
    return (
      <AdminShell>
        <div className="rounded-xl border border-white/10 bg-white/5 p-8 text-center">
          <p className="text-lg font-semibold text-slate-300">Card not found</p>
          <p className="mt-1 text-sm text-slate-500">
            No card with ID: <span className="font-mono text-slate-400">{cardId}</span>
          </p>
          <Link to="/vc-console-7f3k92/cards" className="mt-4 inline-block text-sm text-sky-400 hover:underline">
            ← Back to Cards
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
        <Link to="/vc-console-7f3k92/cards" className="mt-4 inline-block text-sm text-sky-400 hover:underline">← Back to Cards</Link>
      </AdminShell>
    );
  }

  // Guaranteed non-null/undefined after guards above
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const d: AdminCardDetail = detail!;

  const copyUrl = async () => {
    await navigator.clipboard.writeText(new URL(`/card/${d.slug}`, window.location.origin).toString());
    setCopyDone(true);
    setTimeout(() => setCopyDone(false), 2000);
  };

  return (
    <AdminShell>
      {/* Breadcrumb */}
      <nav className="mb-5 flex items-center gap-2 text-xs text-slate-500">
        <Link to="/vc-console-7f3k92" className="hover:text-slate-300">Overview</Link>
        <span>/</span>
        <Link to="/vc-console-7f3k92/cards" className="hover:text-slate-300">Cards</Link>
        <span>/</span>
        <span className="text-slate-300">{d.title}</span>
      </nav>

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">Card</p>
          <h1 className="mt-1 text-2xl font-semibold text-white">{d.title}</h1>
          <p className="mt-0.5 font-mono text-sm text-slate-400">/card/{d.slug}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AdminBadge value={d.status} color={statusColor(d.status)} />
          <AdminBadge value={d.visibility} color={d.visibility === "public" ? "green" : "default"} />
        </div>
      </div>

      {/* Action buttons */}
      <div className="mb-6 flex flex-wrap gap-3">
        {d.status === "published" && (
          <a href={`/card/${d.slug}`} target="_blank" rel="noreferrer"
            className="rounded-lg border border-sky-500/40 bg-sky-500/10 px-4 py-2 text-sm font-medium text-sky-300 hover:bg-sky-500/20">
            Open Public Card ↗
          </a>
        )}
        <button type="button" onClick={() => void copyUrl()}
          className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/5">
          {copyDone ? "Copied!" : "Copy URL"}
        </button>
        {d.ownerId && (
          <Link to="/vc-console-7f3k92/customers/$customerId" params={{ customerId: d.ownerId }}
            className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/5">
            View Owner
          </Link>
        )}
        <Link to="/vc-console-7f3k92/cards"
          className="rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-slate-400 hover:bg-white/5">
          ← Back to Cards
        </Link>
      </div>

      {/* Info grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {([
          ["Card Slug", <span key="s" className="font-mono text-xs">{d.slug}</span>],
          ["Owner", d.ownerName || d.ownerEmail || "Unassigned"],
          ["Published", fmtDate(d.published_at)],
          ["Last Updated", fmtDate(d.updated_at)],
        ] as [string, React.ReactNode][]).map(([label, value]) => (
          <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">{label}</p>
            <div className="mt-2 text-sm text-slate-200">{value}</div>
          </div>
        ))}
      </div>

      {/* Two-column details */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Branding */}
        <section className="rounded-xl border border-white/10 bg-white/5 p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-200">Branding</h2>
          <dl className="grid gap-3 text-sm">
            {[
              ["Primary Colour", d.branding.primaryColor],
              ["Secondary Colour", d.branding.secondaryColor],
            ].map(([label, hex]) => (
              <div key={label} className="flex items-center justify-between">
                <dt className="text-slate-500">{label}</dt>
                <dd className="flex items-center gap-2">
                  {hex ? (
                    <>
                      <span className="inline-block size-4 rounded-full border border-white/20" style={{ background: hex }} />
                      <span className="font-mono text-xs text-slate-300">{hex}</span>
                    </>
                  ) : <span className="text-slate-600">—</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Enabled sections */}
        <section className="rounded-xl border border-white/10 bg-white/5 p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-200">Enabled Sections</h2>
          {d.sectionsEnabled.length === 0 ? (
            <p className="text-sm text-slate-500">No sections recorded.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {d.sectionsEnabled.map((s) => (
                <span key={s} className="rounded-full bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300 ring-1 ring-inset ring-sky-500/20">
                  {s}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Contact */}
        <section className="rounded-xl border border-white/10 bg-white/5 p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-200">Contact Information</h2>
          <dl className="grid gap-2 text-sm">
            {([
              ["Phone", d.contactInfo.phone],
              ["Email", d.contactInfo.email],
              ["Website", d.contactInfo.website],
              ["Address", d.contactInfo.address],
            ] as [string, string | null][]).map(([label, value]) => (
              <div key={label} className="flex items-start justify-between gap-4">
                <dt className="text-slate-500">{label}</dt>
                <dd className="text-right text-slate-300">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Owner */}
        <section className="rounded-xl border border-white/10 bg-white/5 p-5">
          <h2 className="mb-4 text-sm font-semibold text-slate-200">Owner</h2>
          {d.ownerId ? (
            <>
              <dl className="grid gap-2 text-sm">
                {([
                  ["Name", d.ownerName],
                  ["Email", d.ownerEmail],
                  ["ID", d.ownerId],
                ] as [string, string | null][]).map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-4">
                    <dt className="text-slate-500">{label}</dt>
                    <dd className="font-mono text-xs text-slate-300">{value || "—"}</dd>
                  </div>
                ))}
              </dl>
              <Link
                to="/vc-console-7f3k92/customers/$customerId"
                params={{ customerId: d.ownerId }}
                className="mt-4 inline-block text-xs text-sky-400 hover:underline"
              >
                View full customer profile →
              </Link>
            </>
          ) : (
            <p className="text-sm text-slate-500">No owner assigned.</p>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
