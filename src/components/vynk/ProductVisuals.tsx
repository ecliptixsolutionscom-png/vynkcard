import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BarChart3,
  BriefcaseBusiness,
  Globe2,
  Image,
  Mail,
  MessageCircle,
  Phone,
  QrCode,
  Share2,
  Sparkles,
  UserPlus,
} from "lucide-react";

const floatTransition = (delay = 0) => ({
  duration: 7,
  delay,
  repeat: Infinity,
  ease: "easeInOut" as const,
});

function QRPattern() {
  return (
    <div className="grid size-16 grid-cols-5 gap-1 rounded-2xl bg-white p-2 shadow-[var(--shadow-soft)]">
      {Array.from({ length: 25 }).map((_, i) => (
        <span
          key={i}
          className={
            [0, 1, 3, 4, 5, 9, 15, 16, 20, 21, 23, 24, 12, 18].includes(i)
              ? "rounded-[2px] bg-foreground"
              : "rounded-[2px] bg-primary/25"
          }
        />
      ))}
    </div>
  );
}

function FloatChip({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      animate={reduceMotion ? undefined : { y: [0, -12, 0], rotate: [0, 1.5, 0] }}
      transition={floatTransition(delay)}
      className={`absolute rounded-full border border-border bg-background/90 px-4 py-2 text-sm font-semibold shadow-[var(--shadow-soft)] backdrop-blur ${className}`}
    >
      {children}
    </motion.div>
  );
}

function MiniPanel({
  title,
  items,
  className = "",
  delay = 0,
}: {
  title: string;
  items: string[];
  className?: string;
  delay?: number;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
      transition={floatTransition(delay)}
      className={`absolute rounded-[26px] border border-border bg-card/80 p-4 shadow-[var(--shadow-glass)] backdrop-blur ${className}`}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">{title}</p>
      <div className="mt-3 grid gap-2">
        {items.map((item) => (
          <span key={item} className="rounded-full bg-secondary px-3 py-2 text-xs text-foreground">
            {item}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

export function VynkCardHeroVisual() {
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState(0);
  const stages = [
    ["Choosing a design", "templates"],
    ["Design selected", "selecting"],
    ["Building identity", "identity"],
    ["Connecting actions", "actions"],
    ["Adding content", "sections"],
    ["Adding services", "adding"],
    ["Organizing sections", "reorder"],
    ["Connecting actions", "connecting"],
    ["Generating QR", "qr"],
    ["Ready to share", "complete"],
  ] as const;
  const [status, view] = stages[stage];
  const isTemplate = view === "templates" || view === "selecting";
  const showActions = [
    "actions",
    "sections",
    "adding",
    "reorder",
    "connecting",
    "qr",
    "complete",
  ].includes(view);
  const showSections = ["sections", "adding", "reorder", "connecting", "qr", "complete"].includes(
    view,
  );
  const showGallery = ["adding", "reorder", "connecting", "qr", "complete"].includes(view);
  const showQR = view === "qr" || view === "complete";
  const sectionOrder = ["reorder", "connecting", "qr", "complete"].includes(view)
    ? ["About", "Portfolio", "Services", "Contact"]
    : ["About", "Services", "Portfolio", "Contact"];
  const designCards = [
    {
      name: "Health",
      image: "/projects/lifeline-engisurg.png",
      className: "left-0 top-20 w-[46%] -rotate-6",
    },
    {
      name: "Medical",
      image: "/projects/dr-alpesh-kavad.png",
      className: "right-0 top-14 w-[36%] rotate-6",
    },
    {
      name: "Wellness",
      image: "/projects/spinex.png",
      className: "bottom-20 left-8 w-[38%] rotate-3",
    },
  ];

  useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => setStage((value) => (value + 1) % stages.length), 1800);
    return () => window.clearInterval(timer);
  }, [reduceMotion, stages.length]);

  return (
    <div
      aria-label="Animated VynkCard product demo showing design selection, content blocks and a finished digital identity"
      className="relative mx-auto min-h-[560px] w-full max-w-[560px] overflow-x-clip px-2 py-8 sm:min-h-[620px] lg:min-h-[640px]"
    >
      <div
        className="absolute inset-8 rounded-full bg-primary/10 blur-[110px]"
        aria-hidden="true"
      />

      <div aria-hidden="true" className="absolute inset-0 hidden sm:block">
        {designCards.map((card, index) => (
          <motion.div
            key={card.name}
            animate={
              reduceMotion
                ? undefined
                : {
                    y: [0, index % 2 ? 12 : -12, 0],
                    x: [0, index === 1 ? -8 : 8, 0],
                    opacity: isTemplate ? [0.78, 1, 0.78] : [0.45, 0.65, 0.45],
                    scale: isTemplate ? [0.98, 1, 0.98] : 0.9,
                  }
            }
            transition={floatTransition(index * 0.45)}
            className={`absolute overflow-hidden rounded-[26px] border border-border bg-card/80 p-3 shadow-[var(--shadow-elevated)] backdrop-blur ${card.className}`}
          >
            <span className="absolute left-4 top-4 z-10 rounded-full bg-background/90 px-2.5 py-1 text-[9px] font-semibold tracking-[0.18em] text-primary uppercase">
              {card.name}
            </span>
            <img
              src={card.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full rounded-[18px] object-contain"
            />
          </motion.div>
        ))}
      </div>

      <motion.div
        aria-hidden="true"
        animate={
          reduceMotion
            ? undefined
            : {
                y: [0, -12, 0, 8, 0],
                scale: [1, 1.02, 1.035, 1.02, 1],
              }
        }
        transition={floatTransition(0)}
        className="relative z-10 mx-auto mt-10 w-[min(92vw,400px)] rounded-[38px] border border-primary/20 bg-card/92 p-4 shadow-[var(--shadow-elevated)] backdrop-blur-xl sm:mt-16 sm:p-5"
      >
        <div className="rounded-[30px] border border-border bg-background p-5 pb-7 sm:p-6 sm:pb-8">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-[0.24em] text-primary uppercase">
              VYNKCARD
            </span>
            <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              {view === "templates" ? "Templates" : view === "selecting" ? "Selecting" : "Selected"}
            </span>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {isTemplate ? (
              <motion.div
                key="templates"
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="mt-7"
              >
                <p className="text-lg font-semibold">Start with a ready-made design</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Choose a polished card, then make it yours.
                </p>
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {["Health", "Technology", "Wellness"].map((name, index) => (
                    <motion.span
                      key={name}
                      animate={
                        view === "selecting" && index === 1 && !reduceMotion
                          ? { scale: [1, 1.06, 1] }
                          : undefined
                      }
                      className="rounded-2xl border border-border bg-secondary/60 px-2 py-5 text-center text-xs font-semibold"
                    >
                      {name}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="identity"
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="mt-7 flex items-center gap-4"
              >
                <div className="grid size-20 place-items-center rounded-[26px] bg-[image:var(--gradient-brand)] text-2xl font-semibold text-primary-foreground">
                  ES
                </div>
                <div>
                  <h3 className="text-2xl font-semibold">Ecliptix Solutions</h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Technology & digital services
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {showActions && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="mt-6 grid grid-cols-2 gap-3"
              >
                {[
                  ["Call", Phone],
                  ["WhatsApp", MessageCircle],
                  ["Email", Mail],
                  ["Website", Globe2],
                ].map(([label, Icon], index) => (
                  <motion.span
                    key={label as string}
                    initial={reduceMotion ? false : { opacity: 0, y: 7 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: index * 0.1, ease: "easeOut" }}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-secondary/70 px-4 py-3 text-sm font-medium"
                  >
                    <Icon className="size-4 text-primary" />
                    {label as string}
                  </motion.span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence initial={false}>
            {showSections && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="mt-6 rounded-[24px] border border-border bg-secondary/45 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold">Card sections</p>
                  <motion.span
                    animate={
                      view === "adding" && !reduceMotion
                        ? {
                            color: [
                              "var(--color-primary)",
                              "var(--color-foreground)",
                              "var(--color-primary)",
                            ],
                          }
                        : undefined
                    }
                    transition={{ duration: 0.75 }}
                    className="whitespace-nowrap text-xs font-semibold text-primary"
                  >
                    {view === "adding" ? "Gallery added" : "+ Add Gallery"}
                  </motion.span>
                </div>
                <motion.div layout className="mt-4 grid gap-2 text-xs text-muted-foreground">
                  {[...sectionOrder, ...(showGallery ? ["Gallery"] : [])].map((item) => (
                    <motion.span
                      layout
                      key={item}
                      initial={reduceMotion ? false : { opacity: 0, y: 7 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.55, ease: "easeInOut" }}
                      className="rounded-full bg-background/80 px-3 py-2"
                    >
                      {item}
                    </motion.span>
                  ))}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          <AnimatePresence initial={false}>
            {showQR && (
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -7 }}
                className="mt-5 flex items-center justify-between rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3"
              >
                <span className="inline-flex items-center gap-2 text-sm font-semibold">
                  <QrCode className="size-4 text-primary" /> QR Ready
                </span>
                {view === "complete" && (
                  <span className="text-xs font-semibold text-primary">Finished card</span>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      <FloatChip className="right-4 top-8 z-30 text-primary sm:right-10" delay={0.2}>
        <Sparkles className="mr-2 inline size-4" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={status}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {status}
          </motion.span>
        </AnimatePresence>
      </FloatChip>
      {showQR && (
        <FloatChip className="bottom-16 left-3 z-30 sm:left-8" delay={0.7}>
          <QrCode className="mr-2 inline size-4 text-primary" /> QR Ready
        </FloatChip>
      )}
      {view === "complete" && (
        <FloatChip className="bottom-8 right-12 z-30 hidden sm:block" delay={1.1}>
          <UserPlus className="mr-2 inline size-4 text-primary" /> Finished card
        </FloatChip>
      )}

      <motion.div
        aria-hidden="true"
        animate={reduceMotion ? undefined : { y: [0, 16, 0], x: [0, -8, 0] }}
        transition={floatTransition(0.5)}
        className="absolute left-14 top-5 hidden md:block"
      >
        <QRPattern />
      </motion.div>
    </div>
  );
}

export function VynkCardIdentityVisual() {
  const reduceMotion = useReducedMotion();
  const panels = [
    { icon: BriefcaseBusiness, label: "Services" },
    { icon: Image, label: "Gallery" },
    { icon: QrCode, label: "QR" },
    { icon: MessageCircle, label: "Enquiry" },
    { icon: BarChart3, label: "Analytics" },
  ];

  return (
    <div
      aria-label="VynkCard ecosystem visual showing sections expanding beyond a contact card"
      className="relative min-h-[460px] overflow-hidden rounded-[36px] border border-border bg-card/35 p-6 shadow-[var(--shadow-glass)]"
    >
      <div className="absolute inset-0 halo opacity-80" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-[360px]">
        <motion.div
          animate={reduceMotion ? undefined : { y: [0, -10, 0] }}
          transition={floatTransition(0)}
          className="mx-auto rounded-[34px] border border-border bg-background/92 p-5 shadow-[var(--shadow-elevated)] backdrop-blur"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary">VYNKCARD</p>
          <h3 className="mt-4 text-3xl font-semibold leading-tight">More than contact details.</h3>
          <div className="mt-6 grid grid-cols-2 gap-2">
            {["Call", "WhatsApp", "Services", "Enquire"].map((item) => (
              <span
                key={item}
                className="rounded-full border border-border bg-secondary px-3 py-2 text-center text-sm"
              >
                {item}
              </span>
            ))}
          </div>
        </motion.div>

        <div className="mt-5 grid gap-3">
          {panels.map((panel, index) => (
            <motion.div
              key={panel.label}
              aria-hidden="true"
              animate={reduceMotion ? undefined : { x: index % 2 ? [0, 10, 0] : [0, -10, 0] }}
              transition={floatTransition(index * 0.18)}
              className="flex items-center justify-between rounded-2xl border border-border bg-background/80 px-4 py-3 shadow-[var(--shadow-soft)]"
            >
              <span className="inline-flex items-center gap-2 text-sm font-semibold">
                <panel.icon className="size-4 text-primary" />
                {panel.label}
              </span>
              <span className="h-1.5 w-16 rounded-full bg-primary/25" />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
