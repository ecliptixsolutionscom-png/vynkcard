import { motion } from "motion/react";
import {
  Phone,
  MessageCircle,
  Mail,
  Download,
  MapPin,
  Images,
  Briefcase,
  CalendarDays,
  ShoppingBag,
  QrCode,
  BadgeCheck,
} from "lucide-react";
import { useState } from "react";

const actions = [
  { id: "call", label: "Call", icon: Phone, note: "Dialling +91 98765 43210…" },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle, note: "Opening WhatsApp chat…" },
  { id: "email", label: "Email", icon: Mail, note: "Composing to hello@vynk.card" },
  { id: "save", label: "Save", icon: Download, note: "Contact saved to your phone" },
];

const tiles = [
  { id: "portfolio", label: "Portfolio", icon: Briefcase, note: "12 signature projects" },
  { id: "products", label: "Products", icon: ShoppingBag, note: "24 products with buy links" },
  { id: "gallery", label: "Gallery", icon: Images, note: "Studio, team & event photos" },
  { id: "downloads", label: "Downloads", icon: Download, note: "Profile, brochure, price list" },
  { id: "booking", label: "Appointment", icon: CalendarDays, note: "Next slot: Today 4:30 PM" },
  { id: "map", label: "Map", icon: MapPin, note: "Ecliptix HQ • 2.4 km away" },
];

export function PhoneCard({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState<string | null>(null);
  const note =
    [...actions, ...tiles].find((i) => i.id === active)?.note ?? "Tap anything — it all works.";

  return (
    <div className="relative">
      <motion.div
        animate={{ y: [0, -12, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
        className={`surface-glass relative mx-auto w-[300px] rounded-[2.5rem] p-3 shadow-[var(--shadow-elevated)] ${
          compact ? "scale-95" : ""
        }`}
      >
        <div className="overflow-hidden rounded-[2rem] bg-background">
          <div className="halo relative px-5 pt-8 pb-6 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-[image:var(--gradient-brand)] font-display text-xl font-bold text-primary-foreground">
              AR
            </div>
            <h3 className="mt-3 flex items-center justify-center gap-1.5 text-base font-semibold">
              Aarav Mehta <BadgeCheck className="size-4 text-primary" />
            </h3>
            <p className="text-xs text-muted-foreground">Founder • Mehta Interiors</p>
            <div className="mt-4 grid grid-cols-4 gap-2">
              {actions.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setActive(a.id)}
                  className={`flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-[10px] transition-all ${
                    active === a.id
                      ? "border-primary/60 bg-primary/10 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  <a.icon className="size-4" />
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 px-5 pb-4">
            {tiles.map((t) => (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={`flex flex-col items-start gap-2 rounded-xl border p-2.5 text-left text-[10px] transition-all ${
                  active === t.id
                    ? "border-primary/60 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
                }`}
              >
                <t.icon className="size-4" />
                {t.label}
              </button>
            ))}
          </div>

          <div className="mx-5 mb-5 rounded-xl border border-border bg-secondary/40 p-3 text-center text-[11px] text-muted-foreground">
            {note}
          </div>
        </div>
      </motion.div>

      <motion.div
        animate={{ y: [0, 14, 0], rotate: [0, 3, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        className="surface-glass absolute -right-4 top-16 hidden rounded-2xl p-3 sm:block"
      >
        <QrCode className="size-12 text-primary" />
      </motion.div>
      <motion.div
        animate={{ y: [0, -16, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
        className="surface-glass absolute -left-8 bottom-20 hidden rounded-2xl px-4 py-3 text-left sm:block"
      >
        <p className="text-[10px] tracking-widest text-muted-foreground uppercase">New lead</p>
        <p className="text-sm font-semibold">Priya S. • Enquiry</p>
      </motion.div>
    </div>
  );
}