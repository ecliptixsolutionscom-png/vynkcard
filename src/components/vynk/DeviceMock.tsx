import { motion } from "motion/react";
import { useState } from "react";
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
  BadgeCheck,
} from "lucide-react";

const actions = [
  { id: "call", label: "Call", icon: Phone, note: "Dialling +91 98765 43210…" },
  { id: "whatsapp", label: "WhatsApp", icon: MessageCircle, note: "Opening WhatsApp chat…" },
  { id: "email", label: "Email", icon: Mail, note: "Composing to hello@vynkcard.com" },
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

/** Deterministic QR-like matrix so SSR and hydration always match. */
const QR_SIZE = 21;
const qrCells = Array.from({ length: QR_SIZE * QR_SIZE }, (_, i) => {
  const x = i % QR_SIZE;
  const y = Math.floor(i / QR_SIZE);
  const finder =
    (x < 7 && y < 7) || (x > QR_SIZE - 8 && y < 7) || (x < 7 && y > QR_SIZE - 8)
      ? ((x % 6 === 0 || y % 6 === 0) && x < 7 + (x > 7 ? 99 : 0)) || (x > 1 && x < 5 && y > 1 && y < 5)
      : null;
  if (finder !== null) return finder;
  return (x * 7 + y * 13 + ((x * y) % 5)) % 3 === 0;
});

export function AnimatedQR({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-border bg-secondary p-3 ${className}`}
      aria-label="Animated QR code preview"
    >
      <div
        className="grid gap-[1px]"
        style={{ gridTemplateColumns: `repeat(${QR_SIZE}, minmax(0,1fr))` }}
      >
        {qrCells.map((on, i) => (
          <span
            key={i}
            className={`aspect-square rounded-[1px] ${on ? "bg-primary" : "bg-transparent"}`}
          />
        ))}
      </div>
      <span className="animate-qr-scan pointer-events-none absolute inset-x-0 top-1/2 h-8 bg-[linear-gradient(to_bottom,transparent,color-mix(in_oklab,var(--primary)_45%,transparent),transparent)]" />
    </div>
  );
}

export function PhoneMock({ float = true }: { float?: boolean }) {
  const [active, setActive] = useState<string | null>(null);
  const note =
    [...actions, ...tiles].find((i) => i.id === active)?.note ?? "Try anything — it all works.";

  return (
    <motion.div
      animate={float ? { y: [0, -14, 0] } : { y: 0 }}
      transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      className="gradient-ring relative mx-auto w-full max-w-[300px] rounded-[2.75rem] border border-border bg-secondary p-3 shadow-[var(--shadow-elevated)]"
    >
      <div className="overflow-hidden rounded-[2.25rem] bg-background">
        <div className="halo relative px-5 pt-8 pb-6 text-center">
          <span className="mx-auto mb-5 block h-1 w-16 rounded-full bg-muted" />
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

        <div className="mx-5 mb-5 rounded-xl border border-border bg-secondary p-3 text-center text-[11px] text-muted-foreground">
          {note}
        </div>
      </div>
    </motion.div>
  );
}

export function DesktopMock({ className = "" }: { className?: string }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-border bg-secondary ${className}`}>
      <div className="flex items-center gap-1.5 border-b border-border px-3 py-2">
        {["a", "b", "c"].map((k) => (
          <span key={k} className="size-2 rounded-full bg-muted" />
        ))}
        <span className="ml-3 truncate rounded-md bg-background px-2 py-0.5 text-[9px] text-muted-foreground">
          vynkcard.com/aarav
        </span>
      </div>
      <div className="halo grid grid-cols-[1fr_1.2fr] gap-3 p-4">
        <div className="space-y-2">
          <div className="h-8 w-8 rounded-lg bg-[image:var(--gradient-brand)]" />
          <div className="h-2 w-20 rounded-full bg-muted" />
          <div className="h-2 w-14 rounded-full bg-muted/60" />
          <div className="mt-3 h-6 w-24 rounded-md bg-primary/25" />
        </div>
        <div className="grid grid-cols-3 gap-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-10 rounded-lg border border-border bg-background/60" />
          ))}
        </div>
      </div>
    </div>
  );
}
