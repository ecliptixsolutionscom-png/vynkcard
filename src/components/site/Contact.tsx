import { useState } from "react";
import { MapPin, Phone, Mail, MessageCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Reveal, SectionHeading } from "./Reveal";

export function Contact() {
  const [sending, setSending] = useState(false);

  return (
    <section id="contact" className="scroll-mt-24 px-4 py-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_0.9fr]">
        <div>
          <SectionHeading
            align="left"
            eyebrow="Contact"
            title={<>Book a free consultation</>}
            subtitle="Tell us about your business and we'll recommend the right plan — no obligation."
          />
          <Reveal delay={0.1} className="mt-8 space-y-4">
            {[
              { icon: Phone, label: "+91 98765 43210", sub: "Mon–Sat, 10am – 7pm IST" },
              { icon: Mail, label: "hello@vynkcard.com", sub: "Replies within 4 hours" },
              { icon: MessageCircle, label: "WhatsApp support", sub: "Instant chat with our team" },
              {
                icon: MapPin,
                label: "Ecliptix Solutions",
                sub: "3rd Floor, Tech Park, Bengaluru 560103",
              },
              { icon: Clock, label: "Average delivery: 48 hours", sub: "Priority queue available" },
            ].map((c) => (
              <div key={c.label} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-border bg-secondary/40 text-primary">
                  <c.icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">{c.label}</p>
                  <p className="text-xs text-muted-foreground">{c.sub}</p>
                </div>
              </div>
            ))}
            <div className="grid-lines mt-6 h-40 overflow-hidden rounded-2xl border border-border bg-card/40">
              <div className="halo flex h-full items-center justify-center text-xs text-muted-foreground">
                Google Maps • Ecliptix Solutions HQ
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.15}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSending(true);
              setTimeout(() => {
                setSending(false);
                toast.success("Enquiry received", {
                  description: "Our team will contact you within 4 business hours.",
                });
                (e.target as HTMLFormElement).reset();
              }, 900);
            }}
            className="surface-glass space-y-4 rounded-3xl p-7"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="c-name">Full name</Label>
                <Input id="c-name" required maxLength={100} placeholder="Aarav Mehta" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-company">Company</Label>
                <Input id="c-company" maxLength={100} placeholder="Mehta Interiors" />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="c-email">Business email</Label>
                <Input id="c-email" type="email" required placeholder="you@company.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-phone">Phone</Label>
                <Input id="c-phone" required placeholder="+91 98765 43210" />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="c-msg">How can we help?</Label>
              <Textarea
                id="c-msg"
                rows={5}
                maxLength={1000}
                placeholder="Tell us about your business and what you'd like your card to do."
              />
            </div>
            <Button type="submit" size="lg" disabled={sending} className="w-full rounded-xl">
              {sending ? "Sending…" : "Book Free Consultation"}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              We reply within 4 business hours. No spam, ever.
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  );
}