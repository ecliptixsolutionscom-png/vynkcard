import { Link } from "@tanstack/react-router";
import { Sparkles, Instagram, Linkedin, Youtube, Twitter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

const groups = [
  { title: "Company", links: ["About Ecliptix", "Careers", "Press", "Partners"] },
  { title: "Resources", links: ["Blog", "Case studies", "Templates", "Guides"] },
  { title: "Support", links: ["Help centre", "Track application", "Contact", "Status"] },
  { title: "Developers", links: ["API docs", "Webhooks", "Integrations", "Changelog"] },
  { title: "Legal", links: ["Privacy Policy", "Terms of Service", "Refund Policy", "GDPR"] },
];

export function Footer() {
  return (
    <footer className="border-t border-border px-4 pt-16 pb-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-[image:var(--gradient-brand)] text-primary-foreground">
                <Sparkles className="size-4.5" />
              </span>
              <span className="font-display text-base font-semibold">Vynk Card</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm text-muted-foreground">
              One QR. One Smart Business Identity. A done-for-you premium digital card service by
              Ecliptix Solutions.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                toast.success("Subscribed", { description: "Watch your inbox for card tips." });
                (e.target as HTMLFormElement).reset();
              }}
              className="mt-6 flex gap-2"
            >
              <Input type="email" required placeholder="Work email" className="rounded-xl" />
              <Button type="submit" className="rounded-xl">
                Subscribe
              </Button>
            </form>
            <div className="mt-5 flex gap-2">
              {[Instagram, Linkedin, Youtube, Twitter].map((Icon, i) => (
                <span
                  key={i}
                  className="grid size-9 cursor-pointer place-items-center rounded-xl border border-border text-muted-foreground transition-colors hover:border-primary/50 hover:text-primary"
                >
                  <Icon className="size-4" />
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
            {groups.map((g) => (
              <div key={g.title}>
                <p className="text-xs font-semibold tracking-widest uppercase">{g.title}</p>
                <ul className="mt-4 space-y-2.5">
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

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Vynk Card — Powered by Ecliptix Solutions.</p>
          <p>Designed & managed in India. Delivered worldwide.</p>
        </div>
      </div>
    </footer>
  );
}