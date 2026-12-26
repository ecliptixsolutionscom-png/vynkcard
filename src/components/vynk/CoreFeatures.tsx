import {
  QrCode,
  Layout,
  MessagesSquare,
  CalendarCheck,
  ShoppingBag,
  BarChart3,
  Globe2,
  Check,
} from "lucide-react";
import { Container, Reveal, SectionHeading } from "./primitives";
import { AnimatedQR, DesktopMock, PhoneMock } from "./DeviceMock";

const blocks = [
  {
    icon: Layout,
    label: "02 - Business showcase",
    title: "Your business website, without the complexity.",
    body: "Services, products, portfolio, gallery and downloads live inside one fast digital profile arranged around how your customers decide.",
    points: [
      "Product catalogue with buy links and price lists",
      "Downloads centre for brochures, menus and profiles",
      "Loads in under a second on any phone",
    ],
    visual: "desktop",
  },
  {
    icon: QrCode,
    label: "03 - Smart sharing",
    title: "Scan it. Share it. Remember it.",
    body: "One code for signage, packaging and paper cards. Every scan opens the same connected business profile.",
    points: [
      "QR pack in SVG, PNG and PDF",
      "vCard save-to-contacts in one scan",
      "Shareable digital business profile link",
    ],
    visual: "qr",
  },
  {
    icon: MessagesSquare,
    label: "04 - Conversion",
    title: "Turn every interaction into an opportunity.",
    body: "Enquiry forms, WhatsApp chat and instant notifications keep interest moving, with booking and payments when your business needs them.",
    points: [
      "Appointment booking with email confirmations",
      "Payments, invoices and integrated checkout",
      "Real-time views, scans, saves and sources",
    ],
    visual: "stats",
  },
];

const chips = [
  { icon: CalendarCheck, label: "Appointment booking" },
  { icon: ShoppingBag, label: "Products & payments" },
  { icon: BarChart3, label: "Analytics dashboard" },
  { icon: Globe2, label: "Custom domain & SEO" },
];

function Visual({ kind }: { kind: string }) {
  if (kind === "qr")
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-center">
        <PhoneMock float={false} />
        <AnimatedQR className="mx-auto w-36" />
      </div>
    );
  if (kind === "stats")
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {[
          { k: "Views this week", v: "4,812" },
          { k: "Enquiries", v: "137" },
          { k: "Contacts saved", v: "962" },
          { k: "Bookings", v: "48" },
        ].map((s) => (
          <div key={s.k} className="rounded-[24px] border border-border bg-card/40 p-5">
            <p className="text-xs text-muted-foreground">{s.k}</p>
            <p className="mt-1 font-display text-2xl font-semibold text-primary">{s.v}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
              <span className="block h-full w-2/3 rounded-full bg-[image:var(--gradient-brand)]" />
            </div>
          </div>
        ))}
      </div>
    );
  return <DesktopMock />;
}

export function CoreFeatures() {
  return (
    <section id="features" className="scroll-mt-28 py-16 md:py-24">
      <Container>
        <SectionHeading
          eyebrow="Product story"
          title={<>Your name and number are only the beginning.</>}
          subtitle="A professional identity needs context, credibility, services, location, communication and conversion."
        />

        <div className="mt-16 space-y-20 md:space-y-28">
          {blocks.map((b, i) => (
            <div key={b.title} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
              <Reveal delay={0.05} className={i % 2 === 1 ? "lg:order-2" : ""}>
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/60 px-4 py-2 text-[11px] font-semibold tracking-[0.22em] text-accent uppercase">
                  <b.icon className="size-3.5" /> {b.label}
                </span>
                <h3 className="mt-7 font-editorial text-4xl leading-[0.96] font-medium text-balance md:text-6xl">
                  {b.title}
                </h3>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
                  {b.body}
                </p>
                <ul className="mt-7 space-y-3">
                  {b.points.map((p) => (
                    <li key={p} className="flex gap-3 text-sm text-muted-foreground">
                      <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                      {p}
                    </li>
                  ))}
                </ul>
              </Reveal>
              <Reveal delay={0.12} className={i % 2 === 1 ? "lg:order-1" : ""}>
                <div className="gradient-ring relative rounded-[36px] border border-border bg-card/30 p-6">
                  <span className="halo pointer-events-none absolute inset-0 rounded-[36px]" />
                  <div className="relative">
                    <Visual kind={b.visual} />
                  </div>
                </div>
              </Reveal>
            </div>
          ))}
        </div>

        <Reveal delay={0.1} className="mt-14">
          <div className="flex flex-wrap justify-center gap-3">
            {chips.map((c) => (
              <span
                key={c.label}
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card/40 px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                <c.icon className="size-4 text-accent" /> {c.label}
              </span>
            ))}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
