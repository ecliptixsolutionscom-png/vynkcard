import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  ArrowRight,
  BarChart3,
  BriefcaseBusiness,
  Globe2,
  MessageCircle,
  PlayCircle,
  QrCode,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, Counter, Magnetic, Reveal } from "./primitives";
import { HeroWorkflow } from "./HeroWorkflow";

const capabilities = [
  { icon: BriefcaseBusiness, title: "Identity", desc: "Profile, story and brand." },
  { icon: MessageCircle, title: "Connect", desc: "Call, WhatsApp, email and maps." },
  { icon: Globe2, title: "Showcase", desc: "Services, products and portfolio." },
  { icon: Sparkles, title: "Convert", desc: "Enquiries, bookings and payments." },
  { icon: QrCode, title: "Share", desc: "QR, smart link and vCard." },
  { icon: BarChart3, title: "Understand", desc: "Views, scans and engagement." },
];

const stats = [
  { value: 500, suffix: "+", label: "Digital identities created" },
  { value: 100, suffix: "+", label: "Business categories supported" },
  { text: "24/7", label: "Always live online" },
  { value: 100, suffix: "%", label: "Mobile responsive" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-32 pb-16 md:pt-40 md:pb-24">
      <div className="mesh-bg pointer-events-none absolute inset-0 opacity-70" />
      <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_55%_at_50%_0%,black,transparent)]" />
      <div className="noise pointer-events-none absolute inset-0 opacity-40" />

      <Container className="relative">
        <div className="grid items-center gap-10 lg:grid-cols-[0.52fr_0.48fr] lg:gap-6">
          <div className="max-w-5xl text-center lg:text-left">
            <motion.span
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/65 px-4 py-2 text-sm font-semibold tracking-[0.22em] text-accent uppercase"
            >
              <Sparkles className="size-3.5" />
              The digital identity platform
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 26, filter: "blur(12px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="mt-7 font-editorial text-[3.5rem] leading-[0.9] font-medium text-balance sm:text-[5.5rem] md:text-[6rem] xl:text-[6.5rem]"
            >
              Your entire business.
              <br />
              One intelligent card.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.18 }}
              className="mx-auto mt-7 max-w-3xl text-lg leading-relaxed text-muted-foreground md:text-2xl lg:mx-0"
            >
              Transform your professional identity into a digital experience that connects,
              showcases and converts.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.26 }}
              className="mt-9 flex flex-wrap items-center justify-center gap-3 lg:justify-start"
            >
              <Magnetic>
                <Button size="lg" asChild className="group rounded-full px-7">
                  <Link to="/create">
                    Create Your VynkCard
                    <ArrowRight className="ml-1 size-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </Magnetic>
              <Button size="lg" variant="outline" asChild className="rounded-full px-7">
                <a href="#showcase">
                  <PlayCircle className="mr-1 size-4" /> View Live Demo
                </a>
              </Button>
            </motion.div>
          </div>

          <Reveal delay={0.16} className="w-full lg:justify-self-end">
            <HeroWorkflow />
          </Reveal>
        </div>

        <div className="mt-14 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {capabilities.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.04}>
              <div className="group h-full rounded-[28px] border border-border bg-card/40 p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/35">
                <span className="mb-5 inline-grid size-14 place-items-center rounded-full border border-border bg-secondary/80 text-accent transition-all duration-300 group-hover:scale-105 group-hover:bg-secondary">
                  <f.icon className="size-8 stroke-[1.8]" aria-hidden="true" />
                </span>
                <h3 className="text-base font-semibold">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.05}>
              <div className="rounded-full border border-border bg-card/35 px-5 py-4 text-center">
                <p className="font-display text-3xl font-semibold text-primary md:text-4xl">
                  {"text" in s && s.text ? (
                    s.text
                  ) : (
                    <Counter value={s.value!} suffix={s.suffix ?? ""} />
                  )}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
