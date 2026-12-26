import { Link, useRouterState } from "@tanstack/react-router";
import { motion, useMotionValueEvent, useScroll } from "motion/react";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { getCurrentUserFn } from "@/lib/auth.functions";

const links = [
  { label: "Product", href: "#why" },
  { label: "Features", href: "#features" },
  { label: "Showcase", href: "#showcase" },
  { label: "Industries", href: "#industries" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "Pricing", href: "#pricing" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { scrollY, scrollYProgress } = useScroll();
  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 20));

  // Check auth state once on mount — determines Login vs Dashboard button
  useEffect(() => {
    void getCurrentUserFn()
      .then((result) => setLoggedIn(result.loggedIn))
      .catch(() => setLoggedIn(false));
  }, []);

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
          className={`mx-auto flex max-w-[1280px] items-center justify-between gap-4 rounded-2xl px-4 py-2.5 transition-all duration-500 ${
            scrolled
              ? "border border-border bg-background/70 backdrop-blur-xl shadow-[var(--shadow-soft)]"
              : "border border-transparent"
          }`}
        >
          <Link to="/" aria-label="VynkCard home" className="shrink-0">
            <Logo />
          </Link>

          <div className="hidden items-center gap-6 xl:gap-8 lg:flex">
            {links.map((l) => (
              <a
                key={l.href}
                href={pathname === "/" ? l.href : `/${l.href}`}
                className="relative text-[17px] text-muted-foreground transition-colors hover:text-foreground"
              >
                {l.label}
              </a>
            ))}
            <Link
              to="/blog"
              className={`relative text-[17px] transition-colors hover:text-foreground ${
                pathname.startsWith("/blog") ? "text-foreground" : "text-muted-foreground"
              }`}
            >
              Blog
            </Link>
          </div>

          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            {/* Show Login or Dashboard based on auth state.
                null = still loading — show nothing to avoid flash. */}
            {loggedIn === false && (
              <Button size="sm" variant="outline" asChild className="rounded-full px-5 text-[16px]">
                <Link to="/login">Log in</Link>
              </Button>
            )}
            {loggedIn === true && (
              <Button size="sm" variant="outline" asChild className="rounded-full px-5 text-[16px]">
                <Link to="/dashboard">Dashboard</Link>
              </Button>
            )}
            <Button size="sm" asChild className="rounded-full px-5 text-[16px]">
              <Link to="/create">Create Your Card</Link>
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
                  href={pathname === "/" ? l.href : `/${l.href}`}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  {l.label}
                </a>
              ))}
              <Link
                to="/blog"
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2.5 text-base hover:bg-secondary hover:text-foreground ${
                  pathname.startsWith("/blog") ? "text-foreground" : "text-muted-foreground"
                }`}
              >
                Blog
              </Link>
              {/* Mobile: Login or Dashboard */}
              {loggedIn === false && (
                <Link
                  to="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  Log in
                </Link>
              )}
              {loggedIn === true && (
                <Link
                  to="/dashboard"
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-base text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  Dashboard
                </Link>
              )}
              <Button asChild className="mt-2 rounded-full">
                <Link to="/create">Create Your Card</Link>
              </Button>
            </div>
          </motion.div>
        ) : null}
      </div>
    </header>
  );
}
