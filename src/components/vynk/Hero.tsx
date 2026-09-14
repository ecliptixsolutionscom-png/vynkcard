import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  ArrowRight,
  BadgeCheck,
  QrCode,
  RefreshCw,
  Share2,
  Smartphone,
  Sparkles,
  ShieldCheck,
  PlayCircle,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, Counter, Magnetic, Reveal } from "./primitives";

const features = [
  {
    icon: Share2,
    title: "Instant Contact Sharing",
    desc: "Share your business details instantly using a single link or QR Code.",
  },
  {
    icon: RefreshCw,
    title: "Always Updated",
    desc: "Update your contact details anytime without reprinting business cards.",
  },
  {
    icon: QrCode,
    title: "QR Code Access",
    desc: "Customers can scan your QR Code to instantly view your Digital Business E-Card.",
  },
  {
    icon: Smartphone,
    title: "Mobile Friendly",
    desc: "Your E-Card works seamlessly across all smartphones, tablets, and desktops.",
  },
  {
    icon: BadgeCheck,
    title: "Professional Branding",
    desc: "Showcase your business with a clean, premium, and personalized digital identity.",
  },
  {
    icon: Users,
    title: "Easy Customer Connection",
    desc: "Allow customers to call, WhatsApp, navigate to your location, visit your website, and access your social media directly from one place.",
  },
];

const stats = [
  { value: 500, suffix: "+", label: "Digital E-Cards Created" },
  { value: 100, suffix: "+", label: "Business Categories Supported" },
  { text: "24/7", label: "Accessible Online" },
  { value: 100, suffix: "%", label: "Mobile Responsive" },
];

const particles = Array.from({ length: 18 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  top: `${(i * 53) % 100}%`,
  delay: (i % 6) * 0.9,
  duration: 9 + (i % 5) * 2,
}));

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-14 md:pt-32 md:pb-20">
      <div className="mesh-bg pointer-events-none absolute inset-0" />
      <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(65%_45%_at_50%_0%,black,transparent)]" />
      <div className="pointer-events-none absolute -top-52 left-1/2 size-[680px] -translate-x-1/2 rounded-full bg-accent/25 blur-[160px]" />
      <div className="pointer-events-none absolute inset-0">
        {particles.map((p, i) => (
          <motion.span
            key={i}
            className="absolute size-[3px] rounded-full bg-primary/50"
            style={{ left: p.left, top: p.top }}
            animate={{ y: [0, -40, 0], opacity: [0, 0.8, 0] }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/70 px-3.5 py-1.5 text-xs text-muted-foreground"
          >
            <ShieldCheck className="size-3.5 text-primary" />
            One Smart Card. Endless Connections.
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 26, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-display text-[2.6rem] leading-[1.03] font-semibold tracking-[-0.03em] text-balance sm:text-6xl md:text-[4.25rem]"
          >
            Create a{" "}
            <span className="bg-[image:var(--gradient-brand)] bg-clip-text text-transparent">
              Premium Smart Digital Card
            </span>{" "}
            For Your Business
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18 }}
            className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            No design skills needed. Simply submit your business information and our experts will
            build your premium Vynk Card for you — mini website, lead tools and QR technology
            included.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.26 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <Magnetic>
              <Button size="lg" asChild className="group rounded-2xl px-7">
                <Link to="/onboarding">
                  Create My Card
                  <ArrowRight className="ml-1 size-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
            </Magnetic>
            <Button size="lg" variant="outline" asChild className="rounded-2xl px-7">
              <a href="#showcase">
                <PlayCircle className="mr-1 size-4" /> View Demo
              </a>
            </Button>
          </motion.div>
        </div>

        {/* Feature showcase */}
        <div className="mt-14 md:mt-16">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl md:text-4xl">
              Why Choose a Digital Business E-Card?
            </h2>
          </Reveal>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <Reveal key={f.title} delay={i * 0.06}>
                <div className="group h-full rounded-[20px] border border-border bg-card/70 p-6 shadow-[0_10px_30px_-18px_rgb(10_61_145/0.45)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/35 hover:shadow-[var(--shadow-elevated)]">
                  <span className="mb-4 inline-grid size-11 place-items-center rounded-2xl bg-[image:var(--gradient-brand)] text-primary-foreground shadow-[0_8px_20px_-10px_rgb(10_61_145/0.8)] transition-transform duration-300 group-hover:scale-105">
                    <f.icon className="size-5" />
                  </span>
                  <h3 className="text-base font-semibold">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Statistics */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06}>
              <div className="h-full rounded-[20px] border border-border bg-card/70 p-5 text-center shadow-[0_10px_30px_-20px_rgb(10_61_145/0.5)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-primary/35">
                <p className="font-display text-3xl font-semibold text-primary md:text-4xl">
                  {"text" in s && s.text ? (
                    s.text
                  ) : (
                    <Counter value={s.value!} suffix={s.suffix ?? ""} />
                  )}
                </p>
                <p className="mt-1.5 text-xs leading-snug text-muted-foreground md:text-sm">
                  {s.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* CTA */}
        <Reveal className="mt-10">
          <div className="mx-auto max-w-3xl rounded-[24px] border border-border bg-card/80 px-6 py-10 text-center shadow-[var(--shadow-elevated)] backdrop-blur-xl">
            <span className="inline-grid size-11 place-items-center rounded-2xl bg-[image:var(--gradient-brand)] text-primary-foreground">
              <Sparkles className="size-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">
              Ready to Create Your Digital Business E-Card?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground md:text-base">
              Create your professional digital identity in just a few minutes and make it easier for
              customers to connect with your business.
            </p>
            <Button size="lg" asChild className="mt-6 w-full rounded-2xl px-8 sm:w-auto">
              <Link to="/onboarding">
                Create My E-Card
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
