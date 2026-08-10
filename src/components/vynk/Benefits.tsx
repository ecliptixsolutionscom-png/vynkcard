import { Zap, ShieldCheck, Users, Leaf, RefreshCw, Search } from "lucide-react";
import { Container, Reveal, SectionHeading, SpotlightCard } from "./primitives";

const benefits = [
  {
    icon: Zap,
    title: "Instant sharing",
    body: "QR code + short link + vCard — share your identity in a scan, on any device, with no app to install.",
  },
  {
    icon: RefreshCw,
    title: "Always up to date",
    body: "Change a number, price or photo and every printed QR in the world updates instantly.",
  },
  {
    icon: Users,
    title: "Team-ready",
    body: "Roll out consistent cards for 5 to 25+ team members with white-label branding and controls.",
  },
  {
    icon: Search,
    title: "Custom domain & SEO",
    body: "Your own domain, schema markup and Open Graph previews out of the box.",
  },
  {
    icon: ShieldCheck,
    title: "Secure by default",
    body: "All submissions encrypted in transit and stored securely. Your assets are never shared.",
  },
  {
    icon: Leaf,
    title: "No more reprints",
    body: "Stop reprinting paper cards for every role change — one smart identity covers everything.",
  },
];

export function Benefits() {
  return (
    <section className="py-14 md:py-20">
      <Container>
        <SectionHeading
          eyebrow="Benefits"
          title={<>What changes after you switch</>}
          subtitle="Businesses that move to Vynk Card see 3.8× more enquiries and a card that never goes out of date."
        />
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {benefits.map((b, i) => (
            <Reveal key={b.title} delay={(i % 3) * 0.08}>
              <SpotlightCard className="h-full p-7">
                <span className="grid size-12 place-items-center rounded-2xl border border-border bg-secondary text-primary">
                  <b.icon className="size-5" />
                </span>
                <h3 className="mt-6 font-display text-lg font-semibold">{b.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{b.body}</p>
              </SpotlightCard>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}