import { Palette, Rocket, LifeBuoy, TrendingUp } from "lucide-react";
import { Container, Reveal, SectionHeading, SpotlightCard } from "./primitives";

const items = [
  {
    icon: Palette,
    title: "Designed by our studio",
    body: "A senior designer builds every card by hand around your brand — you never touch an editor.",
  },
  {
    icon: Rocket,
    title: "Live in 48 hours",
    body: "From a completed submission to a published smart card, QR pack and short link in two days.",
  },
  {
    icon: TrendingUp,
    title: "Built to convert",
    body: "Enquiry forms, WhatsApp chat and booking sit exactly where your customers decide.",
  },
  {
    icon: LifeBuoy,
    title: "Managed forever",
    body: "Need an update? Message our team — edits are handled for you, not by you.",
  },
];

export function WhyChoose() {
  return (
    <section id="why" className="scroll-mt-28 py-14 md:py-20">
      <Container>
        <SectionHeading
          eyebrow="Why Vynk Card"
          title={<>Why businesses choose Vynk Card</>}
          subtitle="One link and one QR replace your paper card, brochure, catalogue and enquiry form."
        />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={i * 0.08}>
              <SpotlightCard className="h-full p-7">
                <span className="gradient-ring grid size-14 place-items-center rounded-2xl bg-secondary text-primary transition-transform duration-500 group-hover:scale-110">
                  <it.icon className="size-6" />
                </span>
                <h3 className="mt-6 font-display text-lg font-semibold">{it.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{it.body}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}