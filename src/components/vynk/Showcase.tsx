import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Smartphone, Monitor, QrCode, ArrowRight } from "lucide-react";
import { Container, Reveal, SectionHeading } from "./primitives";
import { AnimatedQR, DesktopMock, PhoneMock } from "./DeviceMock";

const views = [
  { id: "phone", label: "Phone preview", icon: Smartphone },
  { id: "desktop", label: "Desktop preview", icon: Monitor },
  { id: "qr", label: "QR preview", icon: QrCode },
] as const;

type Template = {
  name: string;
  type: string;
  thumbnail: string;
  cardUrl: string;
};

const templates: Template[] = [
  {
    name: "Lifeline Engisurg Pvt. Ltd.",
    type: "Healthcare equipment",
    thumbnail: "/projects/lifeline-engisurg.png",
    cardUrl: "https://lifelineengisurg.vynkcard.com/",
  },
  {
    name: "Ecliptix Solutions",
    type: "Technology services",
    thumbnail: "/projects/ecliptix-solutions.png",
    cardUrl: "https://ecliptixsolutions.vynkcard.com/",
  },
  {
    name: "Dr. Alpesh Kavad",
    type: "Medical professional",
    thumbnail: "/projects/dr-alpesh-kavad.png",
    cardUrl: "https://drapleshkavad.vynkcard.com/",
  },
  {
    name: "Kishor Kavad",
    type: "Professional profile",
    thumbnail: "/projects/kishor-kavad.png",
    cardUrl: "https://kishorkavad.vynkcard.com/",
  },
  {
    name: "Sanjay Hadiya",
    type: "Professional services",
    thumbnail: "/projects/sanjay-hadiya.png",
    cardUrl: "https://sanjayhadiya.vynkcard.com/",
  },
  {
    name: "Spine X Chiropractic",
    type: "Wellness and care",
    thumbnail: "/projects/spinex.png",
    cardUrl: "https://spinex.vynkcard.com/",
  },
  {
    name: "Parth Ram",
    type: "Personal brand",
    thumbnail: "/projects/parth-ram.png",
    cardUrl: "https://parthram.vynkcard.com/",
  },
  {
    name: "Enreach Global Inc.",
    type: "Global business",
    thumbnail: "/projects/enreach-global.png",
    cardUrl: "https://enreachglobal.vynkcard.com/",
  },
  {
    name: "Gajera Biraj",
    type: "Professional identity",
    thumbnail: "/projects/gajera-biraj.png",
    cardUrl: "https://gajerabiraj.vynkcard.com/",
  },
];

const highlights = [
  "Call, WhatsApp, Email and Save Contact actions remain live",
  "Portfolio, products, gallery and downloads in one structured scroll",
  "Appointment booking, enquiries and Google Maps built in",
  "Fast, mobile-first cards with QR sharing and analytics",
];

export function Showcase() {
  const [view, setView] = useState<(typeof views)[number]["id"]>("phone");

  return (
    <section id="showcase" className="scroll-mt-28 py-14 md:py-20">
      <Container>
        <SectionHeading
          eyebrow="VYNKCARD SHOWCASE"
          title={<>Digital identities, built for real businesses.</>}
          subtitle="Explore a selection of VynkCards designed and published for professionals, businesses and brands across industries."
        />

        <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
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
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  {h}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <div className="gradient-ring relative grid min-h-[520px] grid-cols-1 place-items-center rounded-[32px] border border-border bg-card/25 p-3 sm:p-8">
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
                        Print-ready QR pack in SVG, PNG and PDF with scan tracking.
                      </p>
                    </div>
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </div>
          </Reveal>
        </div>

        <div className="mt-16">
          <Reveal>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-[0.24em] text-accent uppercase">
                  05 - Real cards
                </p>
                <h3 className="mt-4 font-editorial text-4xl leading-[0.96] font-medium md:text-6xl">
                  Digital identities, built for real businesses.
                </h3>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
                  Explore how businesses across industries turn their professional identity into a
                  connected digital experience.
                </p>
              </div>
            </div>
          </Reveal>
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-3 xl:gap-7">
            {templates.map((w, i) => (
              <Reveal key={w.name} delay={(i % 3) * 0.07}>
                <motion.div
                  whileHover={{ y: -6 }}
                  transition={{ type: "spring", stiffness: 250, damping: 20 }}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-border bg-card/55 shadow-[var(--shadow-glass)] transition-colors duration-300 hover:border-primary/35"
                >
                  <a
                    href={w.cardUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`View ${w.name} VynkCard`}
                    className="halo relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-secondary/45 p-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    <img
                      src={w.thumbnail}
                      alt={`${w.name} VynkCard digital business card`}
                      width={1920}
                      height={918}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.015]"
                    />
                  </a>
                  <div className="flex flex-1 flex-col border-t border-border p-6">
                    <h4 className="text-xl font-semibold">{w.name}</h4>
                    <p className="mt-1 text-base text-muted-foreground">{w.type}</p>
                    <a
                      href={w.cardUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-6 inline-flex w-fit items-center gap-1.5 text-base font-medium text-primary transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                    >
                      View Card
                      <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </a>
                  </div>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
