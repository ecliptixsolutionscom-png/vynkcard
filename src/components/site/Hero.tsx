import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ArrowRight, PlayCircle, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PhoneCard } from "./PhoneCard";

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pt-36 pb-24 md:pt-44">
      <div className="halo pointer-events-none absolute inset-0" />
      <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(70%_50%_at_50%_0%,black,transparent)]" />
      <motion.div
        animate={{ opacity: [0.35, 0.7, 0.35], scale: [1, 1.15, 1] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute -top-40 left-1/2 size-[620px] -translate-x-1/2 rounded-full bg-[image:var(--gradient-brand)] opacity-40 blur-[140px]"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/40 px-3.5 py-1.5 text-xs text-muted-foreground"
          >
            <ShieldCheck className="size-3.5 text-primary" />
            Done-for-you service — not a DIY card builder
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl md:text-6xl"
          >
            Create a <span className="text-gradient">Premium Smart Digital Card</span> For Your
            Business
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.16 }}
            className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg"
          >
            No design skills needed. Simply submit your business information and our experts will
            build your premium Vynk Card for you — mini website, lead tools and QR technology
            included.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.24 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <Button size="lg" asChild className="group rounded-xl px-6">
              <Link to="/onboarding">
                Create My Card
                <ArrowRight className="ml-1 size-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="rounded-xl px-6">
              <a href="#demo">
                <PlayCircle className="mr-1 size-4" /> View Demo
              </a>
            </Button>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 font-display text-sm tracking-tight text-muted-foreground"
          >
            One QR. One Smart Business Identity.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <PhoneCard />
        </motion.div>
      </div>
    </section>
  );
}