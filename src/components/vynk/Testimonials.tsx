import { Star, Quote } from "lucide-react";
import { Container, Reveal, SectionHeading } from "./primitives";

const testimonials = [
  {
    name: "Aarav Mehta",
    role: "Founder • Mehta Interiors",
    initials: "AM",
    rating: 5,
    quote:
      "I submitted my details on a Monday and had a finished card by Wednesday. 412 leads in the first 90 days — I never touched an editor once.",
  },
  {
    name: "Dr. Rhea Kapoor",
    role: "Consultant • Kapoor Clinic",
    initials: "RK",
    rating: 5,
    quote:
      "Patients book straight from the QR code at reception. Over 1,200 appointments booked without a single phone call.",
  },
  {
    name: "Imran Sheikh",
    role: "Owner • Saffron Kitchen",
    initials: "IS",
    rating: 5,
    quote:
      "Our menu has been scanned 8,400 times. When prices change I message the team and it's updated the same day.",
  },
  {
    name: "Nisha Verma",
    role: "Partner • Vertex Legal",
    initials: "NV",
    rating: 5,
    quote:
      "It looks like something a top firm would commission. The consultation rate from the card sits at 68%.",
  },
];

export function Testimonials() {
  return (
    <section className="py-14 md:py-20">
      <Container>
        <SectionHeading
          eyebrow="Testimonials"
          title={<>Trusted by the businesses we design for</>}
          subtitle="98% of clients approve their card on the first draft."
        />

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {testimonials.map((t, i) => (
            <Reveal key={t.name} delay={(i % 4) * 0.08}>
              <figure className="surface-glass flex h-full flex-col rounded-3xl p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-[var(--shadow-elevated)]">
                <Quote className="size-5 text-primary/60" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                  “{t.quote}”
                </blockquote>
                <div className="mt-5 flex gap-0.5" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: t.rating }).map((_, k) => (
                    <Star key={k} className="size-3.5 fill-primary text-primary" />
                  ))}
                </div>
                <figcaption className="mt-4 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 border-t border-border pt-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[image:var(--gradient-brand)] font-display text-xs font-bold text-primary-foreground">
                    {t.initials}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{t.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

      </Container>
    </section>
  );
}