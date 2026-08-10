import {
  QrCode,
  Layout,
  MessagesSquare,
  CalendarCheck,
  ShoppingBag,
  BarChart3,
  Palette,
  ShieldCheck,
  Globe2,
} from "lucide-react";
import { Reveal, SectionHeading } from "./Reveal";

const features = [
  {
    icon: Palette,
    title: "Designed by our studio",
    body: "A senior designer builds every card by hand around your brand — you never touch an editor.",
  },
  {
    icon: Layout,
    title: "Mini website included",
    body: "Services, products, portfolio, gallery and downloads on one beautifully fast page.",
  },
  {
    icon: QrCode,
    title: "Smart QR technology",
    body: "Print-ready QR for signage, packaging and business cards — with scan analytics.",
  },
  {
    icon: MessagesSquare,
    title: "Lead generation tools",
    body: "Enquiry forms, WhatsApp chat and instant notifications so nothing slips away.",
  },
  {
    icon: CalendarCheck,
    title: "Appointment booking",
    body: "Let clients book slots directly from your card with confirmations by email.",
  },
  {
    icon: ShoppingBag,
    title: "Products & payments",
    body: "Showcase catalogues with buy links, price lists and integrated checkout.",
  },
  {
    icon: BarChart3,
    title: "Analytics dashboard",
    body: "Track views, taps, saves, referral sources and countries in real time.",
  },
  {
    icon: Globe2,
    title: "Custom domain & SEO",
    body: "Your own domain, schema markup and Open Graph previews out of the box.",
  },
  {
    icon: ShieldCheck,
    title: "Managed forever",
    body: "Need an update? Message our team — edits are handled for you, not by you.",
  },
];

export function Features() {
  return (
    <section id="features" className="scroll-mt-24 px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Capabilities"
          title={<>Everything a modern business identity should do</>}
          subtitle="One link and one QR replace your paper card, brochure, catalogue and enquiry form."
        />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 0.07}>
              <div className="group h-full rounded-3xl border border-border bg-card/50 p-6 transition-all duration-500 hover:-translate-y-1 hover:border-primary/40 hover:shadow-[var(--shadow-elevated)]">
                <span className="grid size-11 place-items-center rounded-2xl border border-border bg-secondary/50 text-primary transition-colors group-hover:bg-primary/10">
                  <f.icon className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}