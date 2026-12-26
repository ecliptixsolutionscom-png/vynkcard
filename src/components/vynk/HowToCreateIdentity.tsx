import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ChevronDown, Play } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Container, Reveal } from "./primitives";

const steps = [
  {
    label: "D1",
    title: "Create your card",
    body: "Start with your business or personal information.",
  },
  {
    label: "D2",
    title: "Customize your identity",
    body: "Add your logo, colors, services, social links and contact details.",
  },
  {
    label: "D3",
    title: "Preview your card",
    body: "See exactly how your VynkCard looks before publishing.",
  },
  {
    label: "D4",
    title: "Share everywhere",
    body: "Share your digital identity through QR code, link, WhatsApp and more.",
  },
  {
    label: "D5",
    title: "Connect with people",
    body: "Turn every interaction into a meaningful business connection.",
    items: ["Calls", "WhatsApp", "Email", "Enquiries", "Bookings", "Lead generation"],
  },
];

function LaptopPreview() {
  return (
    <a
      href="https://www.youtube.com/@Vynkcard"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Watch VynkCard on YouTube"
      className="group block"
    >
      <div className="mx-auto w-full max-w-[560px]">
        <div className="rounded-t-[24px] border border-border bg-[#171717] p-3 shadow-[var(--shadow-elevated)]">
          <div className="relative aspect-video overflow-hidden rounded-[16px] bg-[linear-gradient(135deg,var(--foreground),#413939)]">
            <div className="grid-lines absolute inset-0 opacity-20" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_24%_18%,oklch(0.665_0.195_28/.32),transparent_32%),radial-gradient(circle_at_80%_70%,oklch(0.823_0.091_226/.28),transparent_34%)]" />
            <div className="absolute right-5 top-5 grid size-16 grid-cols-3 gap-1 rounded-2xl bg-white/90 p-2 shadow-[var(--shadow-soft)]">
              {Array.from({ length: 9 }).map((_, i) => (
                <span
                  key={i}
                  className={`rounded-[3px] ${[0, 2, 4, 6, 8].includes(i) ? "bg-foreground" : "bg-primary"}`}
                />
              ))}
            </div>
            <div className="relative flex h-full flex-col justify-between p-6 text-white">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.24em] uppercase text-white/70">
                  VYNKCARD
                </p>
                <h3 className="mt-3 max-w-[15rem] font-editorial text-3xl leading-[0.95] font-medium">
                  Build your digital identity in minutes.
                </h3>
              </div>
              <div className="grid max-w-[16rem] grid-cols-2 gap-2 text-[10px]">
                {["QR sharing", "Lead capture", "Services", "Analytics"].map((item) => (
                  <span key={item} className="rounded-full bg-white/12 px-3 py-2 backdrop-blur">
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary text-primary-foreground shadow-[var(--shadow-soft)] transition-transform duration-300 group-hover:scale-105">
              <Play className="ml-1 size-7 fill-current" />
            </span>
          </div>
        </div>
        <div className="mx-auto h-4 w-[88%] rounded-b-[28px] bg-[linear-gradient(180deg,#d0cece,#8f8b86)] shadow-[0_18px_36px_-24px_var(--foreground)]" />
        <div className="mx-auto h-2 w-[55%] rounded-b-full bg-[#6f6b66]/45" />
      </div>
      <p className="mt-5 text-center text-sm font-medium text-primary transition-colors group-hover:text-foreground">
        Watch VynkCard on YouTube <ArrowRight className="inline size-3.5" />
      </p>
    </a>
  );
}

export function HowToCreateIdentity() {
  const [activeStep, setActiveStep] = useState(0);
  const reduceMotion = useReducedMotion();

  return (
    <section className="py-16 md:py-24">
      <Container>
        <Reveal className="mx-auto mb-10 max-w-xl lg:hidden">
          <h2 className="font-display text-4xl font-semibold tracking-[-0.02em] text-balance">
            How to create your digital identity
          </h2>
        </Reveal>

        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <Reveal className="order-2 lg:order-1">
            <LaptopPreview />
          </Reveal>

          <Reveal delay={0.08} className="order-3 lg:order-2">
            <div className="mx-auto max-w-xl lg:mx-0">
              <h2 className="hidden font-display text-4xl font-semibold tracking-[-0.02em] text-balance md:text-5xl lg:block">
                How to create your digital identity
              </h2>

              <div className="relative mt-2 lg:mt-9">
                <span className="absolute left-[18px] top-2 h-[calc(100%-1rem)] w-px bg-border" />
                <span
                  style={{ height: `${((activeStep + 1) / steps.length) * 100}%` }}
                  className="absolute left-[18px] top-2 w-px origin-top bg-primary transition-[height] duration-300"
                />

                <div className="space-y-3">
                  {steps.map((step, index) => (
                    <div key={step.title} className="relative">
                      <button
                        type="button"
                        aria-expanded={activeStep === index}
                        aria-controls={`identity-step-${index}`}
                        onClick={() => setActiveStep(index)}
                        className="grid w-full grid-cols-[38px_1fr] gap-5 rounded-2xl py-2 pr-2 text-left transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        <span
                          className={`relative z-10 grid size-9 place-items-center rounded-full border text-[11px] font-semibold transition-colors ${
                            activeStep === index
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-muted-foreground"
                          }`}
                        >
                          {step.label}
                        </span>
                        <span className="flex min-w-0 items-start justify-between gap-4">
                          <span className="min-w-0">
                            <span
                              className={`block text-lg md:text-xl ${
                                activeStep === index
                                  ? "font-semibold text-foreground"
                                  : "font-medium text-muted-foreground"
                              }`}
                            >
                              {step.title}
                            </span>

                            <AnimatePresence initial={false}>
                              {activeStep === index ? (
                                <motion.span
                                  id={`identity-step-${index}`}
                                  initial={reduceMotion ? false : { height: 0, opacity: 0, y: -4 }}
                                  animate={{ height: "auto", opacity: 1, y: 0 }}
                                  exit={reduceMotion ? undefined : { height: 0, opacity: 0, y: -4 }}
                                  transition={{ duration: 0.24, ease: "easeOut" }}
                                  className="block overflow-hidden"
                                >
                                  <span className="mt-2 block text-base leading-relaxed text-muted-foreground">
                                    {step.body}
                                  </span>

                                  {"items" in step ? (
                                    <span className="mt-4 flex flex-wrap gap-2 pb-2">
                                      {step.items.map((item) => (
                                        <span
                                          key={item}
                                          className="rounded-full border border-border bg-secondary/70 px-3.5 py-2 text-sm font-medium text-foreground"
                                        >
                                          {item}
                                        </span>
                                      ))}
                                    </span>
                                  ) : null}
                                </motion.span>
                              ) : null}
                            </AnimatePresence>
                          </span>
                          <ChevronDown
                            className={`mt-1 size-5 shrink-0 text-muted-foreground transition-transform duration-300 ${
                              activeStep === index ? "rotate-180 text-primary" : ""
                            }`}
                          />
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <Button asChild size="lg" className="mt-9 rounded-full px-8 text-base">
                <Link to="/create">
                  Create Your VynkCard
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
