import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Smartphone, Monitor, QrCode, ExternalLink, Eye } from "lucide-react";
import { Container, Reveal, SectionHeading } from "./primitives";
import { AnimatedQR, DesktopMock, PhoneMock } from "./DeviceMock";

const views = [
  { id: "phone", label: "Phone preview", icon: Smartphone },
  { id: "desktop", label: "Desktop preview", icon: Monitor },
  { id: "qr", label: "QR preview", icon: QrCode },
] as const;

<<<<<<< HEAD
type Template = {
  name: string;
  type?: string;
  metric?: string;
  thumbnail?: string;
  cardUrl?: string;
};

const templates: Template[] = [
  {
    name: "Lifeline Engisurg Pvt. Ltd.",
    thumbnail: "/projects/lifeline-engisurg.png",
    cardUrl: "https://pravinbhatu.vynkcard.com/",
  },
  {
    name: "Ecliptix Solutions",
    thumbnail: "/projects/ecliptix-solutions.png",
    cardUrl: "https://ecliptixsolutions.vynkcard.com/",
  },
=======
const templates = [
  { name: "Mehta Interiors", type: "Luxury theme", metric: "412 leads / 90 days" },
  { name: "Dr. Rhea Kapoor", type: "Medical theme", metric: "1.2k appointments booked" },
>>>>>>> 252d0355b51a2154cd9c2ac311198128b1491239
  { name: "Saffron Kitchen", type: "Restaurant theme", metric: "Menu scanned 8.4k times" },
  { name: "Vertex Legal", type: "Lawyer theme", metric: "68% consultation rate" },
  { name: "Nova Studio", type: "Agency theme", metric: "3.1× enquiry growth" },
  { name: "Arjun Dev", type: "Developer theme", metric: "Hired in 11 days" },
];

const highlights = [
  "Call, WhatsApp, Email or Save Contact — every action is live",
  "Portfolio, products, gallery and downloads in one scroll",
  "Appointment booking and Google Maps built in",
  "Loads in under a second on any phone",
];

export function Showcase() {
  const [view, setView] = useState<(typeof views)[number]["id"]>("phone");

  return (
    <section id="showcase" className="scroll-mt-28 py-14 md:py-20">
      <Container>
        <SectionHeading
          eyebrow="Live demo"
          title={<>Try a real Vynk Card right here</>}
          subtitle="This is exactly what your clients receive after scanning your QR code."
        />

        <div className="mt-8 grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
          <Reveal>
            <div className="flex flex-wrap gap-2">
              {views.map((v) => (
                <button
                  key={v.id}
                  onClick={() => setView(v.id)}
                  aria-pressed={view === v.id}
                  className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm transition-all ${
                    view === v.id
                      ? "border-primary/50 bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/30 hover:text-foreground"
                  }`}
                >
                  <v.icon className="size-4" /> {v.label}
                </button>
              ))}
            </div>
            <ul className="mt-6 space-y-3.5">
              {highlights.map((h) => (
                <li key={h} className="flex gap-3 text-sm text-muted-foreground">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                  {h}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="gradient-ring relative grid min-h-[520px] place-items-center rounded-[32px] border border-border bg-card/25 p-8">
              <span className="halo pointer-events-none absolute inset-0 rounded-[32px]" />
              <AnimatePresence mode="wait">
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 20, filter: "blur(8px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -16, filter: "blur(8px)" }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full"
                >
                  {view === "phone" ? <PhoneMock float={false} /> : null}
                  {view === "desktop" ? <DesktopMock /> : null}
                  {view === "qr" ? (
                    <div className="mx-auto max-w-[260px] text-center">
                      <AnimatedQR />
                      <p className="mt-5 text-sm text-muted-foreground">
                        Print-ready QR pack in SVG, PNG and PDF — every scan tracked.
                      </p>
                    </div>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>

        <div className="mt-12">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl font-semibold md:text-3xl">
                  Cards we have designed and published
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  A small selection from the 1,240+ smart identities delivered by our studio.
                </p>
              </div>
            </div>
          </Reveal>
          <div className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 [scrollbar-width:none] lg:grid lg:grid-cols-3 lg:overflow-visible">
            {templates.map((w, i) => (
<<<<<<< HEAD
              <Reveal
                key={w.name}
                delay={(i % 3) * 0.07}
                className="min-w-[280px] snap-start lg:min-w-0"
              >
=======
              <Reveal key={w.name} delay={(i % 3) * 0.07} className="min-w-[280px] snap-start lg:min-w-0">
>>>>>>> 252d0355b51a2154cd9c2ac311198128b1491239
                <motion.div
                  whileHover={{ y: -8, rotateX: 3, rotateY: -3 }}
                  transition={{ type: "spring", stiffness: 250, damping: 20 }}
                  className="group relative h-full overflow-hidden rounded-3xl border border-border bg-card/30"
                >
                  <div className="halo relative flex h-52 items-center justify-center overflow-hidden">
<<<<<<< HEAD
                    {w.thumbnail ? (
                      <img
                        src={w.thumbnail}
                        alt={`${w.name} live digital business card preview`}
                        width={1920}
                        height={918}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-28 rounded-2xl border border-border bg-background/90 p-3 shadow-[var(--shadow-soft)] transition-transform duration-700 group-hover:scale-105">
                        <div className="h-3 w-10 rounded-full bg-[image:var(--gradient-brand)]" />
                        <div className="mt-3 h-2 w-16 rounded-full bg-muted" />
                        <div className="mt-1.5 h-2 w-12 rounded-full bg-muted/60" />
                        <div className="mt-3 grid grid-cols-3 gap-1">
                          {Array.from({ length: 6 }).map((_, k) => (
                            <div key={k} className="h-4 rounded bg-secondary" />
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-background/70 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100">
                      {w.cardUrl ? (
                        <a
                          href={w.cardUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Live preview of ${w.name}`}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs transition-colors hover:border-primary/40 hover:text-foreground"
                        >
                          <Eye className="size-3.5" /> Live preview
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-1.5 text-xs">
                          <Eye className="size-3.5" /> Live preview
                        </span>
                      )}
                      {w.cardUrl ? (
                        <a
                          href={w.cardUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Visit ${w.name} card`}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs text-primary-foreground transition-opacity hover:opacity-90"
                        >
                          <ExternalLink className="size-3.5" /> Visit card
                        </a>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-3 py-1.5 text-xs text-primary-foreground">
                          <ExternalLink className="size-3.5" /> Visit card
                        </span>
                      )}
=======
                    <div className="w-28 rounded-2xl border border-border bg-background/90 p-3 shadow-[var(--shadow-soft)] transition-transform duration-700 group-hover:scale-105">
                      <div className="h-3 w-10 rounded-full bg-[image:var(--gradient-brand)]" />
                      <div className="mt-3 h-2 w-16 rounded-full bg-muted" />
                      <div className="mt-1.5 h-2 w-12 rounded-full bg-muted/60" />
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
>>>>>>> 252d0355b51a2154cd9c2ac311198128b1491239
                    </div>
                  </div>
                  <div className="border-t border-border p-5">
                    <h4 className="font-semibold">{w.name}</h4>
<<<<<<< HEAD
                    {w.type ? <p className="text-xs text-muted-foreground">{w.type}</p> : null}
                    {w.metric ? <p className="mt-3 text-xs text-primary">{w.metric}</p> : null}
=======
                    <p className="text-xs text-muted-foreground">{w.type}</p>
                    <p className="mt-3 text-xs text-primary">{w.metric}</p>
>>>>>>> 252d0355b51a2154cd9c2ac311198128b1491239
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
<<<<<<< HEAD
}
=======
}
>>>>>>> 252d0355b51a2154cd9c2ac311198128b1491239
