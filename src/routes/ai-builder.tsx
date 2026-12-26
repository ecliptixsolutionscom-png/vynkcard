// ============================================================
// VynkCard — AI Builder Route  (/ai-builder)
// Safe development route — old /onboarding is untouched
// ============================================================

import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Logo } from "@/components/vynk/Logo";
import { AIOnboarding } from "@/components/onboarding/AIOnboarding/AIOnboarding";

export const Route = createFileRoute("/ai-builder")({
  component: AIBuilder,
  head: () => ({
    meta: [
      { title: "Build Your VynkCard — AI-Powered Digital Business Card" },
      {
        name: "description",
        content:
          "Tell VynkCard AI about your business and get a professional digital business card in minutes — no design skills needed.",
      },
      { property: "og:title", content: "Build Your VynkCard — AI Builder" },
      {
        property: "og:description",
        content:
          "AI-powered digital business card builder. Fill in your business details and VynkCard AI handles the design.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/ai-builder" },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [{ rel: "canonical", href: "/ai-builder" }],
  }),
});

function AIBuilder() {
  return (
    <main className="relative min-h-screen pb-20">
      {/* Background mesh */}
      <div
        className="mesh-bg pointer-events-none absolute inset-x-0 top-0 h-[480px]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-3xl px-4 pt-8">
        {/* Top nav */}
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Back to site"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to site
          </Link>
          <Logo compact />
        </div>

        {/* Hero heading */}
        <div className="mb-10 mt-8 text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-4 py-1.5 text-xs font-semibold text-primary">
            <Sparkles className="size-3.5" aria-hidden="true" />
            AI Builder — Phase 1 Preview
          </div>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Build your <span className="text-gradient">VynkCard</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            Tell us about your business. VynkCard AI will turn your information into a professional
            digital business card.
          </p>
        </div>

        {/* Onboarding wizard */}
        <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <AIOnboarding />
        </div>

        {/* Footer note */}
        <p className="mt-6 text-center text-xs text-muted-foreground/60">
          No account needed at this stage. Your progress is saved automatically.
        </p>
      </div>
    </main>
  );
}
