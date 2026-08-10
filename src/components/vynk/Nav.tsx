import { Link } from "@tanstack/react-router";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";

const links = [
  { label: "Why Vynk", href: "#why" },
  { label: "Features", href: "#features" },
  { label: "How it works", href: "#how-it-works" },
  { label: "Showcase", href: "#showcase" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 20));

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="h-[2px] origin-left bg-[image:var(--gradient-brand)]"
      />
      <div className="px-4 pt-3">
        <motion.nav
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className={`mx-auto flex max-w-[1280px] items-center justify-between rounded-2xl px-4 py-3 transition-all duration-500 ${
            scrolled
              ? "border border-border bg-background/70 backdrop-blur-xl shadow-[var(--shadow-soft)]"
              : "border border-transparent"
          }`}
        >
          <Link to="/" aria-label="Vynk Card home">
            <Logo />
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
<<<<<<< HEAD
                className="relative text-[16.5px] text-muted-foreground transition-colors hover:text-foreground"
=======
                className="relative text-sm text-muted-foreground transition-colors hover:text-foreground"
>>>>>>> 252d0355b51a2154cd9c2ac311198128b1491239
              >
                {l.label}
              </a>
            ))}
          </div>

          <div className="hidden items-center gap-3 lg:flex">
<<<<<<< HEAD
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-[15px] hover:text-white active:text-white focus-visible:text-white"
            >
              <a href="#contact">Book consultation</a>
            </Button>
            <Button size="sm" asChild className="rounded-2xl text-[15px]">
=======
            <Button variant="ghost" size="sm" asChild>
              <a href="#contact">Book consultation</a>
            </Button>
            <Button size="sm" asChild className="rounded-2xl">
>>>>>>> 252d0355b51a2154cd9c2ac311198128b1491239
              <Link to="/onboarding">Create My Card</Link>
            </Button>
          </div>

          <button
            aria-label="Toggle menu"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="grid size-9 place-items-center rounded-lg border border-border lg:hidden"
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </motion.nav>

        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto mt-2 max-w-[1280px] rounded-2xl border border-border bg-background/90 p-4 backdrop-blur-xl lg:hidden"
          >
            <div className="grid gap-1">
              {links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  {l.label}
                </a>
              ))}
              <Button asChild className="mt-2 rounded-2xl">
                <Link to="/onboarding">Create My Vynk Card</Link>
              </Button>
            </div>
          </motion.div>
        ) : null}
      </div>
    </header>
  );
}