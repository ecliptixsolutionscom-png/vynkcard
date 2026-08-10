import { Link } from "@tanstack/react-router";
import { Instagram } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Container } from "./primitives";
import { Logo } from "./Logo";

<<<<<<< HEAD
const linkClass =
  "inline-block py-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground";

const groups = [
  {
    title: "Quick links",
    links: [
      { label: "Why Vynk", hash: "why" },
      { label: "Features", hash: "features" },
      { label: "How it works", hash: "how-it-works" },
      { label: "Pricing", hash: "pricing" },
      { label: "FAQ", hash: "faq" },
    ],
  },
  {
    title: "Company",
    links: [{ label: "About Ecliptix", slug: "about-ecliptix" }],
  },
  {
    title: "Resources",
    links: [{ label: "Blog", to: "/blog" }],
  },
  {
    title: "Support",
    links: [{ label: "Contact", hash: "contact" }],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", slug: "privacy-policy" },
      { label: "Terms of Service", slug: "terms-of-service" },
      { label: "Refund Policy", slug: "refund-policy" },
      { label: "GDPR", slug: "gdpr" },
    ],
  },
=======
const groups = [
  { title: "Quick links", links: ["Why Vynk", "Features", "How it works", "Pricing", "FAQ"] },
  { title: "Company", links: ["About Ecliptix", "Careers", "Press", "Partners"] },
  { title: "Resources", links: ["Blog", "Case studies", "Templates", "Guides"] },
  { title: "Support", links: ["Help centre", "Track application", "Contact", "Status"] },
  { title: "Legal", links: ["Privacy Policy", "Terms of Service", "Refund Policy", "GDPR"] },
>>>>>>> 252d0355b51a2154cd9c2ac311198128b1491239
];

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 32 32" className="size-4" aria-hidden="true">
      <path
        fill="#25D366"
        d="M16 3C8.8 3 3 8.8 3 16c0 2.3.6 4.6 1.8 6.6L3.6 29l6.6-1.7A13 13 0 1 0 16 3Z"
      />
      <path
        fill="#fff"
        d="M23.4 19.4c-.4-.2-2.3-1.1-2.6-1.2-.4-.1-.6-.2-.9.2-.3.4-1 1.2-1.2 1.4-.2.3-.5.3-.8.1-.4-.2-1.5-.5-2.8-1.7-1-1-1.7-2.1-2-2.5-.2-.4 0-.6.2-.8l.6-.7c.2-.2.3-.4.4-.7.1-.2.1-.5 0-.7-.1-.2-.9-2.1-1.2-2.9-.3-.7-.6-.6-.9-.6h-.7c-.3 0-.7.1-1 .5-.3.4-1.3 1.3-1.3 3.1s1.3 3.6 1.5 3.8c.2.3 2.6 4 6.4 5.6.9.4 1.6.6 2.1.8.9.3 1.7.3 2.4.2.7-.1 2.3-.9 2.6-1.8.3-.9.3-1.7.2-1.8-.2-.1-.5-.2-.9-.4Z"
      />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border pt-14 pb-8">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <Link to="/" aria-label="Vynk Card home">
              <Logo />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              One QR. One Smart Business Identity. A done-for-you premium digital card service by
              Ecliptix Solutions.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const form = e.currentTarget;
                toast.success("Subscribed", { description: "Watch your inbox for card tips." });
                form.reset();
              }}
              className="mt-7 flex gap-2"
            >
              <label htmlFor="footer-email" className="sr-only">
                Work email
              </label>
              <Input
                id="footer-email"
                type="email"
                required
                placeholder="Work email"
                className="rounded-2xl"
              />
              <Button type="submit" className="rounded-2xl">
                Subscribe
              </Button>
            </form>
            <div className="mt-6 flex gap-2">
              <a
                href="https://wa.me/919227165991"
                aria-label="WhatsApp"
                target="_blank"
                rel="noreferrer"
                className="grid size-10 place-items-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-[#25D366]/50"
              >
                <WhatsAppIcon />
              </a>
              <a
                href="https://www.instagram.com/vynkcard?igsh=MWhvb2ZvYWVpY3o4Nw=="
                aria-label="Instagram"
                target="_blank"
                rel="noreferrer"
                className="grid size-10 place-items-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
              >
                <Instagram className="size-4" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {groups.map((g) => (
              <div key={g.title}>
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase">{g.title}</p>
                <ul className="mt-5 space-y-3">
                  {g.links.map((l) => (
<<<<<<< HEAD
                    <li key={l.label}>
                      {"hash" in l ? (
                        <Link to="/" hash={l.hash} className={linkClass}>
                          {l.label}
                        </Link>
                      ) : "to" in l ? (
                        <Link to={l.to} className={linkClass}>
                          {l.label}
                        </Link>
                      ) : (
                        <Link to="/$slug" params={{ slug: l.slug }} className={linkClass}>
                          {l.label}
                        </Link>
                      )}
=======
                    <li key={l}>
                      <span className="cursor-pointer text-sm text-muted-foreground transition-colors hover:text-foreground">
                        {l}
                      </span>
>>>>>>> 252d0355b51a2154cd9c2ac311198128b1491239
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
<<<<<<< HEAD
          <p>
            © {new Date().getFullYear()} Vynk Card — Powered by{" "}
            <a
              href="https://ecliptixsolutions.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              Ecliptix Solutions
            </a>
            .
          </p>
=======
          <p>© {new Date().getFullYear()} Vynk Card — Powered by Ecliptix Solutions.</p>
>>>>>>> 252d0355b51a2154cd9c2ac311198128b1491239
          <p>Designed &amp; managed in India. Delivered worldwide.</p>
        </div>
      </Container>
    </footer>
  );
}
