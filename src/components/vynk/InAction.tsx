import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Container, SectionHeading } from "./primitives";

import corporate from "@/assets/action-corporate.jpg";
import realestate from "@/assets/action-realestate.jpg";
import healthcare from "@/assets/action-healthcare.jpg";
import hospitality from "@/assets/action-hospitality.jpg";
import creative from "@/assets/action-creative.jpg";
import events from "@/assets/action-events.jpg";
import retail from "@/assets/action-retail.jpg";
import startup from "@/assets/action-startup.jpg";

type Slide = {
  image: string;
  badge: string;
  title: string;
  desc: string;
};

const slides: Slide[] = [
  {
    image: corporate,
    badge: "Corporate Professionals",
    title: "Corporate Networking",
    desc: "Share your professional identity instantly.",
  },
  {
    image: realestate,
    badge: "Real Estate",
    title: "Real Estate",
    desc: "Convert every property visit into a lead.",
  },
  {
    image: healthcare,
    badge: "Doctors & Clinics",
    title: "Healthcare",
    desc: "Patients access appointments, maps and contact instantly.",
  },
  {
    image: hospitality,
    badge: "Restaurants & Cafes",
    title: "Hospitality",
    desc: "One scan for menu, reviews and reservations.",
  },
  {
    image: creative,
    badge: "Freelancers",
    title: "Creative Portfolio",
    desc: "One smart profile for all your work.",
  },
  {
    image: events,
    badge: "Events & Exhibitions",
    title: "Events",
    desc: "Exchange contacts in seconds.",
  },
  {
    image: retail,
    badge: "Retail Business",
    title: "Retail",
    desc: "Boost customer engagement with one scan.",
  },
  {
    image: startup,
    badge: "Startup Founder",
    title: "Startups",
    desc: "Make the perfect first impression.",
  },
];

const spring = { type: "spring" as const, stiffness: 210, damping: 28, mass: 0.9 };

function useStage() {
  const [stage, setStage] = useState({ width: 300, step: 330 });
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 640) setStage({ width: Math.min(w - 56, 340), step: Math.min(w - 56, 340) + 18 });
      else if (w < 1024) setStage({ width: 320, step: 348 });
      else setStage({ width: 380, step: 420 });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return stage;
}

export function InAction() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const { width, step } = useStage();
  const dragged = useRef(false);

  const go = useCallback((dir: number) => setIndex((i) => (i + dir + slides.length) % slides.length), []);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => go(1), 4500);
    return () => window.clearInterval(id);
  }, [paused, go]);

  return (
    <section id="in-action" className="relative scroll-mt-28 overflow-hidden py-16 md:py-24">
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-background" />
      <span
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 size-[720px] -translate-x-1/2 rounded-full bg-primary/10 blur-[170px]"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-52 -right-32 size-[520px] rounded-full bg-accent/20 blur-[150px]"
      />
      <span
        aria-hidden
        className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(60%_50%_at_50%_50%,black,transparent)]"
      />

      <Container className="relative">
        <SectionHeading
          eyebrow="In action"
          title={<>See VYNK in Action</>}
          subtitle="One Smart Card. Endless Possibilities Across Every Industry."
        />

        <div
          className="relative mt-12 select-none"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <motion.div
            className="relative mx-auto h-[calc(var(--card-w)*1.25)] w-full cursor-grab active:cursor-grabbing"
            style={{ ["--card-w" as string]: `${width}px` }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.12}
            onDragStart={() => {
              dragged.current = true;
            }}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60 || info.velocity.x < -400) go(1);
              else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
              window.setTimeout(() => (dragged.current = false), 60);
            }}
          >
            {slides.map((s, i) => {
              let offset = i - index;
              if (offset > slides.length / 2) offset -= slides.length;
              if (offset < -slides.length / 2) offset += slides.length;
              const abs = Math.abs(offset);
              const visible = abs <= 2;
              const active = offset === 0;

              return (
                <motion.article
                  key={s.title}
                  className="group absolute top-1/2 left-1/2 will-change-transform"
                  style={{ width, marginLeft: -width / 2, zIndex: 10 - abs }}
                  animate={{
                    x: offset * step,
                    y: "-50%",
                    scale: active ? 1 : 0.84,
                    opacity: visible ? (active ? 1 : 0.55) : 0,
                    filter: active ? "blur(0px)" : "blur(1.5px)",
                  }}
                  transition={spring}
                  aria-hidden={!visible}
                >
                  <div
                    onClick={() => {
                      if (!active && !dragged.current) setIndex(i);
                    }}
                    className={`relative aspect-[4/5] overflow-hidden rounded-[30px] border transition-shadow duration-500 ${
                      active
                        ? "border-primary/30 shadow-[var(--shadow-elevated)]"
                        : "border-border shadow-[0_18px_50px_-30px_rgb(10_61_145/0.6)]"
                    }`}
                  >
                    <img
                      src={s.image}
                      alt={`${s.title} — VYNK digital business card in use`}
                      loading="lazy"
                      width={832}
                      height={1040}
                      draggable={false}
                      className="absolute inset-0 size-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                    />
                    <span
                      aria-hidden
                      className="absolute inset-0 bg-gradient-to-t from-[oklch(0.26_0.09_258/0.92)] via-[oklch(0.26_0.09_258/0.35)] to-transparent"
                    />

                    <div className="absolute inset-x-0 bottom-0 p-6">
                      <span className="inline-flex items-center rounded-full border border-white/25 bg-white/12 px-3 py-1 text-[10px] font-medium tracking-[0.18em] text-white uppercase backdrop-blur-md">
                        {s.badge}
                      </span>
                      <AnimatePresence initial={false}>
                        <motion.div
                          key={active ? "on" : "off"}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <h3 className="mt-3 font-display text-2xl font-semibold text-white">
                            {s.title}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-white/75">{s.desc}</p>
                          <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-white transition-transform duration-300 group-hover:translate-x-1">
                            Explore <ArrowRight className="size-3.5" />
                          </span>
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>

          {/* Controls */}
          <div className="mt-10 flex items-center justify-center gap-5">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Previous slide"
              className="grid size-11 place-items-center rounded-full border border-border bg-card/80 text-primary backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-primary/40"
            >
              <ChevronLeft className="size-5" />
            </button>

            <div className="flex items-center gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to ${s.title}`}
                  aria-current={i === index}
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    i === index ? "w-7 bg-primary" : "w-1.5 bg-primary/25 hover:bg-primary/50"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Next slide"
              className="grid size-11 place-items-center rounded-full border border-border bg-card/80 text-primary backdrop-blur-md transition-all hover:-translate-y-0.5 hover:border-primary/40"
            >
              <ChevronRight className="size-5" />
            </button>
          </div>
        </div>
      </Container>
    </section>
  );
}
