import { useState } from "react";
import { MapPin, Phone, Mail, MessageCircle, Clock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Container, Reveal, SectionHeading } from "./primitives";


const details = [
  {
    icon: Phone,
    label: "+91 9227165991",
    sub: "Mon–Sat, 10am – 7pm IST",
  },
  {
    icon: Mail,
    label: "vynkcard@gmail.com",
    sub: "Replies within 4 hours",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp Support",
    sub: "+91 9227165991",
  },
  {
    icon: MapPin,
    label: "Vynk Card",
    sub: "Samanvay Sequence, 311, Ambe School Rd, Suncity, Manjalpur, Vadodara, Gujarat 390011",
  },
  {
    icon: Clock,
    label: "Average delivery: 48 hours",
    sub: "Priority queue available",
  },
];

export function Consultation() {
  const [sending, setSending] = useState(false);

  return (
    <section id="contact" className="scroll-mt-28 py-14 md:py-20">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr]">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Contact"
              title={<>Book a free consultation</>}
              subtitle="Tell us about your business and we'll recommend the right plan — no obligation."
            />
            <Reveal delay={0.1} className="mt-8 space-y-5">
              {details.map((c) => (
                <div key={c.label} className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-border bg-secondary text-primary">
                    <c.icon className="size-4" />
                  </span>
                  <div className="min-w-0">
  <p className="text-sm font-medium">{c.label}</p>

  {c.icon === MapPin ? (
    <a
      href="https://maps.google.com/?q=Samanvay+Sequence,+311,+Ambe+School+Rd,+Suncity,+Manjalpur,+Vadodara,+Gujarat+390011"
      target="_blank"
      rel="noopener noreferrer"
      className="text-xs text-muted-foreground hover:text-primary transition-colors"
    >
      {c.sub}
    </a>
  ) : (
    <p className="text-xs text-muted-foreground">{c.sub}</p>
  )}
</div>
                </div>
              ))}
              <div className="grid-lines mt-8 h-44 overflow-hidden rounded-2xl border border-border bg-card/25">
                <iframe
  title="Vynk Card Office"
  src="https://www.google.com/maps?q=Samanvay+Sequence,+311,+Ambe+School+Rd,+Suncity,+Manjalpur,+Vadodara,+Gujarat+390011&output=embed"
  className="h-full w-full rounded-2xl border-0"
  loading="lazy"
  allowFullScreen
/>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.15}>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const form = e.currentTarget;
                const fields = new FormData(form);
                setSending(true);
                try {
                  const response = await fetch("/api/lead", {
                    method: "POST",
                    headers: { "content-type": "application/json" },
                    body: JSON.stringify({ ...Object.fromEntries(fields), source: "consultation" }),
                  });
                  if (!response.ok) throw new Error("Consultation submission failed");
                  toast.success("Enquiry received", {
                    description: "Our team will contact you within 4 business hours.",
                  });
                  form.reset();
                } catch {
                  toast.error("We couldn't send your enquiry. Please try again or contact us directly.");
                } finally {
                  setSending(false);
                }
              }}
              className="gradient-ring space-y-4 rounded-3xl border border-border bg-card/40 p-8 backdrop-blur-xl"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="c-name">Full name</Label>
                  <Input id="c-name" name="name" required maxLength={100} placeholder="Aarav Mehta" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-company">Company</Label>
                  <Input id="c-company" name="company" maxLength={100} placeholder="Mehta Interiors" />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="c-email">Business email</Label>
                  <Input id="c-email" name="email" type="email" required maxLength={191} placeholder="you@company.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="c-phone">Phone</Label>
                  <Input id="c-phone" name="phone" type="tel" required maxLength={64} placeholder="9227165991" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="c-msg">How can we help?</Label>
                <Textarea
                  id="c-msg"
                  name="message"
                  rows={5}
                  maxLength={1000}
                  placeholder="Tell us about your business and what you'd like your card to do."
                />
              </div>
              <Button type="submit" size="lg" disabled={sending} className="w-full rounded-2xl">
                {sending ? "Sending…" : "Book Free Consultation"}
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                We reply within 4 business hours. No spam, ever.
              </p>
            </form>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
