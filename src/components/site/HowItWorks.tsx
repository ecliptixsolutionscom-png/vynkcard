import { motion } from "motion/react";
import { Reveal, SectionHeading } from "./Reveal";

const steps = [
  { title: "Fill Business Information", body: "A guided form captures everything we need." },
  { title: "Upload Logo & Photos", body: "Drag and drop your brand assets and gallery." },
  { title: "Choose Your Plan", body: "Pick the package that matches your goals." },
  { title: "Our Team Designs Your Card", body: "A senior designer crafts your identity." },
  { title: "Review & Approve", body: "Request changes until it feels perfect." },
  { title: "Receive QR Code & Live Card", body: "Print-ready QR, short link and analytics." },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="relative scroll-mt-24 px-4 py-24">
      <div className="mx-auto max-w-4xl">
        <SectionHeading
          eyebrow="Process"
          title={<>Six steps. Zero design work on your side.</>}
          subtitle="From submission to a live smart card in as little as 48 hours."
        />
        <div className="relative mt-16 pl-10 sm:pl-16">
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.4, ease: "easeInOut" }}
            style={{ transformOrigin: "top" }}
            className="absolute top-2 bottom-2 left-3 w-px bg-[image:var(--gradient-brand)] sm:left-6"
          />
          <div className="space-y-8">
            {steps.map((s, i) => (
              <Reveal key={s.title} delay={i * 0.06}>
                <div className="relative">
                  <span className="absolute top-5 -left-[30px] grid size-6 place-items-center rounded-full border border-primary/50 bg-background font-display text-[11px] font-semibold text-primary sm:-left-[52px] sm:size-8 sm:text-xs">
                    {i + 1}
                  </span>
                  <div className="rounded-2xl border border-border bg-card/50 p-5 transition-colors hover:border-primary/40">
                    <h3 className="font-semibold">{s.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{s.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}