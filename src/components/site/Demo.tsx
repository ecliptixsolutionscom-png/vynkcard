import { Reveal, SectionHeading } from "./Reveal";
import { PhoneCard } from "./PhoneCard";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";

const highlights = [
  "Tap Call, WhatsApp, Email or Save Contact — every action is live",
  "Portfolio, products, gallery and downloads in one scroll",
  "Appointment booking and Google Maps built in",
  "Loads in under a second on any phone",
];

export function Demo() {
  return (
    <section id="demo" className="scroll-mt-24 px-4 py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-2">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Live demo"
            title={<>Try a real Vynk Card right here</>}
            subtitle="This is exactly what your clients receive after scanning your QR code."
          />
          <Reveal delay={0.1}>
            <ul className="mt-8 space-y-3">
              {highlights.map((h) => (
                <li key={h} className="flex gap-3 text-sm text-muted-foreground">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                  {h}
                </li>
              ))}
            </ul>
            <Button asChild size="lg" className="mt-8 rounded-xl">
              <Link to="/onboarding">Create My Vynk Card</Link>
            </Button>
          </Reveal>
        </div>
        <Reveal delay={0.15}>
          <PhoneCard compact />
        </Reveal>
      </div>
    </section>
  );
}