// ============================================================
// VynkCard — Canonical CardRenderer  (Phase 2)
//
// ONE renderer for both /create preview and /card/:slug.
// Reads ONLY from CardConfig — no hardcoded business data.
//
// Section dispatch order: driven by config.sections sorted by
// section.order, filtered to enabled + valid-data.
//
// Architecture rules:
//  • No fake data / placeholders pretending to be real info
//  • Conditional rendering — never render empty sections
//  • preview=true disables unsafe side-effects (analytics, lead)
//  • Dark-mode colours come from the chosen color theme
// ============================================================

import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Download,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Share2,
  Star,
  Twitter,
  UserPlus,
  Youtube,
  Facebook,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import { getCardColorTheme } from "@/lib/card-color-themes";
import { cn } from "@/lib/utils";
import type {
  CardAction,
  CardActions,
  CardAssetItem,
  CardAssetRef,
  CardConfig,
  CardTestimonial,
  WorkingHours,
} from "@/components/vynkcard/types/card-config";

// ─── CSS variable helpers ────────────────────────────────────

// These helpers keep JSX concise; all colours flow from CSS vars.
const cv = {
  primary: "var(--vc-primary)",
  secondary: "var(--vc-secondary)",
  bg: "var(--vc-bg)",
  surface: "var(--vc-surface)",
  text: "var(--vc-text)",
  muted: "var(--vc-muted)",
  border: "var(--vc-border)",
};

// ─── Section label helper ─────────────────────────────────────

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-widest" style={{ color: cv.primary }}>
      {children}
    </p>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="mt-2 text-2xl font-semibold leading-snug md:text-3xl" style={{ color: cv.text }}>
      {children}
    </h2>
  );
}

// ─── Image with graceful fallback ────────────────────────────

function AssetImage({
  asset,
  className,
  fallback,
}: {
  asset?: CardAssetRef | CardAssetItem;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [asset?.url]);

  if (!asset?.url || failed) {
    return fallback ? <>{fallback}</> : null;
  }

  return (
    <img
      src={asset.url}
      alt={asset.alt ?? ""}
      className={className}
      onError={() => setFailed(true)}
      loading="lazy"
    />
  );
}

// ─── Initials bubble ─────────────────────────────────────────

function Initials({ name, large = false }: { name: string; large?: boolean }) {
  const chars = name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-2xl font-bold text-white",
        large ? "size-28 text-4xl" : "size-14 text-xl",
      )}
      style={{ background: cv.primary }}
    >
      {chars || "V"}
    </div>
  );
}

// ─── Star rating ─────────────────────────────────────────────

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          className="size-3.5"
          fill={i < rating ? cv.primary : "none"}
          style={{ color: cv.primary }}
        />
      ))}
    </div>
  );
}

// ─── Action helpers ───────────────────────────────────────────

function actionHref(type: CardActions["primaryCTA"]["type"], value?: string): string | undefined {
  if (!value) return undefined;
  if (type === "call") return `tel:${value}`;
  if (type === "whatsapp") return `https://wa.me/${value.replace(/\D/g, "")}`;
  if (type === "email") return `mailto:${value}`;
  return value; // website, maps, booking, custom — pass through as-is
}

function PrimaryButton({
  label,
  type,
  value,
}: {
  label: string;
  type: CardActions["primaryCTA"]["type"];
  value?: string;
}) {
  const href = actionHref(type, value);
  const cls =
    "inline-flex min-h-11 items-center justify-center rounded-2xl px-5 text-sm font-semibold text-white transition hover:opacity-90 shadow-lg";
  const style = { background: cv.primary, boxShadow: `0 16px 36px -16px ${cv.primary}` };
  if (!href) return null;
  return (
    <a
      href={href}
      className={cls}
      style={style}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel="noreferrer"
    >
      {label}
    </a>
  );
}

function OutlineButton({
  label,
  type,
  value,
}: {
  label: string;
  type: CardActions["primaryCTA"]["type"];
  value?: string;
}) {
  const href = actionHref(type, value);
  const cls =
    "inline-flex min-h-11 items-center justify-center rounded-2xl border px-5 text-sm font-semibold transition hover:opacity-80";
  const style = { borderColor: cv.border, color: cv.text, background: cv.surface };
  if (!href) return null;
  return (
    <a
      href={href}
      className={cls}
      style={style}
      target={href.startsWith("http") ? "_blank" : undefined}
      rel="noreferrer"
    >
      {label}
    </a>
  );
}

function IconAction({
  icon,
  action,
  type,
  label,
}: {
  icon: React.ReactNode;
  action?: CardAction;
  type: CardActions["primaryCTA"]["type"];
  label?: string;
}) {
  if (!action?.enabled || !action.value) return null;
  const href = actionHref(type, action.value);
  return (
    <a
      href={href}
      target={type === "website" || type === "maps" ? "_blank" : undefined}
      rel="noreferrer"
      aria-label={label ?? action.label ?? type}
      className="flex size-11 items-center justify-center rounded-2xl border transition hover:opacity-80"
      style={{ borderColor: cv.border, color: cv.text, background: cv.surface }}
    >
      {icon}
    </a>
  );
}

// ─── Analytics beacon ─────────────────────────────────────────

function trackEvent(event: string, slug?: string, metadata?: Record<string, unknown>) {
  if (typeof window === "undefined" || !slug) return;
  const body = JSON.stringify({ slug, event, metadata });
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/track-card", new Blob([body], { type: "application/json" }));
    return;
  }
  void fetch("/api/track-card", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: true,
  });
}

// ─── VCard builder ────────────────────────────────────────────

function esc(v?: string) {
  return (v ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/[,;]/g, (c) => `\\${c}`);
}

function buildVcard(c: CardConfig) {
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `FN:${esc(c.business.owner || c.business.name)}`,
    `ORG:${esc(c.business.name)}`,
    c.business.designation ? `TITLE:${esc(c.business.designation)}` : "",
    c.business.phone ? `TEL;TYPE=CELL:${esc(c.business.phone)}` : "",
    c.business.email ? `EMAIL:${esc(c.business.email)}` : "",
    c.business.website ? `URL:${esc(c.business.website)}` : "",
    c.business.location?.address
      ? `ADR;TYPE=WORK:;;${esc(c.business.location.address)};${esc(c.business.location.city)};${esc(c.business.location.state)};;${esc(c.business.location.country)}`
      : "",
    "END:VCARD",
  ]
    .filter(Boolean)
    .join("\n");
}

// ─── Working hours formatter ──────────────────────────────────

const DAY_LABELS: Record<keyof Omit<WorkingHours, "note">, string> = {
  monday: "Mon",
  tuesday: "Tue",
  wednesday: "Wed",
  thursday: "Thu",
  friday: "Fri",
  saturday: "Sat",
  sunday: "Sun",
};

function fmt12(time?: string) {
  if (!time) return "";
  const [h, m] = time.split(":").map(Number);
  const period = h >= 12 ? "PM" : "AM";
  const hour = h % 12 || 12;
  return m === 0 ? `${hour} ${period}` : `${hour}:${String(m).padStart(2, "0")} ${period}`;
}

// ─── Social icon map ─────────────────────────────────────────

function SocialLink({ platform, url }: { platform: string; url: string }) {
  const icons: Record<string, React.ReactNode> = {
    instagram: <Instagram className="size-4" />,
    facebook: <Facebook className="size-4" />,
    linkedin: <Linkedin className="size-4" />,
    youtube: <Youtube className="size-4" />,
    x: <Twitter className="size-4" />,
    pinterest: <Globe className="size-4" />,
    threads: <MessageCircle className="size-4" />,
    telegram: <MessageCircle className="size-4" />,
  };
  const icon = icons[platform] ?? <Globe className="size-4" />;
  const label = platform.charAt(0).toUpperCase() + platform.slice(1);
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      className="flex size-10 items-center justify-center rounded-xl border transition hover:opacity-80"
      style={{ borderColor: cv.border, color: cv.text, background: cv.surface }}
    >
      {icon}
    </a>
  );
}

// ─── Card surface wrapper ─────────────────────────────────────

function Card({
  className,
  children,
  style,
}: {
  className?: string;
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={cn("rounded-3xl border p-5 shadow-[var(--shadow-glass)]", className)}
      style={{ borderColor: cv.border, background: cv.surface, ...style }}
    >
      {children}
    </div>
  );
}

// ─── Section wrapper ──────────────────────────────────────────

function Section({
  id,
  children,
  className,
}: {
  id?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn("py-8 first:pt-0", className)}>
      {children}
    </section>
  );
}

// ═══════════════════════════════════════════════════════════
// SECTION COMPONENTS
// ═══════════════════════════════════════════════════════════

// ─── Hero ─────────────────────────────────────────────────────

function HeroSection({ config }: { config: CardConfig }) {
  const { business, branding, actions } = config;
  const location = [business.location?.city, business.location?.state, business.location?.country]
    .filter(Boolean)
    .join(", ");

  const hasLogo = Boolean(branding.logo?.url);
  const hasProfile = Boolean(branding.profilePhoto?.url);

  return (
    <section className="relative overflow-hidden" style={{ background: cv.bg }}>
      {/* Background mesh */}
      <div className="mesh-bg pointer-events-none absolute inset-0 opacity-60" />
      <div className="grid-lines pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(65%_50%_at_50%_0%,black,transparent)]" />

      <div className="relative mx-auto grid max-w-5xl gap-8 px-5 py-10 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-16">
        {/* Left — identity */}
        <div>
          <p
            className="text-xs font-semibold uppercase tracking-widest"
            style={{ color: cv.primary }}
          >
            {business.businessType || business.industry || "VynkCard"}
          </p>
          <h1
            className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl"
            style={{ color: cv.text }}
          >
            {business.name}
          </h1>
          {business.owner && business.owner !== business.name ? (
            <p className="mt-1.5 text-base font-medium" style={{ color: cv.muted }}>
              {business.owner}
              {business.designation ? ` · ${business.designation}` : ""}
            </p>
          ) : business.designation ? (
            <p className="mt-1.5 text-base" style={{ color: cv.muted }}>
              {business.designation}
            </p>
          ) : null}
          {business.summary || business.description ? (
            <p className="mt-4 max-w-xl text-base leading-7" style={{ color: cv.muted }}>
              {business.summary || business.description}
            </p>
          ) : null}

          {/* CTAs */}
          <div className="mt-6 flex flex-wrap gap-3">
            <PrimaryButton {...actions.primaryCTA} />
            {actions.secondaryCTAs.slice(0, 2).map((cta) => (
              <OutlineButton key={cta.label} {...cta} />
            ))}
          </div>

          {/* Quick contact icons */}
          <div className="mt-5 flex flex-wrap gap-2">
            <IconAction icon={<Phone className="size-4" />} action={actions.call} type="call" />
            <IconAction
              icon={<MessageCircle className="size-4" />}
              action={actions.whatsapp}
              type="whatsapp"
            />
            <IconAction icon={<Mail className="size-4" />} action={actions.email} type="email" />
            <IconAction
              icon={<Globe className="size-4" />}
              action={actions.website}
              type="website"
            />
            <IconAction icon={<MapPin className="size-4" />} action={actions.maps} type="maps" />
          </div>

          {location ? (
            <p className="mt-3 flex items-center gap-1.5 text-sm" style={{ color: cv.muted }}>
              <MapPin className="size-3.5 shrink-0" style={{ color: cv.primary }} />
              {location}
            </p>
          ) : null}
        </div>

        {/* Right — visual */}
        <div
          className="overflow-hidden rounded-3xl border p-4 backdrop-blur-xl"
          style={{ borderColor: cv.border, background: `${cv.surface}cc` }}
        >
          {hasProfile || hasLogo ? (
            <figure>
              <AssetImage
                asset={branding.profilePhoto?.url ? branding.profilePhoto : branding.logo}
                className={cn(
                  "block w-full rounded-2xl",
                  hasProfile ? "aspect-[4/3] object-cover" : "aspect-[4/3] object-contain p-6",
                )}
                fallback={
                  <div
                    className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl"
                    style={{ background: `${cv.primary}18` }}
                  >
                    <Initials name={business.name} large />
                  </div>
                }
              />
              <figcaption className="mt-4">
                <p className="text-lg font-semibold" style={{ color: cv.text }}>
                  {business.owner || business.name}
                </p>
                {business.designation ? (
                  <p className="text-sm" style={{ color: cv.muted }}>
                    {business.designation}
                  </p>
                ) : null}
              </figcaption>
            </figure>
          ) : (
            <div
              className="flex aspect-[4/3] w-full items-center justify-center rounded-2xl"
              style={{ background: `${cv.primary}18` }}
            >
              <Initials name={business.name} large />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── Stats ────────────────────────────────────────────────────

interface StatItem {
  value: string;
  label: string;
}

function hasStats(config: CardConfig): StatItem[] {
  const stats: StatItem[] = [];
  if (config.business.yearsInBusiness) {
    stats.push({ value: `${config.business.yearsInBusiness}+`, label: "Years in Business" });
  }
  // Pull any section.data.stats injected by the AI or builder
  const sec = config.sections.find((s) => s.id === "stats");
  if (sec?.data?.items && Array.isArray(sec.data.items)) {
    return sec.data.items as StatItem[];
  }
  return stats;
}

function StatsSection({ config }: { config: CardConfig }) {
  const stats = hasStats(config);
  if (!stats.length) return null;
  return (
    <Section id="stats">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="text-center">
            <p className="text-3xl font-bold" style={{ color: cv.primary }}>
              {stat.value}
            </p>
            <p className="mt-1 text-sm" style={{ color: cv.muted }}>
              {stat.label}
            </p>
          </Card>
        ))}
      </div>
    </Section>
  );
}

// ─── About ────────────────────────────────────────────────────

function AboutSection({ config }: { config: CardConfig }) {
  const { business } = config;
  const hasContent =
    business.description || business.mission || business.vision || business.targetAudience;
  if (!hasContent) return null;

  return (
    <Section id="about">
      <SectionLabel>About</SectionLabel>
      <SectionHeading>
        {business.summary ? business.summary : `About ${business.name}`}
      </SectionHeading>
      {business.description ? (
        <p className="mt-4 max-w-3xl text-base leading-7" style={{ color: cv.muted }}>
          {business.description}
        </p>
      ) : null}
      {business.mission || business.vision ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {business.mission ? (
            <Card>
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: cv.primary }}
              >
                Mission
              </p>
              <p className="mt-2 text-sm leading-6" style={{ color: cv.muted }}>
                {business.mission}
              </p>
            </Card>
          ) : null}
          {business.vision ? (
            <Card>
              <p
                className="text-xs font-semibold uppercase tracking-widest"
                style={{ color: cv.primary }}
              >
                Vision
              </p>
              <p className="mt-2 text-sm leading-6" style={{ color: cv.muted }}>
                {business.vision}
              </p>
            </Card>
          ) : null}
        </div>
      ) : null}
      {business.targetAudience ? (
        <p className="mt-4 text-sm" style={{ color: cv.muted }}>
          <span className="font-semibold" style={{ color: cv.text }}>
            Who we serve:{" "}
          </span>
          {business.targetAudience}
        </p>
      ) : null}
    </Section>
  );
}

// ─── Services ─────────────────────────────────────────────────

function ServicesSection({ config }: { config: CardConfig }) {
  const items = config.assets.services;
  if (!items.length) return null;
  return (
    <Section id="services">
      <SectionLabel>Services</SectionLabel>
      <SectionHeading>What we offer</SectionHeading>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id ?? item.title} className="flex flex-col">
            {item.url ? (
              <AssetImage
                asset={item}
                className="mb-4 aspect-video w-full rounded-xl object-cover"
                fallback={
                  <div
                    className="mb-4 flex aspect-video w-full items-center justify-center rounded-xl"
                    style={{ background: `${cv.primary}12` }}
                  >
                    <BriefcaseBusiness
                      className="size-7 opacity-40"
                      style={{ color: cv.primary }}
                    />
                  </div>
                }
              />
            ) : (
              <BriefcaseBusiness className="mb-3 size-5" style={{ color: cv.primary }} />
            )}
            <h3 className="font-semibold" style={{ color: cv.text }}>
              {item.title}
            </h3>
            {item.description ? (
              <p className="mt-2 flex-1 text-sm leading-6" style={{ color: cv.muted }}>
                {item.description}
              </p>
            ) : null}
            {item.price ? (
              <p className="mt-3 text-sm font-semibold" style={{ color: cv.primary }}>
                {item.price}
              </p>
            ) : null}
          </Card>
        ))}
      </div>
    </Section>
  );
}

// ─── Products ─────────────────────────────────────────────────

function ProductsSection({ config }: { config: CardConfig }) {
  const items = config.assets.products;
  if (!items.length) return null;
  return (
    <Section id="products">
      <SectionLabel>Products</SectionLabel>
      <SectionHeading>Our Products</SectionHeading>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id ?? item.title} className="flex flex-col">
            {item.url ? (
              <AssetImage
                asset={item}
                className="mb-4 aspect-square w-full rounded-xl object-cover"
                fallback={
                  <div
                    className="mb-4 flex aspect-square w-full items-center justify-center rounded-xl"
                    style={{ background: `${cv.primary}12` }}
                  >
                    <BriefcaseBusiness
                      className="size-7 opacity-40"
                      style={{ color: cv.primary }}
                    />
                  </div>
                }
              />
            ) : null}
            <h3 className="font-semibold" style={{ color: cv.text }}>
              {item.title}
            </h3>
            {item.description ? (
              <p className="mt-2 flex-1 text-sm leading-6" style={{ color: cv.muted }}>
                {item.description}
              </p>
            ) : null}
            {item.price ? (
              <p className="mt-3 text-sm font-semibold" style={{ color: cv.primary }}>
                {item.price}
              </p>
            ) : null}
          </Card>
        ))}
      </div>
    </Section>
  );
}

// ─── Portfolio ────────────────────────────────────────────────

function PortfolioSection({ config }: { config: CardConfig }) {
  const items = config.assets.portfolio;
  if (!items.length) return null;
  return (
    <Section id="portfolio">
      <SectionLabel>Portfolio</SectionLabel>
      <SectionHeading>Selected Work</SectionHeading>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.id ?? item.title} className="flex flex-col">
            {item.url ? (
              <AssetImage
                asset={item}
                className="mb-4 aspect-video w-full rounded-xl object-cover"
                fallback={
                  <div
                    className="mb-4 flex aspect-video w-full items-center justify-center rounded-xl"
                    style={{ background: `${cv.primary}12` }}
                  >
                    <ImageIcon className="size-7 opacity-40" style={{ color: cv.primary }} />
                  </div>
                }
              />
            ) : (
              <div
                className="mb-4 flex aspect-video w-full items-center justify-center rounded-xl"
                style={{ background: `${cv.primary}12` }}
              >
                <ImageIcon className="size-7 opacity-40" style={{ color: cv.primary }} />
              </div>
            )}
            <h3 className="font-semibold" style={{ color: cv.text }}>
              {item.title}
            </h3>
            {item.description ? (
              <p className="mt-2 flex-1 text-sm leading-6" style={{ color: cv.muted }}>
                {item.description}
              </p>
            ) : null}
            {item.link ? (
              <a
                href={item.link}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium"
                style={{ color: cv.primary }}
              >
                View Project <ExternalLink className="size-3.5" />
              </a>
            ) : null}
          </Card>
        ))}
      </div>
    </Section>
  );
}

// ─── Gallery ──────────────────────────────────────────────────

function GallerySection({ config }: { config: CardConfig }) {
  const items = config.assets.gallery.filter((g) => g.url);
  // Show gallery section even without images if captions are present
  const allItems = config.assets.gallery;
  if (!allItems.length) return null;

  return (
    <Section id="gallery">
      <SectionLabel>Gallery</SectionLabel>
      <SectionHeading>Selected Work</SectionHeading>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {allItems.map((item, i) => (
          <figure
            key={item.id ?? i}
            className="overflow-hidden rounded-2xl border"
            style={{ borderColor: cv.border }}
          >
            {item.url ? (
              <AssetImage
                asset={item}
                className="aspect-square w-full object-cover"
                fallback={
                  <div
                    className="flex aspect-square w-full items-center justify-center"
                    style={{ background: `${cv.primary}12` }}
                  >
                    <ImageIcon className="size-6 opacity-30" style={{ color: cv.primary }} />
                  </div>
                }
              />
            ) : (
              <div
                className="flex aspect-square w-full items-center justify-center"
                style={{ background: `${cv.primary}12` }}
              >
                <ImageIcon className="size-6 opacity-30" style={{ color: cv.primary }} />
              </div>
            )}
            {item.caption ? (
              <figcaption
                className="px-2 py-1.5 text-xs font-medium"
                style={{ color: cv.muted, background: cv.surface }}
              >
                {item.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>
    </Section>
  );
}

// ─── Why Choose Us ────────────────────────────────────────────

function WhyChooseUsSection({ config }: { config: CardConfig }) {
  const sec = config.sections.find((s) => s.id === "why-choose-us");
  const items = sec?.data?.items as Array<{ title: string; body: string }> | undefined;
  if (!items?.length) return null;

  return (
    <Section id="why-choose-us">
      <SectionLabel>Why choose us</SectionLabel>
      <SectionHeading>Why brands choose {config.business.name}</SectionHeading>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Card key={item.title}>
            <CheckCircle2 className="mb-3 size-5" style={{ color: cv.primary }} />
            <h3 className="font-semibold" style={{ color: cv.text }}>
              {item.title}
            </h3>
            <p className="mt-2 text-sm leading-6" style={{ color: cv.muted }}>
              {item.body}
            </p>
          </Card>
        ))}
      </div>
    </Section>
  );
}

// ─── Credentials ──────────────────────────────────────────────

function CredentialsSection({ config }: { config: CardConfig }) {
  const sec = config.sections.find((s) => s.id === "credentials");
  const items = sec?.data?.items as Array<{ title: string; subtitle?: string }> | undefined;
  if (!items?.length) return null;

  return (
    <Section id="credentials">
      <SectionLabel>Credentials</SectionLabel>
      <SectionHeading>Certificates &amp; achievements</SectionHeading>
      <div className="mt-6 flex flex-wrap gap-3">
        {items.map((item) => (
          <Card
            key={item.title}
            className="flex items-start gap-3"
            style={{ background: cv.surface }}
          >
            <Award className="mt-0.5 size-5 shrink-0" style={{ color: cv.primary }} />
            <div>
              <p className="font-semibold" style={{ color: cv.text }}>
                {item.title}
              </p>
              {item.subtitle ? (
                <p className="mt-0.5 text-xs" style={{ color: cv.muted }}>
                  {item.subtitle}
                </p>
              ) : null}
            </div>
          </Card>
        ))}
      </div>
    </Section>
  );
}

// ─── Industries ───────────────────────────────────────────────

function IndustriesSection({ config }: { config: CardConfig }) {
  const sec = config.sections.find((s) => s.id === "industries");
  const items = sec?.data?.items as string[] | undefined;
  if (!items?.length) return null;

  return (
    <Section id="industries">
      <SectionLabel>Industries</SectionLabel>
      <SectionHeading>Who we work with</SectionHeading>
      <div className="mt-5 flex flex-wrap gap-2">
        {items.map((industry) => (
          <span
            key={industry}
            className="rounded-full border px-3 py-1 text-sm font-medium"
            style={{ borderColor: cv.border, color: cv.text, background: cv.surface }}
          >
            {industry}
          </span>
        ))}
      </div>
    </Section>
  );
}

// ─── Testimonials ─────────────────────────────────────────────

function TestimonialsSection({ config }: { config: CardConfig }) {
  const items: CardTestimonial[] = config.assets.testimonials ?? [];
  if (!items.length) return null;

  const sorted = [...items].sort((a, b) => a.order - b.order);

  return (
    <Section id="testimonials">
      <SectionLabel>Testimonials</SectionLabel>
      <SectionHeading>What our clients say</SectionHeading>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((t) => (
          <Card key={t.id} className="flex flex-col">
            {t.rating ? <StarRating rating={t.rating} /> : null}
            <blockquote className="mt-3 flex-1 text-sm leading-6" style={{ color: cv.muted }}>
              &ldquo;{t.testimonial}&rdquo;
            </blockquote>
            <footer className="mt-4 flex items-center gap-3">
              <Initials name={t.customerName} />
              <div>
                <p className="text-sm font-semibold" style={{ color: cv.text }}>
                  {t.customerName}
                </p>
                {t.designation ? (
                  <p className="text-xs" style={{ color: cv.muted }}>
                    {t.designation}
                  </p>
                ) : null}
              </div>
            </footer>
          </Card>
        ))}
      </div>
    </Section>
  );
}

// ─── Location + Working Hours + Map ──────────────────────────

function LocationSection({ config }: { config: CardConfig }) {
  const loc = config.business.location;
  const hasAddress = Boolean(loc?.address || loc?.city);
  const hours = loc?.workingHours;
  const hasHours = Boolean(hours);
  const hasMap = Boolean(loc?.mapsUrl);

  if (!hasAddress && !hasHours && !hasMap) return null;

  const fullAddress = [loc?.address, loc?.city, loc?.state, loc?.postalCode, loc?.country]
    .filter(Boolean)
    .join(", ");

  const dayKeys = Object.keys(DAY_LABELS) as Array<keyof typeof DAY_LABELS>;

  return (
    <Section id="location">
      <SectionLabel>Locations</SectionLabel>
      <SectionHeading>Office &amp; working hours</SectionHeading>

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        {hasAddress ? (
          <Card className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <Building2 className="mt-0.5 size-5 shrink-0" style={{ color: cv.primary }} />
              <div>
                <p className="font-semibold" style={{ color: cv.text }}>
                  {config.business.name}
                </p>
                <p className="mt-1 text-sm leading-6" style={{ color: cv.muted }}>
                  {fullAddress}
                </p>
              </div>
            </div>

            {config.business.phone ? (
              <div className="flex items-center gap-3">
                <Phone className="size-4 shrink-0" style={{ color: cv.primary }} />
                <a
                  href={`tel:${config.business.phone}`}
                  className="text-sm font-medium"
                  style={{ color: cv.text }}
                >
                  {config.business.phone}
                </a>
              </div>
            ) : null}
            {config.business.email ? (
              <div className="flex items-center gap-3">
                <Mail className="size-4 shrink-0" style={{ color: cv.primary }} />
                <a
                  href={`mailto:${config.business.email}`}
                  className="text-sm font-medium"
                  style={{ color: cv.text }}
                >
                  {config.business.email}
                </a>
              </div>
            ) : null}

            {hasMap ? (
              <a
                href={loc!.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-2 rounded-2xl border px-4 py-2 text-sm font-semibold transition hover:opacity-80 w-fit"
                style={{ borderColor: cv.border, color: cv.text, background: cv.surface }}
              >
                <MapPin className="size-4" style={{ color: cv.primary }} />
                Get Directions
              </a>
            ) : null}
          </Card>
        ) : null}

        {hasHours ? (
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Clock className="size-4" style={{ color: cv.primary }} />
              <span className="font-semibold" style={{ color: cv.text }}>
                Working Hours
              </span>
            </div>
            <dl className="space-y-2">
              {dayKeys.map((day) => {
                const entry = hours![day];
                if (!entry) return null;
                return (
                  <div key={day} className="flex items-center justify-between text-sm">
                    <dt className="font-medium" style={{ color: cv.text }}>
                      {DAY_LABELS[day]}
                    </dt>
                    <dd style={{ color: entry.closed ? cv.muted : cv.primary }}>
                      {entry.closed ? "Closed" : `${fmt12(entry.open)} – ${fmt12(entry.close)}`}
                    </dd>
                  </div>
                );
              })}
            </dl>
            {hours?.note ? (
              <p className="mt-4 text-xs leading-5" style={{ color: cv.muted }}>
                {hours.note}
              </p>
            ) : null}
          </Card>
        ) : null}
      </div>
    </Section>
  );
}

// ─── Enquiry form ─────────────────────────────────────────────

function EnquirySection({
  config,
  preview,
  onSubmit,
  status,
}: {
  config: CardConfig;
  preview: boolean;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  status: "idle" | "sending" | "sent" | "error";
}) {
  if (preview) return null;

  return (
    <Section id="enquiry">
      <SectionLabel>Enquiry</SectionLabel>
      <SectionHeading>Request a quote</SectionHeading>
      <p className="mt-2 text-sm" style={{ color: cv.muted }}>
        Share your requirement and our team will respond shortly.
      </p>

      <Card className="mt-6">
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={onSubmit}>
          <input
            name="name"
            required
            placeholder="Your name"
            className="min-h-11 rounded-2xl border bg-transparent px-4 text-sm outline-none focus:border-[var(--vc-primary)]"
            style={{ borderColor: cv.border, color: cv.text }}
          />
          <input
            name="phone"
            required
            placeholder="Phone number"
            className="min-h-11 rounded-2xl border bg-transparent px-4 text-sm outline-none focus:border-[var(--vc-primary)]"
            style={{ borderColor: cv.border, color: cv.text }}
          />
          <input
            name="email"
            type="email"
            placeholder="Email (optional)"
            className="min-h-11 rounded-2xl border bg-transparent px-4 text-sm outline-none focus:border-[var(--vc-primary)] sm:col-span-2"
            style={{ borderColor: cv.border, color: cv.text }}
          />
          <textarea
            name="message"
            required
            rows={3}
            placeholder="Describe your requirement…"
            className="min-h-24 rounded-2xl border bg-transparent px-4 py-3 text-sm outline-none resize-none focus:border-[var(--vc-primary)] sm:col-span-2"
            style={{ borderColor: cv.border, color: cv.text }}
          />
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
            <button
              type="submit"
              disabled={status === "sending"}
              className="inline-flex min-h-11 items-center justify-center rounded-2xl px-5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
              style={{ background: cv.primary }}
            >
              {status === "sending" ? "Sending…" : "Submit Enquiry"}
            </button>
            {status === "sent" ? (
              <span className="text-sm font-medium" style={{ color: cv.primary }}>
                ✓ Enquiry sent. We'll be in touch shortly.
              </span>
            ) : null}
            {status === "error" ? (
              <span className="text-sm font-medium text-red-600">
                Could not send enquiry. Please try again.
              </span>
            ) : null}
          </div>
        </form>
      </Card>
    </Section>
  );
}

// ─── Documents / Downloads ───────────────────────────────────

function DocumentsSection({ config }: { config: CardConfig }) {
  const items = config.assets.documents.filter((d) => d.title);
  if (!items.length) return null;

  return (
    <Section id="downloads">
      <SectionLabel>Downloads</SectionLabel>
      <SectionHeading>Documents &amp; Resources</SectionHeading>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map((doc) => (
          <Card key={doc.id ?? doc.title} className="flex items-center gap-4">
            <div
              className="flex size-10 shrink-0 items-center justify-center rounded-xl"
              style={{ background: `${cv.primary}18` }}
            >
              <BookOpen className="size-5" style={{ color: cv.primary }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate font-medium text-sm" style={{ color: cv.text }}>
                {doc.title}
              </p>
              {doc.alt && doc.alt !== doc.title ? (
                <p className="text-xs truncate" style={{ color: cv.muted }}>
                  {doc.alt}
                </p>
              ) : null}
            </div>
            {doc.url ? (
              <a
                href={doc.url}
                target="_blank"
                rel="noreferrer"
                download
                aria-label={`Download ${doc.title}`}
                className="flex size-9 shrink-0 items-center justify-center rounded-xl border transition hover:opacity-80"
                style={{ borderColor: cv.border, color: cv.text }}
              >
                <Download className="size-4" />
              </a>
            ) : null}
          </Card>
        ))}
      </div>
    </Section>
  );
}

// ─── QR / Share ───────────────────────────────────────────────

function QrShareSection({
  config,
  publicUrl,
  vcardHref,
  vcardFile,
  onShare,
  preview,
}: {
  config: CardConfig;
  publicUrl: string;
  vcardHref: string;
  vcardFile: string;
  onShare: () => void;
  preview: boolean;
}) {
  const qrUrl = publicUrl
    ? `https://quickchart.io/qr?size=180&margin=1&text=${encodeURIComponent(publicUrl)}`
    : "";

  const social = config.business.social;
  const socialEntries = social ? Object.entries(social).filter(([, v]) => Boolean(v)) : [];

  return (
    <Section id="qr-share">
      <Card className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <p className="text-lg font-semibold" style={{ color: cv.text }}>
            Connect with {config.business.name}
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <PrimaryButton {...config.actions.primaryCTA} />
            {!preview ? (
              <a
                href={vcardHref}
                download={vcardFile}
                className="inline-flex min-h-11 items-center gap-2 rounded-2xl border px-4 text-sm font-semibold transition hover:opacity-80"
                style={{ borderColor: cv.border, color: cv.text, background: cv.surface }}
              >
                <UserPlus className="size-4" />
                Save Contact
              </a>
            ) : null}
            <button
              type="button"
              onClick={onShare}
              className="inline-flex min-h-11 items-center gap-2 rounded-2xl border px-4 text-sm font-semibold transition hover:opacity-80"
              style={{ borderColor: cv.border, color: cv.text, background: cv.surface }}
            >
              <Share2 className="size-4" />
              Share
            </button>
          </div>

          {/* Social links */}
          {socialEntries.length ? (
            <div className="mt-5 flex flex-wrap gap-2">
              {socialEntries.map(([platform, url]) => (
                <SocialLink key={platform} platform={platform} url={url as string} />
              ))}
            </div>
          ) : null}

          {preview ? (
            <p className="mt-3 text-xs" style={{ color: cv.muted }}>
              vCard download is available after publishing.
            </p>
          ) : null}
        </div>

        {qrUrl && !preview ? (
          <div
            className="rounded-2xl border p-3 text-center"
            style={{ borderColor: cv.border, background: "#ffffff" }}
          >
            <img src={qrUrl} alt={`QR code for ${config.business.name}`} className="size-36" />
            <p className="mt-2 text-xs text-slate-600">Scan to open card</p>
          </div>
        ) : null}
      </Card>
    </Section>
  );
}

// ─── Footer ───────────────────────────────────────────────────

function FooterSection({ config }: { config: CardConfig }) {
  return (
    <footer className="border-t px-5 py-6" style={{ borderColor: cv.border, background: cv.bg }}>
      <div
        className="mx-auto max-w-5xl flex flex-wrap items-center justify-between gap-3 text-xs"
        style={{ color: cv.muted }}
      >
        <span>
          <span className="font-semibold" style={{ color: cv.text }}>
            {config.business.name}
          </span>
          {config.settings.slug ? ` · /card/${config.settings.slug}` : ""}
        </span>
        <span className="flex items-center gap-1">
          <UserPlus className="size-3.5" />
          Powered by{" "}
          <a href="/" className="font-semibold hover:underline ml-1" style={{ color: cv.primary }}>
            VynkCard
          </a>
        </span>
      </div>
    </footer>
  );
}

// ─── Mobile sticky action bar ─────────────────────────────────

function MobileStickyBar({ config }: { config: CardConfig }) {
  const { actions } = config;
  const buttons: Array<{ href: string; icon: React.ReactNode; label: string }> = [];

  if (actions.call?.enabled && actions.call.value) {
    buttons.push({
      href: `tel:${actions.call.value}`,
      icon: <Phone className="size-5" />,
      label: "Call",
    });
  }
  if (actions.whatsapp?.enabled && actions.whatsapp.value) {
    buttons.push({
      href: `https://wa.me/${actions.whatsapp.value.replace(/\D/g, "")}`,
      icon: <MessageCircle className="size-5" />,
      label: "WhatsApp",
    });
  }
  if (actions.email?.enabled && actions.email.value) {
    buttons.push({
      href: `mailto:${actions.email.value}`,
      icon: <Mail className="size-5" />,
      label: "Email",
    });
  }

  if (!buttons.length) return null;

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-50 border-t md:hidden"
      style={{ borderColor: cv.border, background: `${cv.bg}f0`, backdropFilter: "blur(12px)" }}
    >
      <nav
        className="mx-auto flex max-w-lg divide-x"
        style={{ borderColor: cv.border }}
        aria-label="Quick actions"
      >
        {buttons.map((btn) => (
          <a
            key={btn.label}
            href={btn.href}
            target={btn.href.startsWith("http") ? "_blank" : undefined}
            rel="noreferrer"
            className="flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition hover:opacity-70"
            style={{ color: cv.text, borderColor: cv.border }}
          >
            <span style={{ color: cv.primary }}>{btn.icon}</span>
            {btn.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SECTION REGISTRY & DISPATCH
// ═══════════════════════════════════════════════════════════

// Maps section IDs to the check+render function.
// render() is called only when the section is enabled in config.sections.
type SectionDef = {
  ids: string[];
  render: (props: {
    config: CardConfig;
    preview: boolean;
    publicUrl: string;
    vcardHref: string;
    vcardFile: string;
    onShare: () => void;
    onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
    leadStatus: "idle" | "sending" | "sent" | "error";
  }) => React.ReactNode;
};

function buildSectionRegistry(config: CardConfig): SectionDef[] {
  return [
    // Stats — from section.data.items or from yearsInBusiness
    {
      ids: ["stats"],
      render: ({ config: c }) => <StatsSection config={c} />,
    },
    // About
    {
      ids: ["about"],
      render: ({ config: c }) => <AboutSection config={c} />,
    },
    // Services
    {
      ids: ["services"],
      render: ({ config: c }) => (c.assets.services.length ? <ServicesSection config={c} /> : null),
    },
    // Products
    {
      ids: ["products"],
      render: ({ config: c }) => (c.assets.products.length ? <ProductsSection config={c} /> : null),
    },
    // Portfolio
    {
      ids: ["portfolio"],
      render: ({ config: c }) =>
        c.assets.portfolio.length ? <PortfolioSection config={c} /> : null,
    },
    // Gallery
    {
      ids: ["gallery"],
      render: ({ config: c }) => (c.assets.gallery.length ? <GallerySection config={c} /> : null),
    },
    // Why Choose Us
    {
      ids: ["why-choose-us"],
      render: ({ config: c }) => <WhyChooseUsSection config={c} />,
    },
    // Credentials
    {
      ids: ["credentials"],
      render: ({ config: c }) => <CredentialsSection config={c} />,
    },
    // Industries
    {
      ids: ["industries"],
      render: ({ config: c }) => <IndustriesSection config={c} />,
    },
    // Testimonials
    {
      ids: ["testimonials"],
      render: ({ config: c }) =>
        (c.assets.testimonials?.length ?? 0) > 0 ? <TestimonialsSection config={c} /> : null,
    },
    // Location + Working Hours + Map
    {
      ids: ["location"],
      render: ({ config: c }) => <LocationSection config={c} />,
    },
    // Enquiry form
    {
      ids: ["enquiry", "enquiry-form", "contact", "leads"],
      render: ({ config: c, preview, onSubmit, leadStatus }) => (
        <EnquirySection config={c} preview={preview} onSubmit={onSubmit} status={leadStatus} />
      ),
    },
    // Documents
    {
      ids: ["downloads", "documents"],
      render: ({ config: c }) =>
        c.assets.documents.filter((d) => d.title).length ? <DocumentsSection config={c} /> : null,
    },
    // QR / Share (always rendered as the final content section)
    {
      ids: ["qr-share", "share"],
      render: ({ config: c, publicUrl, vcardHref, vcardFile, onShare, preview }) => (
        <QrShareSection
          config={c}
          publicUrl={publicUrl}
          vcardHref={vcardHref}
          vcardFile={vcardFile}
          onShare={onShare}
          preview={preview}
        />
      ),
    },
  ];
}

// ═══════════════════════════════════════════════════════════
// CANONICAL CARD RENDERER
// ═══════════════════════════════════════════════════════════

export function CardRenderer({
  config,
  preview = false,
}: {
  config: CardConfig;
  preview?: boolean;
}) {
  const colorTheme = getCardColorTheme(config.theme.colorScheme);
  const primaryColor = config.branding.primaryColor || colorTheme.colors[0];
  const secondaryColor = config.branding.secondaryColor || colorTheme.colors[1];

  const slug = config.settings.slug;

  const publicUrl = useMemo(() => {
    if (typeof window === "undefined") return slug ? `/card/${slug}` : "";
    return window.location.href;
  }, [slug]);

  const vcardHref = useMemo(
    () => `data:text/vcard;charset=utf-8,${encodeURIComponent(buildVcard(config))}`,

    [config],
  );
  const vcardFile = `${(slug || config.business.name || "vynkcard")
    .replace(/[^a-z0-9-]+/gi, "-")
    .toLowerCase()}.vcf`;

  const [leadStatus, setLeadStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  // Analytics — only on published card view, not preview
  useEffect(() => {
    if (!preview && slug) trackEvent("view", slug);
  }, [preview, slug]);

  const handleShare = async () => {
    if (slug) trackEvent("share", slug);
    if (navigator.share) {
      await navigator.share({
        title: config.seo.title || config.business.name,
        text: config.seo.description || config.business.summary || config.business.description,
        url: publicUrl,
      });
      return;
    }
    await navigator.clipboard?.writeText(publicUrl);
  };

  const handleLeadSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLeadStatus("sending");
    const form = new FormData(event.currentTarget);
    const payload = {
      slug,
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      phone: String(form.get("phone") ?? ""),
      message: String(form.get("message") ?? ""),
      source: "card",
    };
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("failed");
      if (event.target instanceof HTMLFormElement) event.target.reset();
      if (slug) trackEvent("lead_submit", slug);
      setLeadStatus("sent");
    } catch {
      setLeadStatus("error");
    }
  };

  // ── Section ordering ──
  // Build enabled section ID set sorted by config.sections[].order
  const orderedSectionIds = useMemo(() => {
    return config.sections
      .filter((s) => s.enabled)
      .sort((a, b) => a.order - b.order)
      .map((s) => s.id);
  }, [config.sections]);

  const registry = useMemo(() => buildSectionRegistry(config), [config]);

  // Theme CSS variables — applied via inline style on the root article
  const themeVars = {
    "--vc-primary": primaryColor,
    "--vc-secondary": secondaryColor,
    "--vc-bg": colorTheme.background,
    "--vc-surface": colorTheme.surface,
    "--vc-text": colorTheme.text,
    "--vc-muted": colorTheme.muted,
    "--vc-border": colorTheme.border,
    // backward-compat aliases used by older CSS
    "--card-primary": primaryColor,
    "--card-secondary": secondaryColor,
    "--card-background": colorTheme.background,
    "--card-surface": colorTheme.surface,
    "--card-text": colorTheme.text,
    "--card-muted": colorTheme.muted,
    "--card-border": colorTheme.border,
  } as React.CSSProperties;

  const renderProps = {
    config,
    preview,
    publicUrl,
    vcardHref,
    vcardFile,
    onShare: () => void handleShare(),
    onSubmit: handleLeadSubmit,
    leadStatus,
  };

  // Track which section def IDs have already been rendered (prevent duplicates
  // if the same logical section appears under multiple aliases in config.sections)
  const renderedDefIndexes = new Set<number>();

  return (
    <article
      className="min-h-screen"
      style={{ ...themeVars, background: colorTheme.background, color: colorTheme.text }}
    >
      {/* Hero is always first regardless of config order */}
      <HeroSection config={config} />

      {/* Body content: ordered sections */}
      <div
        className="mx-auto max-w-5xl px-5"
        style={{ paddingBottom: preview ? "2rem" : "6rem" /* space for mobile bar */ }}
      >
        {orderedSectionIds
          .filter((id) => id !== "hero" && id !== "footer")
          .map((id) => {
            const defIndex = registry.findIndex((def) => def.ids.includes(id));
            if (defIndex === -1) return null;
            if (renderedDefIndexes.has(defIndex)) return null;
            renderedDefIndexes.add(defIndex);
            const rendered = registry[defIndex].render(renderProps);
            if (!rendered) return null;
            return <div key={id}>{rendered}</div>;
          })}
      </div>

      {/* Footer */}
      <FooterSection config={config} />

      {/* Mobile sticky action bar — hidden on desktop, hidden in preview */}
      {!preview ? <MobileStickyBar config={config} /> : null}
    </article>
  );
}
