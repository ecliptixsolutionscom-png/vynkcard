import { Check, Star } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { formPackages } from "@/lib/form-packages";
import { Container, Reveal, SectionHeading } from "./primitives";

export function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-28 py-14 md:py-20">
      <Container>
        <SectionHeading
          eyebrow="Pricing"
          title={<>Simple packages, fully managed</>}
          subtitle="One-time setup includes design, build, revisions and publishing. No editor to learn."
        />

        <div className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-5 md:grid-cols-2">
          {formPackages.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.08}>
              <div
                className={`relative flex h-full flex-col rounded-3xl border p-5 transition-all duration-500 sm:p-8 ${
                  p.highlight
                    ? "gradient-ring border-primary/40 bg-card/70 shadow-[var(--shadow-elevated)] md:-translate-y-4"
                    : "border-border bg-card/25 hover:-translate-y-1.5 hover:border-primary/30"
                }`}
              >
                {p.highlight ? (
                  <span className="absolute -top-3 left-8 inline-flex items-center gap-1 rounded-full bg-[image:var(--gradient-brand)] px-3 py-1 text-[10px] font-semibold tracking-widest text-primary-foreground uppercase">
                    <Star className="size-3" /> Recommended
                  </span>
                ) : null}
                <h3 className="font-display text-lg font-semibold">{p.name}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{p.description}</p>
                <p className="mt-7 font-display text-[2.5rem] leading-none font-semibold">
                  {p.price}
                </p>
                <p className="mt-2 text-xs tracking-wide text-muted-foreground">{p.period}</p>
                <ul className="mt-7 flex-1 space-y-3">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2.5 text-sm text-muted-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
                {p.note ? (
                  <p className="mt-6 rounded-xl border border-border/70 bg-muted/30 p-3 text-xs text-muted-foreground">
                    Note: {p.note}
                  </p>
                ) : null}
                <Button
                  asChild
                  variant={p.highlight ? "default" : "outline"}
                  size="lg"
                  className="mt-8 h-auto min-h-10 rounded-2xl py-2 text-center whitespace-normal"
                >
                  <Link to="/create" search={{ plan: p.id }}>Start with {p.name}</Link>
                </Button>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
