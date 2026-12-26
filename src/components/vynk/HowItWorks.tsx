import { ClipboardList, Eye, Share2, Wand2 } from "lucide-react";
import { Container, Reveal, SectionHeading } from "./primitives";

const steps = [
  {
    icon: ClipboardList,
    title: "Tell us about your business.",
    body: "Share your information, logo, photos and goals through a guided onboarding flow.",
  },
  {
    icon: Wand2,
    title: "VynkCard structures your digital identity.",
    body: "Our team organizes your content into a polished smart card, business showcase and QR experience.",
  },
  {
    icon: Eye,
    title: "Review and refine your experience.",
    body: "Check the draft, request changes and approve the final card before it goes live.",
  },
  {
    icon: Share2,
    title: "Publish and share.",
    body: "Receive your live card, smart link and print-ready QR assets for every customer touchpoint.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-28 py-16 md:py-24">
      <Container>
        <SectionHeading
          eyebrow="07 - How it works"
          title={<>From business details to live identity.</>}
          subtitle="A minimal process designed to get your digital presence online quickly."
        />

        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.title} delay={i * 0.08}>
              <div className="h-full rounded-[32px] border border-border bg-card/35 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/35">
                <div className="flex items-center justify-between">
                  <span className="grid size-12 place-items-center rounded-full bg-secondary text-accent">
                    <s.icon className="size-5" />
                  </span>
                  <span className="font-editorial text-4xl text-primary/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-8 text-lg font-semibold">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
