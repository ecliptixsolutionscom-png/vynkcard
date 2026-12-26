/**
 * HeroWorkflow — Continuously animated VynkCard creation journey
 *
 * Each stage uses useAnimate() to run its own sequential timeline on mount.
 * No tick prop. No RAF loop. Motion owns every animation.
 */

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useAnimate } from "motion/react";
import {
  Check,
  Globe,
  Mail,
  Phone,
  QrCode,
  Share2,
  UserRound,
  Palette,
  Layers,
} from "lucide-react";

// ─── Stage durations must match each stage's internal timeline ───────────────
// Each stage must remain visible after its internal sequence completes.
const STAGE_MS = [3200, 7200, 6200, 6600] as const;

// ─────────────────────────────────────────────────────────────────────────────
// STAGE 01 — CREATE: cards stagger in, one gets selected
// ─────────────────────────────────────────────────────────────────────────────
function CreateStage() {
  const [scope, animate] = useAnimate();

  useEffect(() => {
    const seq = async () => {
      // All cards start hidden
      await animate(".design-card", { opacity: 0, y: 20, scale: 0.85 }, { duration: 0 });
      await animate(".select-hint", { opacity: 0 }, { duration: 0 });
      await animate(".selected-badge", { opacity: 0, scale: 0 }, { duration: 0 });

      // Stagger cards in
      await animate(
        ".design-card",
        { opacity: 1, y: 0, scale: 1 },
        { duration: 0.45, delay: (i) => i * 0.12, ease: [0.22, 1, 0.36, 1] },
      );

      await new Promise((r) => setTimeout(r, 300));

      // Lift card 1 (index 1 = "Ecliptix Solutions")
      await animate(
        ".design-card-1",
        { scale: 1.1, y: -6 },
        { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
      );

      // Show checkmark badge on card 1
      await animate(
        ".selected-badge",
        { opacity: 1, scale: 1 },
        { duration: 0.35, ease: [0.34, 1.56, 0.64, 1] },
      );

      // Dim other cards
      await animate(".design-card-unselected", { opacity: 0.4, scale: 0.93 }, { duration: 0.35 });

      // Show hint text
      await animate(".select-hint", { opacity: 1, y: 0 }, { duration: 0.4 });
    };

    void seq();
  }, [animate]);

  const designs = [
    { label: "Lifeline", src: "/projects/lifeline-engisurg.png", accent: "#08795a" },
    { label: "Ecliptix Solutions", src: "/projects/ecliptix-solutions.png", accent: "#ff5a4f" },
    { label: "Arise Healthcare", src: "/projects/dr-alpesh-kavad.png", accent: "#007ca7" },
    { label: "Spine-X", src: "/projects/spinex.png", accent: "#08795a" },
  ];

  return (
    <div ref={scope} className="flex min-h-[420px] flex-col gap-4">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        Choose a design
      </p>

      <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-4">
        {designs.map((d, i) => (
          <div
            key={d.label}
            className={`design-card design-card-${i} ${i !== 1 ? "design-card-unselected" : ""} relative min-h-[150px] overflow-hidden rounded-xl border bg-secondary/40`}
            style={{
              boxShadow:
                i === 1
                  ? `0 0 0 2px ${d.accent}, 0 8px 24px ${d.accent}55`
                  : `0 0 0 1px ${d.accent}44`,
            }}
          >
            <img
              src={d.src}
              alt={`${d.label} VynkCard design`}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 pb-2 pt-8">
              <span className="block truncate text-[9px] font-bold text-white">{d.label}</span>
            </div>

            {i === 1 && (
              <span
                className="selected-badge absolute right-2 top-2 grid size-6 place-items-center rounded-full"
                style={{ background: d.accent }}
              >
                <Check className="size-3 text-white" strokeWidth={3} />
              </span>
            )}
          </div>
        ))}
      </div>

      <motion.p
        className="select-hint rounded-full bg-primary/10 px-3 py-2 text-[11px] font-semibold text-primary"
        initial={{ opacity: 0, y: 4 }}
      >
        Ecliptix Solutions selected - adding your details...
      </motion.p>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STAGE 02 — ADD DETAILS: fields appear + type, then card materialises
// ─────────────────────────────────────────────────────────────────────────────
const FIELDS = [
  { label: "Business name", value: "Ecliptix Solutions", icon: UserRound },
  { label: "Industry", value: "Technology & Digital", icon: Globe },
  { label: "Phone", value: "+91 98765 43210", icon: Phone },
  { label: "Email", value: "hello@ecliptix.in", icon: Mail },
  { label: "Website", value: "vynkcard.com/ecliptix", icon: Globe },
];

function TypingField({ value, delay }: { value: string; delay: number }) {
  const [text, setText] = useState("");
  const started = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => {
      started.current = true;
      let i = 0;
      const tick = setInterval(() => {
        i++;
        setText(value.slice(0, i));
        if (i >= value.length) clearInterval(tick);
      }, 40);
      return () => clearInterval(tick);
    }, delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  return (
    <span className="truncate text-[11px] font-semibold">
      {text}
      {text.length < value.length && text.length > 0 && (
        <span className="animate-pulse inline-block w-0.5 h-3 bg-primary ml-0.5 align-middle" />
      )}
    </span>
  );
}

function AddDetailsStage() {
  const [scope, animate] = useAnimate();
  const [showCard, setShowCard] = useState(false);

  useEffect(() => {
    const seq = async () => {
      // hide everything
      await animate(".field-row", { opacity: 0, x: -16 }, { duration: 0 });

      // slide fields in one by one
      for (let i = 0; i < FIELDS.length; i++) {
        await animate(
          `.field-row-${i}`,
          { opacity: 1, x: 0 },
          { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
        );
        await new Promise((r) => setTimeout(r, 480));
      }

      // hold briefly then swap to card
      await new Promise((r) => setTimeout(r, 400));

      // fade form out
      await animate(".form-wrap", { opacity: 0, y: -8, scale: 0.97 }, { duration: 0.35 });
      setShowCard(true);
    };

    void seq();
  }, [animate]);

  return (
    <div ref={scope} className="relative min-h-[420px]">
      {!showCard ? (
        <div className="form-wrap flex min-h-[420px] flex-col justify-center gap-3 rounded-2xl border border-border bg-background/70 p-4 shadow-sm">
          {FIELDS.map((f, i) => (
            <div
              key={f.label}
              className={`field-row field-row-${i} flex items-center gap-2.5 rounded-xl bg-secondary/60 px-3 py-2.5`}
            >
              <f.icon className="size-3.5 shrink-0 text-primary" />
              <span className="w-[90px] shrink-0 text-[10px] text-muted-foreground">{f.label}</span>
              <TypingField value={f.value} delay={i * 520 + 200} />
            </div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="min-h-[420px] overflow-hidden rounded-2xl border-2 border-primary/40 bg-background shadow-lg"
        >
          <div className="h-12 w-full bg-gradient-to-r from-primary to-primary/60" />
          <div className="px-4 pb-4 pt-3">
            <p className="text-[9px] font-bold tracking-[0.2em] text-primary uppercase">VynkCard</p>
            <h4 className="mt-1 text-base font-bold">Ecliptix Solutions</h4>
            <p className="text-[10px] text-muted-foreground">Technology &amp; Digital Services</p>
            <div className="mt-3 flex gap-2">
              <span className="flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[10px] font-semibold text-white">
                <Phone className="size-2.5" /> Call
              </span>
              <span className="flex items-center gap-1.5 rounded-full border border-border bg-secondary/70 px-3 py-1.5 text-[10px] font-semibold">
                <Mail className="size-2.5" /> Email
              </span>
            </div>
            <p className="mt-2 text-[9px] text-muted-foreground">vynkcard.com/ecliptix</p>
            <p className="mt-2 text-[10px] font-bold text-primary">Details added</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STAGE 03 — CUSTOMIZE: colour swaps live, sections slide in
// ─────────────────────────────────────────────────────────────────────────────
const PALETTE = [
  { name: "Coral", hex: "#f97316" },
  { name: "Indigo", hex: "#6366f1" },
  { name: "Teal", hex: "#14b8a6" },
  { name: "Rose", hex: "#f43f5e" },
];

function CustomizeStage() {
  const [activeColor, setActiveColor] = useState(0);
  const [showServices, setShowServices] = useState(false);
  const [showPortfolio, setShowPortfolio] = useState(false);

  useEffect(() => {
    // colour cycle: 0 → 1 → 2 → 3 → 0
    const t1 = setTimeout(() => setActiveColor(1), 900);
    const t2 = setTimeout(() => setActiveColor(2), 1900);
    const t3 = setTimeout(() => setActiveColor(3), 2900);
    const t4 = setTimeout(() => setActiveColor(0), 3800);
    // sections appear
    const s1 = setTimeout(() => setShowServices(true), 1600);
    const s2 = setTimeout(() => setShowPortfolio(true), 2800);
    return () => {
      [t1, t2, t3, t4, s1, s2].forEach(clearTimeout);
    };
  }, []);

  const accent = PALETTE[activeColor]?.hex ?? "#f97316";

  return (
    <div className="grid min-h-[420px] grid-cols-[84px_1fr] gap-3">
      {/* Controls */}
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-secondary/40 p-2.5">
        <div className="flex items-center gap-1 text-[8px] font-bold tracking-widest text-muted-foreground uppercase">
          <Palette className="size-2.5" /> Colour
        </div>
        <div className="flex flex-col gap-2">
          {PALETTE.map((c, i) => (
            <motion.div
              key={c.name}
              animate={{
                scale: i === activeColor ? 1.2 : 1,
                boxShadow: i === activeColor ? `0 0 0 2px white, 0 0 0 4px ${c.hex}` : "none",
              }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="size-5 rounded-full cursor-pointer"
              style={{ background: c.hex }}
            />
          ))}
        </div>

        <div className="mt-1 border-t border-border pt-2">
          <div className="flex items-center gap-1 text-[8px] font-bold tracking-widest text-muted-foreground uppercase">
            <Layers className="size-2.5" /> Sections
          </div>
          <div className="mt-2 flex flex-col gap-1.5">
            {[
              { label: "Profile", on: true },
              { label: "Services", on: showServices },
              { label: "Portfolio", on: showPortfolio },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-1.5">
                <motion.div
                  animate={{ backgroundColor: s.on ? accent : "transparent" }}
                  transition={{ duration: 0.3 }}
                  className="grid size-3.5 place-items-center rounded-sm border"
                  style={{ borderColor: s.on ? accent : undefined }}
                >
                  {s.on && <Check className="size-2 text-white" strokeWidth={3} />}
                </motion.div>
                <span className="text-[9px]">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Live card */}
      <div
        className="flex min-h-[420px] flex-col overflow-hidden rounded-2xl border bg-background"
        style={{ borderColor: `${accent}55` }}
      >
        {/* header bar — colour changes */}
        <motion.div
          className="h-10 w-full"
          animate={{ backgroundColor: accent }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
        <div className="flex flex-1 flex-col gap-0 px-3 pb-3 pt-2">
          <motion.p
            className="text-[8px] font-bold tracking-[0.18em] uppercase"
            animate={{ color: accent }}
            transition={{ duration: 0.5 }}
          >
            VynkCard
          </motion.p>
          <p className="text-sm font-bold leading-tight">Ecliptix Solutions</p>
          <p className="text-[9px] text-muted-foreground">Technology &amp; Digital</p>

          {/* Profile section — always visible */}
          <div className="mt-2 rounded-lg bg-secondary/50 p-1.5">
            <p className="text-[8px] font-semibold" style={{ color: accent }}>
              Profile
            </p>
            <p className="text-[8px] text-muted-foreground">Digital identity platform</p>
          </div>

          {/* Services section */}
          <AnimatePresence>
            {showServices && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-1.5 rounded-lg bg-secondary/50 p-1.5">
                  <p className="text-[8px] font-semibold" style={{ color: accent }}>
                    Services
                  </p>
                  <p className="text-[8px] text-muted-foreground">Card · AI setup · Analytics</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Portfolio section */}
          <AnimatePresence>
            {showPortfolio && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="mt-1.5 rounded-lg bg-secondary/50 p-1.5">
                  <p className="text-[8px] font-semibold" style={{ color: accent }}>
                    Portfolio
                  </p>
                  <p className="text-[8px] text-muted-foreground">12 case studies</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            className="mt-auto w-full rounded-full py-2 text-center text-[9px] font-semibold text-white"
            animate={{ backgroundColor: accent }}
            transition={{ duration: 0.5 }}
          >
            Contact
          </motion.div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STAGE 04 — PUBLISH: progress → success → QR → share → save
// ─────────────────────────────────────────────────────────────────────────────
function PublishStage() {
  const [progress, setProgress] = useState(0);
  const [published, setPublished] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [showSave, setShowSave] = useState(false);

  useEffect(() => {
    // animate progress 0→100 over 1.8s
    const start = Date.now();
    const duration = 1800;
    const raf = { id: 0 };
    const tick = () => {
      const p = Math.min(1, (Date.now() - start) / duration);
      setProgress(p);
      if (p < 1) {
        raf.id = requestAnimationFrame(tick);
      } else {
        setTimeout(() => setPublished(true), 100);
        setTimeout(() => setShowQr(true), 800);
        setTimeout(() => setShowShare(true), 1500);
        setTimeout(() => setShowSave(true), 2200);
      }
    };
    raf.id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.id);
  }, []);

  return (
    <div className="flex min-h-[420px] flex-col gap-3">
      {/* Card preview */}
      <div className="overflow-hidden rounded-2xl border-2 border-primary/30 bg-background shadow-lg">
        <div className="h-10 bg-gradient-to-r from-primary to-primary/50" />
        <div className="px-4 py-3">
          <p className="text-[9px] font-bold tracking-[0.2em] text-primary uppercase">VynkCard</p>
          <p className="font-bold">Ecliptix Solutions</p>
          <p className="text-[10px] text-muted-foreground">vynkcard.com/ecliptix</p>
        </div>
      </div>

      {/* Progress or success */}
      <AnimatePresence mode="wait">
        {!published ? (
          <motion.div
            key="progress"
            exit={{ opacity: 0, y: -6 }}
            className="rounded-xl bg-secondary/60 p-3"
          >
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold">Publishing…</span>
              <span className="font-bold text-primary">{Math.round(progress * 100)}%</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
              <motion.div
                className="h-full rounded-full bg-primary"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.92, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/10 px-4 py-3"
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 18, delay: 0.1 }}
              className="grid size-7 shrink-0 place-items-center rounded-full bg-primary"
            >
              <Check className="size-4 text-white" strokeWidth={3} />
            </motion.span>
            <span className="text-sm font-bold text-primary">VynkCard published!</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QR */}
      <AnimatePresence>
        {showQr && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center gap-3 rounded-xl border border-border bg-background px-3 py-2.5"
          >
            <div className="grid shrink-0 grid-cols-5 gap-[2px] rounded-lg border border-border bg-white p-1.5">
              {Array.from({ length: 25 }).map((_, i) => (
                <span
                  key={i}
                  className="size-2 rounded-[1px]"
                  style={{
                    background: [
                      0, 1, 2, 3, 4, 5, 9, 10, 14, 15, 19, 20, 21, 22, 23, 24, 7, 12, 17,
                    ].includes(i)
                      ? "#111"
                      : "transparent",
                  }}
                />
              ))}
            </div>
            <div>
              <p className="flex items-center gap-1 text-[11px] font-bold text-primary">
                <QrCode className="size-3.5" /> QR Code ready
              </p>
              <p className="text-[9px] text-muted-foreground">Scan to open your card</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share link */}
      <AnimatePresence>
        {showShare && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="flex items-center gap-2"
          >
            <div className="flex-1 truncate rounded-full border border-border bg-secondary/50 px-4 py-2 text-[11px] text-muted-foreground">
              vynkcard.com/ecliptix
            </div>
            <div className="grid size-8 shrink-0 place-items-center rounded-full bg-primary">
              <Share2 className="size-3.5 text-white" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save contact */}
      <AnimatePresence>
        {showSave && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38 }}
            className="w-full rounded-full border-2 border-primary/40 py-2.5 text-center text-[12px] font-bold text-primary"
          >
            + Save Contact
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// PROGRESS RAIL
// ─────────────────────────────────────────────────────────────────────────────
const STEPS = [
  { num: "01", label: "CREATE" },
  { num: "02", label: "ADD" },
  { num: "03", label: "STYLE" },
  { num: "04", label: "PUBLISH" },
] as const;

function ProgressRail({ stage }: { stage: number }) {
  return (
    <div className="flex flex-col items-center gap-0">
      {STEPS.map((s, i) => {
        const done = i < stage;
        const active = i === stage;
        return (
          <div key={s.num} className="flex flex-col items-center">
            <motion.div
              animate={{
                backgroundColor: done || active ? "#f97316" : "transparent",
                borderColor: done || active ? "#f97316" : "hsl(var(--border))",
                scale: active ? 1.18 : 1,
                boxShadow: active ? "0 0 0 5px rgba(249,115,22,0.15)" : "0 0 0 0px transparent",
              }}
              transition={{ duration: 0.4 }}
              className="grid size-8 place-items-center rounded-full border-2"
            >
              {done ? (
                <Check className="size-3.5 text-white" strokeWidth={3} />
              ) : (
                <span
                  className={`text-[10px] font-bold leading-none ${active ? "text-white" : "text-muted-foreground"}`}
                >
                  {s.num}
                </span>
              )}
            </motion.div>

            <motion.span
              animate={{
                color: active
                  ? "#f97316"
                  : done
                    ? "hsl(var(--foreground))"
                    : "hsl(var(--muted-foreground))",
              }}
              transition={{ duration: 0.3 }}
              className="mt-1 text-center text-[7px] font-bold tracking-[0.12em] uppercase"
              style={{ width: "44px" }}
            >
              {s.label}
            </motion.span>

            {i < STEPS.length - 1 && (
              <div className="relative my-1 h-10 w-px bg-border overflow-hidden">
                <motion.div
                  className="absolute top-0 inset-x-0 bg-orange-500"
                  animate={{ height: done ? "100%" : "0%" }}
                  transition={{ duration: 0.6, ease: "easeInOut" }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STATIC fallback for prefers-reduced-motion
// ─────────────────────────────────────────────────────────────────────────────
function StaticWorkflow() {
  return (
    <div className="grid gap-3 rounded-[28px] border border-border bg-card/80 p-5">
      {[
        { num: "01", title: "Create Your Own Card", desc: "Choose a professional design." },
        { num: "02", title: "Add Your Details", desc: "Business name, industry, contacts." },
        { num: "03", title: "Customize Your Card", desc: "Colours, sections and buttons." },
        { num: "04", title: "Publish & Share", desc: "QR code, link and save contact." },
      ].map((s) => (
        <div key={s.num} className="rounded-2xl border border-border bg-background p-4">
          <p className="text-xs font-semibold text-primary">{s.num}</p>
          <p className="mt-1 text-sm font-semibold">{s.title}</p>
          <p className="mt-1 text-xs text-muted-foreground">{s.desc}</p>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// STEP LABELS
// ─────────────────────────────────────────────────────────────────────────────
const STEP_TITLES = [
  "CREATE YOUR OWN CARD",
  "ADD YOUR DETAILS",
  "CUSTOMIZE YOUR CARD",
  "PUBLISH & SHARE",
] as const;

const STEP_DESCS = [
  "Start with a professional design.",
  "Tell us about your business.",
  "Make it look like your brand.",
  "Share your identity everywhere.",
] as const;

// ─────────────────────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────────────────────
export function HeroWorkflow() {
  const [stage, setStage] = useState(0);
  const [key, setKey] = useState(0);
  // Suppress SSR to prevent hydration mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const dur = STAGE_MS[stage as 0 | 1 | 2 | 3];
    const t = setTimeout(() => {
      const next = (stage + 1) % 4;
      setStage(next);
      setKey((k) => k + 1);
    }, dur);
    return () => clearTimeout(t);
  }, [stage, mounted]);

  // Render nothing during SSR to prevent hydration mismatch
  if (!mounted) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Animated VynkCard creation workflow"
      className="relative mx-auto w-full max-w-[680px] lg:ml-auto"
    >
      <div className="relative overflow-hidden rounded-[32px] border border-border bg-card/90 shadow-[var(--shadow-elevated)] backdrop-blur-sm">
        {/* ambient glow */}
        <motion.div
          aria-hidden="true"
          animate={{ x: [-24, 18, -24], y: [-12, 14, -12], opacity: [0.25, 0.6, 0.25] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-10 -top-10 size-72 rounded-full bg-orange-400/20 blur-[60px]"
        />

        <div className="relative grid grid-cols-[64px_1fr]">
          {/* Left rail */}
          <div className="flex flex-col items-center border-r border-border bg-secondary/25 py-7">
            <ProgressRail stage={stage} />
          </div>

          {/* Main content */}
          <div className="relative flex min-h-[560px] flex-col overflow-hidden p-5 sm:p-6">
            <motion.div
              aria-hidden="true"
              key={`sweep-${stage}`}
              initial={{ x: "-130%", opacity: 0 }}
              animate={{ x: "240%", opacity: [0, 0.55, 0] }}
              transition={{ duration: 1.15, ease: "easeInOut" }}
              className="pointer-events-none absolute top-0 h-full w-16 -skew-x-12 bg-gradient-to-r from-transparent via-primary/10 to-transparent"
            />
            {/* Stage header */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`hdr-${stage}`}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.3 }}
                className="mb-5 flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-[10px] font-extrabold tracking-[0.24em] text-primary uppercase">
                    {STEP_TITLES[stage]}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">{STEP_DESCS[stage]}</p>
                </div>
                <motion.span
                  animate={{ opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-primary uppercase"
                >
                  <span className="size-1.5 rounded-full bg-primary" /> Live build
                </motion.span>
              </motion.div>
            </AnimatePresence>

            {/* Stage body — remounts on every stage change so animations restart */}
            <div className="flex-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`body-${key}`}
                  initial={{ opacity: 0, y: 18, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -18, scale: 0.96 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  {stage === 0 && <CreateStage />}
                  {stage === 1 && <AddDetailsStage />}
                  {stage === 2 && <CustomizeStage />}
                  {stage === 3 && <PublishStage />}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Stage progress bar */}
            <div className="mt-5 h-[3px] w-full overflow-hidden rounded-full bg-border">
              <motion.div
                key={`bar-${stage}`}
                className="h-full rounded-full bg-primary"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: STAGE_MS[stage as 0 | 1 | 2 | 3] / 1000, ease: "linear" }}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
