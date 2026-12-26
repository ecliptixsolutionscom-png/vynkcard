import {
  Stethoscope,
  UtensilsCrossed,
  Scale,
  Building2,
  Code2,
  Camera,
  GraduationCap,
  Dumbbell,
  Home,
  Sparkles,
  Car,
  Plane,
} from "lucide-react";
import { Container, Reveal, SectionHeading } from "./primitives";

const industries = [
  { icon: Stethoscope, label: "Clinics & Doctors" },
  { icon: UtensilsCrossed, label: "Restaurants & Cafes" },
  { icon: Scale, label: "Lawyers & CAs" },
  { icon: Building2, label: "Corporates" },
  { icon: Code2, label: "Developers & IT" },
  { icon: Camera, label: "Photographers" },
  { icon: GraduationCap, label: "Educators" },
  { icon: Dumbbell, label: "Fitness & Wellness" },
  { icon: Home, label: "Real Estate" },
  { icon: Sparkles, label: "Salons & Spas" },
  { icon: Car, label: "Automotive" },
  { icon: Plane, label: "Travel & Events" },
];

export function Industries() {
  return (
    <section id="industries" className="scroll-mt-28 py-14 md:py-20">
      <Container>
        <SectionHeading
          eyebrow="Industries"
          title={<>One platform. Thousands of identities.</>}
          subtitle="Every theme, section and call-to-action is arranged around how your customers decide."
        />
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {industries.map((it, i) => (
            <Reveal key={it.label} delay={(i % 4) * 0.05}>
              <div className="group flex h-full items-center gap-3 rounded-2xl border border-border bg-card/25 px-5 py-5 transition-all duration-500 hover:-translate-y-1 hover:border-primary/35 hover:bg-card/50">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary transition-transform duration-500 group-hover:scale-110">
                  <it.icon className="size-4.5" />
                </span>
                <span className="min-w-0 text-sm">{it.label}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
