import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, Reveal } from "./primitives";

type ReadyMadeCard = {
  category: string;
  name: string;
  type: string;
  image: string;
  href: string;
  accent: string;
  className: string;
  drift: {
    x: number[];
    y: number[];
    rotate: number[];
    duration: number;
    delay: number;
  };
};

const cards: ReadyMadeCard[] = [
  {
    category: "Healthcare",
    name: "Lifeline Engisurg",
    type: "Healthcare equipment",
    image: "/projects/lifeline-engisurg.png",
    href: "https://lifelineengisurg.vynkcard.com/",
    accent: "bg-[#006b52]",
    className: "lg:left-[4%] lg:top-[16%] lg:w-[28%] lg:-rotate-6",
    drift: { x: [0, 8, -3, 0], y: [0, -9, 5, 0], rotate: [0, 1, -0.5, 0], duration: 6.4, delay: 0 },
  },
  {
    category: "Technology",
    name: "Ecliptix Solutions",
    type: "Technology services",
    image: "/projects/ecliptix-solutions.png",
    href: "https://ecliptixsolutions.vynkcard.com/",
    accent: "bg-[#2a64c8]",
    className: "lg:left-[36%] lg:top-[2%] lg:w-[28%] lg:rotate-2",
    drift: {
      x: [0, 2, -2, 0],
      y: [0, -8, 4, 0],
      rotate: [0, 0.35, -0.2, 0],
      duration: 6,
      delay: 0.2,
    },
  },
  {
    category: "Medical",
    name: "Dr. Alpesh Kavad",
    type: "Medical professional",
    image: "/projects/dr-alpesh-kavad.png",
    href: "https://drapleshkavad.vynkcard.com/",
    accent: "bg-[#078fb5]",
    className: "lg:right-[4%] lg:top-[12%] lg:w-[22%] lg:rotate-6",
    drift: {
      x: [0, -8, 4, 0],
      y: [0, 5, -5, 0],
      rotate: [0, -0.8, 0.4, 0],
      duration: 7.1,
      delay: 0.4,
    },
  },
  {
    category: "Wellness",
    name: "Spine X Chiropractic",
    type: "Wellness and care",
    image: "/projects/spinex.png",
    href: "https://spinex.vynkcard.com/",
    accent: "bg-[#53a987]",
    className: "lg:left-[15%] lg:bottom-[4%] lg:w-[24%] lg:rotate-4",
    drift: {
      x: [0, -7, 3, 0],
      y: [0, 8, -4, 0],
      rotate: [0, -1, 0.5, 0],
      duration: 6.8,
      delay: 0.6,
    },
  },
  {
    category: "Global Business",
    name: "Enreach Global",
    type: "Business identity",
    image: "/projects/enreach-global.png",
    href: "https://enreachglobal.vynkcard.com/",
    accent: "bg-[#f65249]",
    className: "lg:right-[16%] lg:bottom-[2%] lg:w-[26%] lg:-rotate-4",
    drift: {
      x: [0, 6, -4, 0],
      y: [0, -6, 7, 0],
      rotate: [0, 0.8, -0.5, 0],
      duration: 7.6,
      delay: 0.8,
    },
  },
];

function CardPreview({ card }: { card: ReadyMadeCard }) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={`relative shrink-0 lg:absolute ${card.className} w-[82vw] max-w-[360px] sm:w-[46vw] lg:max-w-none`}
    >
      <motion.a
        href={card.href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`View ${card.name} VynkCard example`}
        className="block"
      >
        <motion.span
          animate={
            reduceMotion
              ? undefined
              : {
                  x: card.drift.x,
                  y: card.drift.y,
                  rotate: card.drift.rotate,
                  scale: [1, 1.01, 0.998, 1],
                }
          }
          transition={{
            duration: card.drift.duration,
            delay: card.drift.delay,
            repeat: Infinity,
            repeatType: "mirror",
            ease: "easeInOut",
          }}
          whileHover={
            reduceMotion
              ? undefined
              : {
                  y: -12,
                  scale: 1.035,
                  rotate: 0,
                  transition: { duration: 0.28, ease: "easeOut" },
                }
          }
          className="group block overflow-hidden rounded-[28px] border border-border bg-card/80 shadow-[0_24px_70px_-42px_var(--foreground)] transition-colors duration-300 hover:z-20 hover:border-primary/35 hover:shadow-[0_34px_90px_-44px_var(--foreground)]"
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-secondary/45 p-4">
            <span
              className={`absolute left-4 top-4 z-10 rounded-full px-3 py-1 text-[10px] font-semibold tracking-[0.2em] text-white uppercase ${card.accent}`}
            >
              {card.category}
            </span>
            <img
              src={card.image}
              alt={`VynkCard digital business card for ${card.type}`}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
          <div className="border-t border-border bg-card/90 p-4">
            <h3 className="text-base font-semibold">{card.name}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{card.type}</p>
          </div>
        </motion.span>
      </motion.a>
    </div>
  );
}

export function ReadyMadeCards() {
  const featured = cards[1];
  const reduceMotion = useReducedMotion();

  return (
    <section className="overflow-hidden py-16 md:py-24">
      <Container>
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold tracking-[0.24em] text-accent uppercase">
            Built for business
          </p>
          <h2 className="mt-5 font-editorial text-[3rem] leading-[0.95] font-medium text-balance md:text-[5.5rem]">
            Made for every kind of business.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
            Explore professionally designed digital identities built for the way modern businesses
            connect, showcase and grow.
          </p>
        </Reveal>

        <div className="relative mt-12 lg:min-h-[620px]">
          <motion.span
            aria-hidden="true"
            animate={reduceMotion ? undefined : { x: [0, 14, -10, 0], y: [0, -10, 8, 0] }}
            transition={{ duration: 14, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
            className="pointer-events-none absolute left-1/2 top-1/2 hidden size-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-[120px] lg:block"
          />

          <div className="hidden lg:block">
            <div className="absolute left-1/2 top-1/2 z-10 w-[36%] -translate-x-1/2 -translate-y-1/2">
              <motion.a
                href={featured.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View featured ${featured.name} VynkCard example`}
                animate={
                  reduceMotion ? undefined : { y: [0, -9, 4, 0], scale: [1, 1.012, 1, 1.006] }
                }
                transition={{
                  duration: 6.2,
                  repeat: Infinity,
                  repeatType: "mirror",
                  ease: "easeInOut",
                }}
                whileHover={
                  reduceMotion
                    ? undefined
                    : {
                        y: -14,
                        scale: 1.03,
                        filter: "brightness(1.03)",
                        transition: { duration: 0.3, ease: "easeOut" },
                      }
                }
                className="group block overflow-hidden rounded-[36px] border border-primary/25 bg-card shadow-[0_36px_110px_-52px_var(--foreground)] transition-colors duration-300 hover:border-primary/35 hover:shadow-[0_44px_120px_-48px_var(--foreground)]"
              >
                <div className="relative aspect-[16/10] bg-secondary/45 p-6">
                  <span className="absolute left-6 top-6 z-10 rounded-full bg-primary px-4 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-primary-foreground uppercase">
                    Featured
                  </span>
                  <img
                    src={featured.image}
                    alt={`Featured VynkCard digital business card for ${featured.type}`}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.025]"
                  />
                </div>
                <div className="border-t border-border p-6">
                  <h3 className="text-2xl font-semibold">{featured.name}</h3>
                  <p className="mt-1 text-muted-foreground">{featured.type}</p>
                </div>
              </motion.a>
            </div>
          </div>

          <div className="flex snap-x gap-5 overflow-x-auto pb-6 [scrollbar-width:none] lg:block lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden">
            {cards
              .filter((card) => card !== featured)
              .map((card) => (
                <CardPreview key={card.name} card={card} />
              ))}
          </div>
        </div>

        <Reveal className="mt-6 flex justify-center lg:mt-2">
          <Button asChild size="lg" variant="outline" className="rounded-full px-7">
            <Link to="/create">
              Create your own VynkCard
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
