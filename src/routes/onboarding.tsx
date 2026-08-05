import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/vynk/Logo";
import { Wizard } from "@/components/onboarding/Wizard";

export const Route = createFileRoute("/onboarding")({
  component: Onboarding,
  head: () => ({
    meta: [
      { title: "Client Onboarding — Vynk Card by Ecliptix Solutions" },
      {
        name: "description",
        content:
          "Submit your business information and our design team will build your premium Vynk Card — a smart digital identity with QR, mini website and lead tools.",
      },
      { property: "og:title", content: "Client Onboarding — Vynk Card" },
      {
        property: "og:description",
        content: "A guided 15-step form. Our studio designs and publishes your smart card for you.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/onboarding" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/onboarding" }],
  }),
});

function Onboarding() {
  return (
    <main className="relative min-h-screen px-4 pt-8 pb-16">
      <div className="mesh-bg pointer-events-none absolute inset-x-0 top-0 h-[520px]" />
      <div className="relative mx-auto max-w-3xl">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back to site
          </Link>
          <Logo compact />
        </div>
        <div className="mt-6 mb-5 text-center">
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">
            Client <span className="text-gradient">Onboarding</span>
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Share your business details — our studio designs, reviews and publishes your card.
          </p>
        </div>
        <Wizard />
      </div>
    </main>
  );
}