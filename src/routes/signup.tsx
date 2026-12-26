import { createFileRoute, Link } from "@tanstack/react-router";
import { Eye, EyeOff, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/vynk/Logo";
import { signupFn } from "@/lib/auth.functions";

export const Route = createFileRoute("/signup")({
  component: SignupPage,
  head: () => ({
    meta: [{ title: "Sign up — VynkCard" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  /** Already-authenticated users go straight to the dashboard. */
  beforeLoad: async () => {
    const { getCurrentUserFn } = await import("@/lib/auth.functions");
    const result = await getCurrentUserFn();
    if (result.loggedIn) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/dashboard" });
    }
  },
});

function SignupPage() {
  const search = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : null;
  const draftSlug = search?.get("draft") ?? undefined;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Name is required.");
      return;
    }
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
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await signupFn({
        data: {
          name: name.trim(),
          email: email.trim(),
          password,
          draftSlug,
        },
      });

      if (!result.success) {
        setError(result.message);
        return;
      }

      // Redirect to login — prefill email, never password
      window.location.href = `/login?email=${encodeURIComponent(result.email)}`;
    } catch {
      setError("Unable to create account. Please try again.");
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
            <Sparkles className="size-5" />
          </div>
          <h1 className="font-display text-2xl font-semibold">Create your VynkCard account</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-primary hover:underline">
              Log in
            </Link>
          </p>

          <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 grid gap-4">
            {/* Name */}
            <div className="grid gap-1.5">
              <label htmlFor="signup-name" className="text-sm font-medium">
                Name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setError(null);
                }}
                placeholder="Your name"
                className="rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                disabled={isLoading}
              />
            </div>

            {/* Email */}
            <div className="grid gap-1.5">
              <label htmlFor="signup-email" className="text-sm font-medium">
                Email
              </label>
              <input
                id="signup-email"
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
              <label htmlFor="signup-password" className="text-sm font-medium">
                Password
              </label>
              <div className="relative">
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError(null);
                  }}
                  placeholder="At least 8 characters"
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
              <p className="text-xs text-muted-foreground">Minimum 8 characters.</p>
            </div>

            {/* Error */}
            {error ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {error}
              </p>
            ) : null}

            <Button type="submit" className="mt-1 rounded-full" disabled={isLoading}>
              {isLoading ? "Creating account..." : "Create account"}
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
