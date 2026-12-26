import { createFileRoute, Link } from "@tanstack/react-router";
import { Eye, EyeOff, Lock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/vynk/Logo";
import { loginFn } from "@/lib/auth.functions";

export const Route = createFileRoute("/login")({
  component: LoginPage,
  head: () => ({
    meta: [{ title: "Log in — VynkCard" }, { name: "robots", content: "noindex, nofollow" }],
  }),
 
  beforeLoad: async ({ search }) => {
    const { getCurrentUserFn } = await import("@/lib/auth.functions");
    const result = await getCurrentUserFn();
    if (result.loggedIn) {
      const { redirect } = await import("@tanstack/react-router");
      const target =
        search && typeof search === "object" && "redirect" in search
          ? String((search as Record<string, string>).redirect)
          : "/dashboard";
      throw redirect({ to: target });
    }
  },
});

function LoginPage() {
  // Pre-fill email from ?email= query param (set after signup redirect)
  const search = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const prefillEmail = search?.get("email") ?? "";
  const redirectTo = search?.get("redirect") ?? "";

  const [email, setEmail] = useState(prefillEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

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
        setError(result.message);
        return;
      }

      // Server-side role check drives post-login destination.
      // Priority order:
      //   1. Explicit ?redirect= param (e.g. from a protected route guard)
      //   2. Admin role → admin console
      //   3. Everyone else → customer dashboard
      if (redirectTo) {
        window.location.href = decodeURIComponent(redirectTo);
        return;
      }

      if (result.isAdmin) {
        window.location.href = "/vc-console-7f3k92";
        return;
      }

      window.location.href = "/dashboard";
    } catch {
      setError("Unable to log in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-background">
      <div className="mesh-bg pointer-events-none absolute inset-x-0 top-0 h-[420px]" />
      <div className="relative mx-auto max-w-md px-4 py-12">
        <header className="mb-10 flex items-center justify-between">
          <Logo compact />
        </header>

        <div className="rounded-[28px] border border-border bg-card/70 p-6 shadow-[var(--shadow-glass)] md:p-8">
          <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Lock className="size-5" />
          </div>
          <h1 className="font-display text-2xl font-semibold">Log in to VynkCard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link to="/signup" className="font-medium text-primary hover:underline">
              Sign up
            </Link>
          </p>

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 grid gap-4">
            {/* Email */}
            <div className="grid gap-1.5">
              <label htmlFor="login-email" className="text-sm font-medium">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="you@example.com"
                className="rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                disabled={isLoading}
              />
            </div>

            {/* Password + Eye */}
            <div className="grid gap-1.5">
              <label htmlFor="login-password" className="text-sm font-medium">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border border-border bg-background px-4 py-3 pr-12 text-sm outline-none focus:border-primary"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  tabIndex={0}
                >
                  {showPassword ? (
                    <EyeOff className="size-4" aria-hidden="true" />
                  ) : (
                    <Eye className="size-4" aria-hidden="true" />
                  )}
                </button>
              </div>
              {/* Forgot password link */}
              <Link
                to="/forgot-password"
                className="w-fit text-sm font-medium text-primary hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            {/* Error */}
            {error ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            ) : null}

            <Button type="submit" className="mt-1 rounded-full" disabled={isLoading}>
              {isLoading ? "Logging in..." : "Log in"}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-muted-foreground">
            <Link to="/create" className="hover:underline">
              ← Back to card creation
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
