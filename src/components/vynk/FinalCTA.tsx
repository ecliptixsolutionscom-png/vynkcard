import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, Magnetic, Reveal } from "./primitives";
import { AnimatedQR } from "./DeviceMock";

export function FinalCTA() {
  return (
    <section className="pb-14 md:pb-20">
      <Container>
        <Reveal>
          <div className="gradient-ring relative overflow-hidden rounded-[32px] border border-border bg-[linear-gradient(150deg,var(--primary),oklch(0.477_0.208_262.2))] text-primary-foreground px-8 py-12 md:px-14 md:py-16">
            <span className="halo pointer-events-none absolute inset-0" />
            <span className="pointer-events-none absolute -top-32 left-1/3 size-[420px] rounded-full bg-accent/25 blur-[140px]" />
            <div className="relative grid items-center gap-10 lg:grid-cols-[1.4fr_0.6fr]">
              <div>
                <h2 className="font-display text-3xl leading-[1.08] font-semibold text-balance md:text-[3.25rem]">
                  One QR. One Smart Business Identity.
                </h2>
                <p className="mt-5 max-w-xl text-primary-foreground/75 md:text-lg">
                  Submit your business information today and our studio will design, build and
                  publish your premium Vynk Card — live in as little as 48 hours.
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Magnetic>
                    <Button
                      size="lg"
                      asChild
                      className="group rounded-2xl bg-background px-7 text-primary hover:bg-background/90"
                    >
                      <Link to="/onboarding">
                        Create My Vynk Card
                        <ArrowRight className="ml-1 size-4 transition-transform group-hover:translate-x-1" />
                      </Link>
                    </Button>
                  </Magnetic>
                  <Button
                    size="lg"
                    variant="outline"
                    asChild
                    className="rounded-2xl border-primary-foreground/35 bg-transparent px-7 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                  >
                    <a href="#contact">Book free consultation</a>
                  </Button>
                </div>
              </div>
              <div className="mx-auto w-40 lg:mx-0 lg:ml-auto">
                <AnimatedQR />
                <p className="mt-4 text-center text-[11px] tracking-[0.2em] text-primary-foreground/70 uppercase">
                  Scan the future
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}