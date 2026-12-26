import { Link } from "@tanstack/react-router";
import { ArrowRight, PlayCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, Magnetic, Reveal } from "./primitives";
import { AnimatedQR } from "./DeviceMock";

export function FinalCTA() {
  return (
    <section className="pb-16 md:pb-24">
      <Container>
        <Reveal>
          <div className="gradient-ring relative overflow-hidden rounded-[40px] border border-border bg-card/45 px-8 py-14 text-center shadow-[var(--shadow-elevated)] md:px-14 md:py-20">
            <span className="halo pointer-events-none absolute inset-0" />
            <span className="pointer-events-none absolute -top-32 left-1/2 size-[480px] -translate-x-1/2 rounded-full bg-primary/20 blur-[140px]" />
            <div className="relative mx-auto max-w-4xl">
              <p className="text-xs font-semibold tracking-[0.24em] text-accent uppercase">
                Ready when you are
              </p>
              <h2 className="mt-5 font-editorial text-[3.25rem] leading-[0.92] font-medium text-balance md:text-[6rem]">
                Your next introduction should be digital.
              </h2>
              <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
                Build a professional digital identity that is always ready to connect, showcase and
                convert.
              </p>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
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
              </div>
              <div className="mx-auto mt-12 w-36">
                <AnimatedQR />
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
