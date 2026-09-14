import { motion } from "motion/react";
import { ClipboardList, Wand2, Share2 } from "lucide-react";
import { Container, Reveal, SectionHeading } from "./primitives";

const steps = [
  {
    icon: ClipboardList,
    kicker: "Choose",
    title: "Share your business & pick a plan",
    body: "A guided form captures everything we need — business information, logo, photos and the package that matches your goals.",
    detail: ["Fill Business Information", "Upload Logo & Photos", "Choose Your Plan"],
  },
  {
    icon: Wand2,
    kicker: "Customize",
    title: "Our team designs your card",
    body: "A senior designer crafts your identity, then you review the draft and request changes until it feels perfect.",
    detail: ["Our Team Designs Your Card", "Review & Approve"],
  },
  {
    icon: Share2,
    kicker: "Share",
    title: "Receive your QR code & live card",
    body: "Print-ready QR, short link and analytics — live in as little as 48 hours, with edits handled by us forever.",
    detail: ["Receive QR Code & Live Card"],
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-28 py-14 md:py-20">
      <Container>
        <SectionHeading
          eyebrow="Process"
          title={<>Three steps. Zero design work on your side.</>}
          subtitle="From submission to a live smart card in as little as 48 hours."
        />

        <div className="relative mt-12">
          <motion.span
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            style={{ transformOrigin: "left" }}
            className="gold-line absolute top-[38px] right-10 left-10 hidden h-px lg:block"
          />
          <div className="grid gap-8 lg:grid-cols-3 lg:gap-10">
            {steps.map((s, i) => (
              <Reveal key={s.kicker} delay={i * 0.14}>
                <div className="relative text-center lg:text-left">
                  <span className="gradient-ring relative mx-auto grid size-[76px] place-items-center rounded-3xl bg-background text-primary lg:mx-0">
                    <s.icon className="size-7" />
                    <span className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full bg-[image:var(--gradient-brand)] font-display text-xs font-bold text-primary-foreground">
                      {i + 1}
                    </span>
                  </span>
                  <p className="mt-7 text-[11px] tracking-[0.24em] text-primary uppercase">
                    {s.kicker}
                  </p>
                  <h3 className="mt-3 font-display text-xl font-semibold">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                  <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
                    {s.detail.map((d) => (
                      <li
                        key={d}
                        className="rounded-xl border border-border bg-card/30 px-4 py-2.5 text-left"
                      >
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}