// ============================================================
// VynkCard — Super Admin Login Page  /admin-login
//
// Dedicated login page for administrator accounts only.
// Visually distinct from the customer /login page.
//
// Security:
//  - Calls the existing loginFn (same bcrypt verification, same session cookie)
//  - Checks result.isAdmin (returned from server) before allowing entry
//  - Does NOT reveal whether an email is registered
//  - Does NOT grant admin access to non-admin users
//  - Session is established server-side before any admin UI renders
//  - Every vc-console route re-checks admin role independently via checkAdminAccessFn
// ============================================================

import { createFileRoute } from "@tanstack/react-router";
import { Eye, EyeOff, Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { loginFn, getCurrentUserFn } from "@/lib/auth.functions";
import { checkAdminAccessFn } from "@/lib/admin-master.functions";

const ADMIN_CONSOLE = "/vc-console-7f3k92";

export const Route = createFileRoute("/admin-login")({
  component: AdminLoginPage,
  head: () => ({
    meta: [
      { title: "Admin Sign In — VynkCard" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  /**
   * beforeLoad: if already logged in AND admin, go straight to the console.
   * If logged in but NOT admin, let the page render — it will show an error.
   */
  beforeLoad: async ({ search }) => {
    const result = await checkAdminAccessFn();
    if (result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      // Already authenticated as admin — skip the login form
      const redirectTo =
        search && typeof search === "object" && "redirect" in search
          ? String((search as Record<string, string>)["redirect"])
          : ADMIN_CONSOLE;
      throw redirect({ to: redirectTo });
    }
  },
});

function AdminLoginPage() {
  const search =
    typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const redirectTo = search?.get("redirect") ?? ADMIN_CONSOLE;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  // Shown while the beforeLoad check runs client-side on mount
  const [checking, setChecking] = useState(true);

  // Client-side: check session on mount so a logged-in admin
  // who lands here (e.g. direct URL) gets forwarded immediately.
  useEffect(() => {
    void (async () => {
      try {
        const user = await getCurrentUserFn();
        if (user.loggedIn) {
          // They are logged in — check if admin
          const access = await checkAdminAccessFn();
          if (access.ok) {
            window.location.href = redirectTo;
            return;
          }
          // Logged in but not admin
          setError("This portal is for administrators only.");
        }
      } finally {
        setChecking(false);
      }
    })();
  }, [redirectTo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (!password) {
      setError("Password is required.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginFn({ data: { email: email.trim(), password } });

      if (!result.success) {
        // Generic — do not reveal whether the email exists
        setError("Invalid credentials. Please try again.");
        return;
      }

      if (!result.isAdmin) {
        setError("This account does not have administrator access.");
        return;
      }

      // Admin confirmed server-side — navigate to console
      window.location.href = redirectTo;
    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // Full-screen loading state while session check runs
  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <Loader2 className="size-6 animate-spin text-sky-400" />
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-12">
      {/* Subtle radial glow behind the form */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="size-[520px] rounded-full bg-sky-500/5 blur-[120px]" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Wordmark */}
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-sky-500/15">
              <ShieldCheck className="size-5 text-sky-400" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">VynkCard</span>
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-white">Super Admin</h1>
            <p className="mt-1 text-sm text-slate-400">Master Control Panel</p>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-7 shadow-2xl backdrop-blur-sm">
          <form
            onSubmit={(e) => void handleSubmit(e)}
            noValidate
            aria-label="Super Admin sign in"
          >
            {/* Email */}
            <div className="grid gap-1.5">
              <label
                htmlFor="admin-email"
                className="text-xs font-semibold uppercase tracking-widest text-slate-400"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="admin@example.com"
                aria-describedby={error ? "admin-error" : undefined}
                className="rounded-lg border border-white/10 bg-slate-800 px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 disabled:opacity-50"
                disabled={isLoading}
              />
            </div>

            {/* Password */}
            <div className="mt-4 grid gap-1.5">
              <label
                htmlFor="admin-password"
                className="text-xs font-semibold uppercase tracking-widest text-slate-400"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="••••••••••••"
                  aria-describedby={error ? "admin-error" : undefined}
                  className="w-full rounded-lg border border-white/10 bg-slate-800 px-4 py-3 pr-12 text-sm text-white placeholder:text-slate-600 outline-none transition-colors focus:border-sky-500 focus:ring-1 focus:ring-sky-500/30 disabled:opacity-50"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center text-slate-500 transition-colors hover:text-slate-300 focus-visible:outline-none"
                  tabIndex={0}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <p
                id="admin-error"
                role="alert"
                className="mt-4 rounded-lg bg-red-500/10 px-3 py-2.5 text-sm font-medium text-red-400"
              >
                {error}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Verifying…
                </>
              ) : (
                "Sign In"
              )}
            </button>
          </form>

          {/* Forgot password */}
          <div className="mt-5 text-center">
            <a
              href="/forgot-password"
              className="text-xs text-slate-500 transition-colors hover:text-slate-300"
            >
              Forgot password?
            </a>
          </div>
        </div>

        {/* Security note */}
        <p className="mt-6 text-center text-[11px] text-slate-600">
          Restricted access. Unauthorised attempts are logged.
        </p>
      </div>
    </div>
  );
}
