import { createFileRoute, Link } from "@tanstack/react-router";
import { KeyRound } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/vynk/Logo";
import { forgotPasswordFn } from "@/lib/auth.functions";

export const Route = createFileRoute("/forgot-password")({
  component: ForgotPasswordPage,
  head: () => ({
    meta: [
      { title: "Forgot password — VynkCard" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!email.trim()) {
      setError("Email is required.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await forgotPasswordFn({ data: { email: email.trim() } });

      if (!result.success) {
        setError(result.message);
        return;
      }

      setMessage(result.message);
      setSubmitted(true);
    } catch {
      setError("Unable to process your request. Please try again.");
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
            <KeyRound className="size-5" />
          </div>
          <h1 className="font-display text-2xl font-semibold">Forgot your password?</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Enter the email associated with your VynkCard account.
          </p>

          {!submitted ? (
            <form onSubmit={(e) => void handleSubmit(e)} noValidate className="mt-6 grid gap-4">
              <div className="grid gap-1.5">
                <label htmlFor="forgot-email" className="text-sm font-medium">
                  Email
                </label>
                <input
                  id="forgot-email"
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

              {error ? (
                <p role="alert" className="text-sm font-medium text-destructive">
                  {error}
                </p>
              ) : null}

              <Button type="submit" className="mt-1 rounded-full" disabled={isLoading}>
                {isLoading ? "Processing..." : "Send reset link"}
              </Button>
            </form>
          ) : (
            <div className="mt-6 grid gap-4">
              {/* Generic message — always shown */}
              {message ? (
                <p role="status" className="text-sm text-muted-foreground">
                  {message}
                </p>
              ) : null}

              {/* ── DEVELOPMENT ONLY ── Never shown in production */}
              {/*
                <div
                  className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/30"
                  role="region"
                  aria-label="Development reset link"
                >
                  <p className="mb-2 text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                    ⚠ Development Only — Not sent in production
                  </p>
                  <p className="mb-3 text-sm text-amber-900 dark:text-amber-200">
                    Password reset request created. Use this link to reset the password:
                  </p>
                  <a
                    href={devResetUrl}
                    className="break-all text-sm font-medium text-primary hover:underline"
                  >
                    {devResetUrl}
                  </a>
                </div>
              */}

              <Button
                variant="outline"
                className="rounded-full"
                onClick={() => {
                  setSubmitted(false);
                  setEmail("");
                  setMessage(null);
                }}
              >
                Try a different email
              </Button>
            </div>
          )}

          <p className="mt-6 text-center text-xs text-muted-foreground">
            <Link to="/login" className="hover:underline">
              ← Back to Log in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
