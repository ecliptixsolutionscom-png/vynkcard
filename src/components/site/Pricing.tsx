import { Check, Star } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { plans } from "@/lib/plans";
import { Reveal, SectionHeading } from "./Reveal";

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-24 px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Pricing"
          title={<>Transparent packages, fully managed</>}
          subtitle="One-time setup includes design, build, revisions and publishing. No editor to learn."
        />
        <div className="mt-14 grid gap-4 lg:grid-cols-3">
          {plans.slice(0, 3).map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08}>
              <div
                className={`relative flex h-full flex-col rounded-3xl border p-7 transition-all duration-500 ${
                  p.highlight
                    ? "border-primary/50 bg-card shadow-[var(--shadow-elevated)] lg:-translate-y-3"
                    : "border-border bg-card/40 hover:-translate-y-1 hover:border-primary/30"
                }`}
              >
                {p.highlight ? (
                  <span className="absolute -top-3 left-7 inline-flex items-center gap-1 rounded-full bg-[image:var(--gradient-brand)] px-3 py-1 text-[10px] font-semibold tracking-widest text-primary-foreground uppercase">
                    <Star className="size-3" /> Most chosen
                  </span>
                ) : null}
                <h3 className="font-display text-lg font-semibold">{p.name}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{p.tagline}</p>
                <p className="mt-6 font-display text-4xl font-semibold">{p.price}</p>
                <p className="text-xs text-muted-foreground">{p.period}</p>
                <ul className="mt-6 flex-1 space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2.5 text-sm text-muted-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  asChild
                  variant={p.highlight ? "default" : "outline"}
                  className="mt-7 rounded-xl"
                >
                  <Link to="/onboarding">Start with {p.name}</Link>
                </Button>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {plans.slice(3).map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08}>
              <div className="flex h-full flex-col rounded-3xl border border-border bg-card/40 p-7 transition-all hover:border-primary/30">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-lg font-semibold">{p.name}</h3>
                  <p className="font-display text-2xl font-semibold">{p.price}</p>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{p.tagline}</p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2.5 text-sm text-muted-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button asChild variant="outline" className="mt-7 rounded-xl">
                  <a href="#contact">Talk to sales</a>
                </Button>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}