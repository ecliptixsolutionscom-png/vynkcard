import { Palette, Rocket, LifeBuoy, TrendingUp } from "lucide-react";
import { Container, Reveal } from "./primitives";
import { VynkCardIdentityVisual } from "./ProductVisuals";

const items = [
  {
    icon: Palette,
    title: "Designed by our studio",
    body: "A polished digital presence built around your brand, not a blank template.",
  },
  {
    icon: Rocket,
    title: "Live in 48 hours",
    body: "From completed submission to published smart card, QR pack and short link.",
  },
  {
    icon: TrendingUp,
    title: "Built to convert",
    body: "Enquiry forms, WhatsApp, booking and business actions placed where decisions happen.",
  },
  {
    icon: LifeBuoy,
    title: "Managed for you",
    body: "Need an edit later? Message the team and your business identity stays current.",
  },
];

export function WhyChoose() {
  return (
    <section id="why" className="scroll-mt-28 py-16 md:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <Reveal>
            <p className="text-xs font-semibold tracking-[0.24em] text-accent uppercase">
              01 - Digital identity
            </p>
            <h2 className="mt-5 max-w-4xl font-editorial text-[3.2rem] leading-[0.94] font-medium text-balance md:text-[6rem]">
              Your business deserves more than a digital contact card.
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              VynkCard brings your identity, information, communication and customer actions
              together in one intelligent digital experience.
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <VynkCardIdentityVisual />
          </Reveal>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 0.06}>
              <div className="h-full rounded-[28px] border border-border bg-card/35 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/35">
                <span className="grid size-11 place-items-center rounded-full bg-secondary text-accent">
                  <it.icon className="size-5" />
                </span>
                <h3 className="mt-6 text-base font-semibold">{it.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{it.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
