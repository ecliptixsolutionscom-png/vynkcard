import { Link } from "@tanstack/react-router";
import { Instagram } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Container } from "./primitives";
import { Logo } from "./Logo";

const groups = [
  { title: "Quick links", links: ["Why Vynk", "Features", "How it works", "Pricing", "FAQ"] },
  { title: "Company", links: ["About Ecliptix", "Careers", "Press", "Partners"] },
  { title: "Resources", links: ["Blog", "Case studies", "Templates", "Guides"] },
  { title: "Support", links: ["Help centre", "Track application", "Contact", "Status"] },
  { title: "Legal", links: ["Privacy Policy", "Terms of Service", "Refund Policy", "GDPR"] },
];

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
                    <li key={l}>
                      <span className="cursor-pointer text-sm text-muted-foreground transition-colors hover:text-foreground">
                        {l}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Vynk Card — Powered by Ecliptix Solutions.</p>
          <p>Designed &amp; managed in India. Delivered worldwide.</p>
        </div>
      </Container>
    </footer>
  );
}
