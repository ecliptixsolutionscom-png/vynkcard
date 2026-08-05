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
import { Reveal, SectionHeading } from "./Reveal";

const industries = [
  { icon: Stethoscope, label: "Clinics & Doctors" },
  { icon: UtensilsCrossed, label: "Restaurants & Cafés" },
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
    <section className="px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Industries"
          title={<>Tailored for the way your industry sells</>}
          subtitle="Every theme, section and call-to-action is arranged around how your customers decide."
        />
        <div className="mt-14 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {industries.map((it, i) => (
            <Reveal key={it.label} delay={(i % 4) * 0.05}>
              <div className="flex items-center gap-3 rounded-2xl border border-border bg-card/40 px-4 py-4 transition-all hover:-translate-y-0.5 hover:border-primary/40">
                <it.icon className="size-4.5 text-primary" />
                <span className="text-sm">{it.label}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}