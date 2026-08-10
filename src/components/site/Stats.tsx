import { Reveal } from "./Reveal";

const stats = [
  { value: "1,240+", label: "Cards designed & delivered" },
  { value: "48 hrs", label: "Average delivery time" },
  { value: "3.8×", label: "More enquiries after switching" },
  { value: "98%", label: "Client approval on first draft" },
];

export function Stats() {
  return (
    <section className="px-4 py-14">
      <div className="surface-glass mx-auto grid max-w-6xl gap-8 rounded-3xl px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 0.08} className="text-center">
            <p className="text-gradient font-display text-3xl font-semibold md:text-4xl">
              {s.value}
            </p>
            <p className="mt-2 text-xs text-muted-foreground md:text-sm">{s.label}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}