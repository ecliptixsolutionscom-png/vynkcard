import { Container } from "./primitives";

const brands = [
  "Mehta Interiors",
  "Dr. Rhea Kapoor",
  "Saffron Kitchen",
  "Vertex Legal",
  "Nova Studio",
  "Arjun Dev",
  "Ecliptix Solutions",
  "Lumen Realty",
];

export function TrustedBy() {
  return (
    <section className="border-y border-border py-8">
      <Container>
        <p className="text-center text-[11px] tracking-[0.28em] text-muted-foreground uppercase">
          Trusted by 1,240+ businesses worldwide
        </p>
        <div className="relative mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
          <div className="animate-marquee flex w-max gap-10">
            {[...brands, ...brands].map((b, i) => (
              <span
                key={`${b}-${i}`}
                className="font-display text-lg font-medium whitespace-nowrap text-muted-foreground/60 transition-colors hover:text-primary"
              >
                {b}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}