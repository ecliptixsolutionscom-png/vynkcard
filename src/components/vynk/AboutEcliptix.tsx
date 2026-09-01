import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Code2,
  Compass,
  ExternalLink,
  Layers,
  Megaphone,
  Monitor,
  Palette,
  PenTool,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { Container, Eyebrow, Magnetic, Reveal, SectionHeading, SpotlightCard } from "./primitives";

const services = [
  {
    icon: Monitor,
    title: "Website Development",
    body: "Modern, responsive and conversion-focused websites designed for performance and growth.",
  },
  {
    icon: Code2,
    title: "Custom Software Development",
    body: "Tailored software platforms designed around business workflows and operational requirements.",
  },
  {
    icon: ShoppingCart,
    title: "eCommerce Solutions",
    body: "eCommerce setup, optimization, marketplace support, product listings, catalog management and growth.",
  },
  {
    icon: Users,
    title: "CRM Development & Integration",
    body: "Customer management systems, sales pipelines, lead management and workflow automation.",
  },
  {
    icon: Brain,
    title: "AI & Business Automation",
    body: "AI-powered workflows and automation designed to reduce repetitive work and improve efficiency.",
  },
  {
    icon: Megaphone,
    title: "Digital Marketing",
    body: "SEO, social media marketing, content strategy and performance-driven advertising.",
  },
  {
    icon: Palette,
    title: "UI/UX Design",
    body: "Premium, intuitive interfaces for websites, applications and business platforms.",
  },
  {
    icon: PenTool,
    title: "Branding & Graphic Design",
    body: "Brand identities, marketing creatives, social media designs and visual communication.",
  },
  {
    icon: ShieldCheck,
    title: "Cybersecurity & Technology",
    body: "Security-focused digital infrastructure and technology solutions for modern businesses.",
  },
  {
    icon: Compass,
    title: "Consulting & Strategy",
    body: "Technology, digital growth and business strategy designed around measurable goals.",
  },
];

const whyItems = [
  {
    kicker: "One Partner, Multiple Solutions",
    body: "Strategy, design, development, marketing and automation under one roof.",
  },
  {
    kicker: "Business-First Approach",
    body: "Solutions are built around business goals, customers and measurable outcomes.",
  },
  {
    kicker: "Scalable Technology",
    body: "Systems are designed to grow with the business rather than become a limitation.",
  },
  {
    kicker: "Modern & Performance-Focused",
    body: "Fast, responsive, SEO-ready and user-focused digital experiences.",
  },
  {
    kicker: "Transparent Communication",
    body: "Clear communication, structured execution and ongoing support.",
  },
  {
    kicker: "Long-Term Partnership",
    body: "We aim to remain a technology and growth partner beyond the initial launch.",
  },
];

const steps = [
  {
    n: "01",
    kicker: "Understand",
    body: "Understand the business, goals, audience and requirements.",
  },
  {
    n: "02",
    kicker: "Strategy",
    body: "Define the right technology, structure, features and growth direction.",
  },
  {
    n: "03",
    kicker: "Build",
    body: "Design and develop the solution with modern technologies and best practices.",
  },
  {
    n: "04",
    kicker: "Launch",
    body: "Test performance, responsiveness, integrations, SEO and functionality before launch.",
  },
  {
    n: "05",
    kicker: "Grow",
    body: "Continue improving, automating, optimizing and scaling the digital ecosystem.",
  },
];

const vynkCardFeatures = [
  "Contact information",
  "WhatsApp",
  "Phone",
  "Email",
  "Website",
  "Social profiles",
  "Services",
  "Products",
  "Location",
  "Business information",
  "Digital contact saving",
  "QR-based sharing",
];

const technologyCats = [
  { kicker: "Build", icon: Layers, items: "Websites • Software • Mobile Apps • CRM • eCommerce" },
  {
    kicker: "Automate",
    icon: Brain,
    items: "AI • Business Automation • API Integrations • Workflows",
  },
  {
    kicker: "Grow",
    icon: TrendingUp,
    items: "SEO • Digital Marketing • Performance Ads • Social Media",
  },
  { kicker: "Design", icon: Palette, items: "UI/UX • Branding • Graphic Design • Content" },
  {
    kicker: "Secure",
    icon: ShieldCheck,
    items: "Cybersecurity • Cloud Solutions • Maintenance & Support",
  },
];

export function AboutEcliptixPage() {
  return (
    <>
      <header className="px-6 pt-6 lg:px-10">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back to VynkCard
          </Link>
          <Logo compact />
        </div>
      </header>

      <Hero />

      <section className="scroll-mt-28 py-14 md:py-20">
        <Container>
          <SectionHeading
            eyebrow="Who We Are"
            title={
              <>
                Your Digital{" "}
                <span className="bg-[image:var(--gradient-brand)] bg-clip-text text-transparent">
                  Growth Partner
                </span>
              </>
            }
          />
          <div className="mx-auto mt-8 max-w-3xl space-y-5 text-center text-base leading-relaxed text-muted-foreground md:text-lg">
            <p>
              Ecliptix Solutions combines technology, design, automation and digital growth under
              one roof.
            </p>
            <p>
              We work with startups, SMEs and growing businesses to turn ideas into practical
              digital products and scalable business systems.
            </p>
            <p>
              From a high-converting website or eCommerce store to custom software, CRM systems,
              AI-powered automation and digital marketing, our focus is simple:
            </p>
          </div>
          <div className="mt-9 flex flex-col items-center gap-2.5">
            {["Build better.", "Automate smarter.", "Grow faster."].map((t, i) => (
              <Reveal key={t} delay={i * 0.09}>
                <p className="bg-[image:var(--gradient-brand)] bg-clip-text font-display text-2xl font-semibold tracking-tight text-transparent md:text-3xl">
                  {t}
                </p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="scroll-mt-28 py-14 md:py-20">
        <Container>
          <SectionHeading
            eyebrow="What We Do"
            title={<>Complete Digital &amp; Technology Solutions</>}
            subtitle="From concept to launch to scale — the systems your business runs on, built in one place."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s, i) => (
              <Reveal key={s.title} delay={(i % 3) * 0.07}>
                <SpotlightCard className="h-full p-7">
                  <span className="gradient-ring grid size-12 place-items-center rounded-2xl bg-secondary text-primary transition-transform duration-500 group-hover:scale-110">
                    <s.icon className="size-5.5" />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold">{s.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </SpotlightCard>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="scroll-mt-28 py-14 md:py-20">
        <Container>
          <SectionHeading
            eyebrow="Why Ecliptix"
            title={<>Why Businesses Choose Ecliptix Solutions</>}
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {whyItems.map((it, i) => (
              <Reveal key={it.kicker} delay={(i % 3) * 0.07}>
                <div className="h-full rounded-3xl border border-border bg-card/40 p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/35 hover:shadow-[var(--shadow-elevated)]">
                  <span className="inline-grid size-10 place-items-center rounded-full bg-[image:var(--gradient-brand)] font-display text-sm font-bold text-primary-foreground">
                    {i + 1}
                  </span>
                  <h3 className="mt-5 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                    {it.kicker}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{it.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="scroll-mt-28 py-14 md:py-20">
        <Container>
          <SectionHeading
            eyebrow="How We Work"
            title={<>From Idea to Growth</>}
            subtitle="A clear five-step process that keeps every project on track from first conversation to long-term growth."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {steps.map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <div className="relative h-full rounded-3xl border border-border bg-card/40 p-6 transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/35 hover:shadow-[var(--shadow-elevated)]">
                  <span className="bg-[image:var(--gradient-brand)] bg-clip-text font-display text-3xl font-semibold text-transparent">
                    {s.n}
                  </span>
                  <h3 className="mt-5 font-display text-lg font-semibold">{s.kicker}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="scroll-mt-28 py-14 md:py-20">
        <Container>
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
            <Reveal>
              <Eyebrow>Ecliptix + VynkCard</Eyebrow>
              <h2 className="mt-4 font-display text-[2rem] leading-[1.08] font-semibold text-balance sm:text-5xl md:text-[3.5rem]">
                VynkCard is Powered by{" "}
                <span className="bg-[image:var(--gradient-brand)] bg-clip-text text-transparent">
                  Ecliptix Solutions
                </span>
              </h2>
              <p className="mt-5 text-base leading-relaxed text-muted-foreground md:text-lg">
                VynkCard is a digital business identity platform created by Ecliptix Solutions to
                help professionals and businesses replace traditional paper business cards with a
                smarter digital experience.
              </p>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                Instead of handing someone a paper card, share one smart digital identity that can
                be accessed anytime from any device.
              </p>
              <Magnetic className="mt-8">
                <Button size="lg" asChild className="group rounded-2xl px-7">
                  <a href="https://vynkcard.com/" target="_blank" rel="noopener noreferrer">
                    Visit VynkCard
                    <ExternalLink className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </Button>
              </Magnetic>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="rounded-[28px] border border-border bg-card/50 p-7 shadow-[var(--shadow-soft)] md:p-9">
                <p className="text-[11px] font-semibold tracking-[0.2em] text-primary uppercase">
                  A VynkCard brings together
                </p>
                <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                  {vynkCardFeatures.map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                      <CheckCircle2 className="size-4 shrink-0 text-primary" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="scroll-mt-28 py-14 md:py-20">
        <Container>
          <SectionHeading
            eyebrow="What Ecliptix Does"
            title={<>Technology That Moves Businesses Forward</>}
            subtitle="Five disciplines working together as one digital ecosystem."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {technologyCats.map((c, i) => (
              <Reveal key={c.kicker} delay={i * 0.07}>
                <div className="flex h-full flex-col rounded-3xl border border-border bg-[linear-gradient(160deg,var(--primary),oklch(0.32_0.19_262))] p-6 text-primary-foreground transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[var(--shadow-elevated)]">
                  <span className="grid size-11 place-items-center rounded-2xl bg-primary-foreground/10">
                    <c.icon className="size-5" />
                  </span>
                  <p className="mt-6 text-[13px] font-semibold tracking-[0.2em] uppercase">
                    {c.kicker}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-primary-foreground/80">
                    {c.items}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <FinalCta />
    </>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden pt-16 pb-14 md:pt-24 md:pb-20">
      <div className="mesh-bg pointer-events-none absolute inset-0" />
      <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(65%_45%_at_50%_0%,black,transparent)]" />
      <Container className="relative">
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex justify-center"
          >
            <Eyebrow>About Ecliptix Solutions</Eyebrow>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 26, filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 font-display text-[2.6rem] leading-[1.03] font-semibold tracking-[-0.03em] text-balance sm:text-6xl md:text-[4.25rem]"
          >
            Building{" "}
            <span className="bg-[image:var(--gradient-brand)] bg-clip-text text-transparent">
              Digital Systems
            </span>{" "}
            That Help Businesses Grow.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.18 }}
            className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            Ecliptix Solutions is a digital technology and growth partner helping businesses build
            stronger digital foundations through websites, software, automation, eCommerce, CRM, AI
            and performance-driven digital marketing.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.26 }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3"
          >
            <Magnetic>
              <Button size="lg" asChild className="group rounded-2xl px-7">
                <a href="https://ecliptixsolutions.com/" target="_blank" rel="noopener noreferrer">
                  Explore Ecliptix Solutions
                  <ExternalLink className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </Button>
            </Magnetic>
            <Button size="lg" variant="outline" asChild className="rounded-2xl px-7">
              <Link to="/" hash="contact">
                Contact Ecliptix
                <ArrowRight className="ml-1 size-4" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </Container>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="pb-14 md:pb-20">
      <Container>
        <Reveal>
          <div className="gradient-ring relative overflow-hidden rounded-[32px] border border-border bg-[linear-gradient(150deg,var(--primary),oklch(0.477_0.208_262.2))] px-8 py-12 text-primary-foreground md:px-14 md:py-16">
            <span className="halo pointer-events-none absolute inset-0" />
            <span className="pointer-events-none absolute -top-32 left-1/3 size-[420px] rounded-full bg-accent/25 blur-[140px]" />
            <div className="relative mx-auto max-w-3xl text-center">
              <h2 className="font-display text-3xl leading-[1.08] font-semibold text-balance md:text-[3.25rem]">
                Ready to Build Something Better?
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-primary-foreground/75 md:text-lg">
                Whether you need a new website, custom software, eCommerce growth, automation, CRM
                or a complete digital strategy, Ecliptix Solutions can help turn your requirements
                into a scalable digital solution.
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                <Magnetic>
                  <Button
                    size="lg"
                    asChild
                    className="group rounded-2xl bg-background px-7 text-primary hover:bg-background/90"
                  >
                    <a
                      href="https://ecliptixsolutions.com/"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Visit Ecliptix Solutions
                      <ExternalLink className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </a>
                  </Button>
                </Magnetic>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="rounded-2xl border-primary-foreground/35 bg-transparent px-7 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                >
                  <Link to="/" hash="contact">
                    Contact Ecliptix
                    <ArrowRight className="ml-1 size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
