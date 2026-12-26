import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  getAdminConfigStatusFn,
  checkAdminAccessFn,
  type AdminConfigStatus,
} from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92/settings")({
  component: AdminSettingsPage,
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
});

type ConfigStatus = "configured" | "missing" | "optional-missing" | "optional-set";

function ConfigRow({
  label,
  status,
  note,
}: {
  label: string;
  status: ConfigStatus;
  note?: string;
}) {
  const styles: Record<ConfigStatus, string> = {
    configured: "text-emerald-300 bg-emerald-500/10 ring-emerald-500/20",
    missing: "text-red-300 bg-red-500/10 ring-red-500/20",
    "optional-missing": "text-slate-500 bg-white/5 ring-white/10",
    "optional-set": "text-sky-300 bg-sky-500/10 ring-sky-500/20",
  };
  const labels: Record<ConfigStatus, string> = {
    configured: "Configured",
    missing: "Missing — required",
    "optional-missing": "Not set (optional)",
    "optional-set": "Configured (optional)",
  };

  return (
    <div className="flex items-center justify-between gap-4 border-b border-white/5 py-3 last:border-0">
      <div>
        <p className="text-sm font-medium text-slate-200">{label}</p>
        {note ? <p className="mt-0.5 text-xs text-slate-500">{note}</p> : null}
      </div>
      <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[status]}`}>
        {labels[status]}
      </span>
    </div>
  );
}

function toStatus(present: boolean, required: boolean): ConfigStatus {
  if (present) return required ? "configured" : "optional-set";
  return required ? "missing" : "optional-missing";
}

function AdminSettingsPage() {
  const [cfg, setCfg] = useState<AdminConfigStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getAdminConfigStatusFn()
      .then(setCfg)
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Failed to load"));
  }, []);

  return (
    <AdminShell>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">Admin</p>
        <h1 className="mt-1 text-2xl font-semibold text-white">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Live configuration status — secret values are never shown here.
        </p>
      </div>

      {error ? <p className="mb-4 text-sm text-red-400">{error}</p> : null}

      {!cfg ? (
        <p className="text-sm text-slate-500">Loading configuration status…</p>
      ) : (
        <>
          {/* Mode banner */}
          <div className={`mb-6 rounded-xl border p-4 text-sm font-medium ${
            cfg.localMode
              ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          }`}>
            {cfg.localMode
              ? "Running in LOCAL DEV mode — MySQL not configured. Data is stored in .local-auth/ and .local-cards/ JSON files."
              : "Running in PRODUCTION mode — MySQL is configured and active."}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Database */}
            <section className="rounded-xl border border-white/10 bg-white/5 p-5">
              <h2 className="mb-4 text-sm font-semibold text-slate-200">Database</h2>
              <ConfigRow
                label="MySQL (MYSQL_HOST / USER / PASSWORD / DATABASE)"
                status={toStatus(cfg.mysql, false)}
                note="Required for production data. Without MySQL, local JSON fallback is used."
              />
              <ConfigRow
                label="Local JSON fallback"
                status={cfg.localMode ? "configured" : "optional-missing"}
                note="Active when MySQL env vars are absent in development."
              />
            </section>

            {/* Auth */}
            <section className="rounded-xl border border-white/10 bg-white/5 p-5">
              <h2 className="mb-4 text-sm font-semibold text-slate-200">Authentication</h2>
              <ConfigRow
                label="SESSION_SECRET"
                status={toStatus(cfg.sessionSecret, true)}
                note="Required — min 32 random chars. Used to sign session cookies."
              />
              <ConfigRow
                label="ADMIN_USER_IDS"
                status={toStatus(cfg.adminUserIds, false)}
                note="Comma-separated local user IDs with admin access (local dev only)."
              />
            </section>

            {/* Payments */}
            <section className="rounded-xl border border-white/10 bg-white/5 p-5">
              <h2 className="mb-4 text-sm font-semibold text-slate-200">Payments (Razorpay)</h2>
              <ConfigRow
                label="RAZORPAY_KEY_ID"
                status={toStatus(cfg.razorpayKeyId, false)}
                note="Public key used for checkout initialization."
              />
              <ConfigRow
                label="RAZORPAY_KEY_SECRET"
                status={toStatus(cfg.razorpayKeySecret, false)}
                note="Server-side only — never sent to the browser."
              />
              <ConfigRow
                label="RAZORPAY_WEBHOOK_SECRET"
                status={toStatus(cfg.razorpayWebhookSecret, false)}
                note="Required for webhook signature verification."
              />
            </section>

            {/* Email */}
            <section className="rounded-xl border border-white/10 bg-white/5 p-5">
              <h2 className="mb-4 text-sm font-semibold text-slate-200">Email (Resend)</h2>
              <ConfigRow
                label="RESEND_API_KEY"
                status={toStatus(cfg.resendApiKey, false)}
                note="Server-side only — used for password reset emails."
              />
              <ConfigRow
                label="RESEND_FROM_EMAIL"
                status={toStatus(cfg.resendFromEmail, false)}
                note="Sender address for transactional email."
              />
              <ConfigRow
                label="APP_URL"
                status={toStatus(cfg.appUrl, false)}
                note="Base URL used to construct password reset links."
              />
            </section>

            {/* AI */}
            <section className="rounded-xl border border-white/10 bg-white/5 p-5">
              <h2 className="mb-4 text-sm font-semibold text-slate-200">AI Providers</h2>
              <ConfigRow
                label="GEMINI_API_KEY_1–3"
                status={toStatus(cfg.gemini, false)}
                note="Google Gemini — primary AI provider. Up to 3 rotation keys."
              />
              <ConfigRow
                label="GROQ_API_KEY_1–3"
                status={toStatus(cfg.groq, false)}
                note="Groq — optional fallback AI provider."
              />
              <ConfigRow
                label="OPENROUTER_API_KEY_1–3"
                status={toStatus(cfg.openrouter, false)}
                note="OpenRouter — optional fallback AI provider."
              />
            </section>

            {/* Admin / Domain */}
            <section className="rounded-xl border border-white/10 bg-white/5 p-5">
              <h2 className="mb-4 text-sm font-semibold text-slate-200">Domain & Admin</h2>
              <ConfigRow
                label="VYNKCARD_BASE_DOMAIN"
                status={toStatus(cfg.vynkcardBaseDomain, false)}
                note="Used for public card subdomain routing in production."
              />
            </section>
          </div>

          {/* Security reminder */}
          <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
            <p className="text-sm font-semibold text-amber-300">Security reminder</p>
            <p className="mt-1 text-xs leading-5 text-amber-400/80">
              All secret values (API keys, passwords, session secrets) are stored only in environment
              variables and are never exposed through this interface. To update configuration, edit
              your <code className="font-mono">.env.local</code> file and restart the server.
            </p>
          </div>
        </>
      )}
    </AdminShell>
  );
}
