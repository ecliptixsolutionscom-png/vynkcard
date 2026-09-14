import { motion } from "motion/react";
import { ExternalLink, Eye } from "lucide-react";
import { Reveal, SectionHeading } from "./Reveal";

const work = [
  { name: "Mehta Interiors", type: "Luxury theme", metric: "412 leads / 90 days" },
  { name: "Dr. Rhea Kapoor", type: "Medical theme", metric: "1.2k appointments booked" },
  { name: "Saffron Kitchen", type: "Restaurant theme", metric: "Menu scanned 8.4k times" },
  { name: "Vertex Legal", type: "Lawyer theme", metric: "68% consultation rate" },
  { name: "Nova Studio", type: "Agency theme", metric: "3.1× enquiry growth" },
  { name: "Arjun Dev", type: "Developer theme", metric: "Hired in 11 days" },
];

export function Portfolio() {
  return (
    <section id="portfolio" className="scroll-mt-24 px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Portfolio"
          title={<>Cards we have designed and published</>}
          subtitle="A small selection from the 1,240+ smart identities delivered by our studio."
        />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {work.map((w, i) => (
            <Reveal key={w.name} delay={(i % 3) * 0.07}>
              <motion.div
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="group relative overflow-hidden rounded-3xl border border-border bg-card/40"
              >
                <div className="halo relative flex h-48 items-center justify-center overflow-hidden">
                  <div className="w-28 rounded-2xl border border-border bg-background/80 p-3 shadow-[var(--shadow-soft)] transition-transform duration-700 group-hover:scale-105">
                    <div className="h-3 w-10 rounded-full bg-[image:var(--gradient-brand)]" />
                    <div className="mt-3 h-2 w-16 rounded-full bg-muted" />
                    <div className="mt-1.5 h-2 w-12 rounded-full bg-muted" />
                    <div className="mt-3 grid grid-cols-3 gap-1">
                      {Array.from({ length: 6 }).map((_, k) => (
                        <div key={k} className="h-4 rounded bg-secondary" />
                      ))}
                    </div>
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-background/70 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs">
                      <Eye className="size-3.5" /> Live preview
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs text-primary-foreground">
                      <ExternalLink className="size-3.5" /> Visit card
                    </span>
                  </div>
                </div>
                <div className="border-t border-border p-5">
                  <h3 className="font-semibold">{w.name}</h3>
                  <p className="text-xs text-muted-foreground">{w.type}</p>
                  <p className="mt-3 text-xs text-primary">{w.metric}</p>
                </div>
              </motion.div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}