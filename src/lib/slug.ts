/**
 * VynkCard — Slug utilities
 *
 * Centralised slug generation, validation, and availability checking.
 * Every slug becomes a subdomain on vynkcard.com, so the rules here
 * match what DNS / TLS / the application will actually accept.
 *
 * All slug operations are server-side only.
 * Never trust a client-supplied slug without running it through
 * normalizeSlug() + validateSlug() on the server.
 */

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// ─── Reserved names ───────────────────────────────────────────
// These strings may not be used as card slugs because they conflict
// with system subdomains, well-known routes, or DNS conventions.

export const RESERVED_SLUGS = new Set([
  "www",
  "api",
  "admin",
  "auth",
  "login",
  "logout",
  "signup",
  "register",
  "dashboard",
  "app",
  "support",
  "help",
  "docs",
  "blog",
  "status",
  "static",
  "assets",
  "cdn",
  "media",
  "mail",
  "email",
  "ftp",
  "smtp",
  "pop",
  "imap",
  "localhost",
  "test",
  "dev",
  "staging",
  "production",
  "preview",
  "demo",
  "sandbox",
  "internal",
  "corp",
  "portal",
  "console",
  "panel",
  "manage",
  "management",
  "account",
  "accounts",
  "billing",
  "payment",
  "payments",
  "shop",
  "store",
  "checkout",
  "vynkcard",
  "vynk",
  "ecliptix",
]);

// ─── Normalise ────────────────────────────────────────────────

/**
 * Convert any string to a slug-safe value.
 *
 * - Lowercase
 * - Strip leading/trailing whitespace
 * - Replace anything that is not a-z, 0-9, or hyphen with a hyphen
 * - Collapse consecutive hyphens into one
 * - Remove leading and trailing hyphens
 * - Truncate to 63 characters (DNS label limit)
 */
export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // strip diacritics
    .replace(/[^a-z0-9]+/g, "-")     // non-alphanum → hyphen
    .replace(/-+/g, "-")             // collapse runs
    .replace(/^-+|-+$/g, "")         // strip leading/trailing
    .slice(0, 63);
}

/**
 * Derive a suggested slug from a business or card name.
 * Unlike normalizeSlug this does NOT append a random suffix —
 * the user can edit it before publishing.
 */
export function suggestSlug(name: string): string {
  return normalizeSlug(name);
}

// ─── Validate ─────────────────────────────────────────────────

export type SlugValidationResult =
  | { valid: true }
  | { valid: false; reason: string };

/**
 * Validate a slug against all rules.
 * Returns { valid: true } or { valid: false, reason: "..." }.
 */
export function validateSlug(slug: string): SlugValidationResult {
  if (!slug || typeof slug !== "string") {
    return { valid: false, reason: "Slug is required." };
  }

  const norm = normalizeSlug(slug);

  if (norm !== slug) {
    return {
      valid: false,
      reason: `Slug contains unsupported characters. Did you mean "${norm}"?`,
    };
  }

  if (norm.length < 2) {
    return { valid: false, reason: "Slug must be at least 2 characters." };
  }

  if (norm.length > 63) {
    return { valid: false, reason: "Slug must be 63 characters or fewer." };
  }

  if (RESERVED_SLUGS.has(norm)) {
    return { valid: false, reason: `"${norm}" is a reserved name and cannot be used.` };
  }

  // Must start and end with alphanumeric (DNS rule)
  if (!/^[a-z0-9]/.test(norm) || !/[a-z0-9]$/.test(norm)) {
    return { valid: false, reason: "Slug must start and end with a letter or number." };
  }

  return { valid: true };
}

// ─── Availability server function ─────────────────────────────

export type SlugAvailabilityResult =
  | { available: true; slug: string }
  | { available: false; slug: string; reason: string };

function hasMysqlConfig() {
  const env =
    (globalThis as { __env__?: Record<string, string | undefined> }).__env__ ?? process.env;
  return Boolean(
    env["MYSQL_HOST"] && env["MYSQL_USER"] && env["MYSQL_PASSWORD"] && env["MYSQL_DATABASE"],
  );
}

export const checkSlugAvailabilityFn = createServerFn({ method: "POST" })
  .validator((raw) => z.object({ slug: z.string().min(1).max(96) }).parse(raw))
  .handler(async ({ data }): Promise<SlugAvailabilityResult> => {
    const normalized = normalizeSlug(data.slug);

    // Validate shape first
    const validation = validateSlug(normalized);
    if (!validation.valid) {
      return { available: false, slug: normalized, reason: validation.reason };
    }

    // Check persistence layer
    if (!hasMysqlConfig()) {
      // Delegate to local-public-cards.server which checks BOTH user cards AND seed cards
      const { checkLocalSlugAvailable } = await import("@/lib/local-public-cards.server");
      const available = await checkLocalSlugAvailable(normalized);
      if (!available) {
        return {
          available: false,
          slug: normalized,
          reason: "This URL is already taken. Please choose a different one.",
        };
      }
      return { available: true, slug: normalized };
    }

    // MySQL mode — query the cards table
    const { queryMysql, sql } = await import("@/lib/mysql.server");
    const rows = await queryMysql<{ slug: string }>(
      `select slug from cards where slug = ${sql(normalized)} limit 1`,
    );
    if (rows.length > 0) {
      return {
        available: false,
        slug: normalized,
        reason: "This URL is already taken. Please choose a different one.",
      };
    }

    return { available: true, slug: normalized };
  });

// ─── Public URL helper ────────────────────────────────────────

/**
 * Return the canonical public URL for a published card.
 * When VYNKCARD_BASE_DOMAIN is set, the URL is a subdomain.
 * Otherwise falls back to /card/:slug for local development.
 */
export function getCardPublicUrl(slug: string): string {
  const env =
    (globalThis as { __env__?: Record<string, string | undefined> }).__env__ ?? process.env;
  const domain = env["VYNKCARD_BASE_DOMAIN"]?.trim().toLowerCase();
  return domain ? `https://${slug}.${domain}` : `/card/${slug}`;
}

// ─── Card head metadata helper ────────────────────────────────────────────────

/**
 * Build the complete <head> meta array for a public VynkCard page.
 *
 * - og:image is always an absolute HTTPS URL (required by social crawlers)
 * - og:image:width/height are included for richer social previews
 * - canonical uses the subdomain URL when the domain is configured
 */
export function buildCardHeadMeta(
  card: { slug: string; title: string; config: {
    seo?: { title?: string; description?: string };
    business?: { name?: string; summary?: string; description?: string };
    assets?: unknown;
  }},
  appUrl?: string,
) {
  const cfg = card.config;
  const businessName = cfg.business?.name || card.title || "VynkCard";
  const title = cfg.seo?.title || businessName;
  const description =
    cfg.seo?.description ||
    cfg.business?.summary ||
    cfg.business?.description ||
    `${businessName} — digital business card powered by VynkCard.`;

  // Canonical URL
  const env =
    (globalThis as { __env__?: Record<string, string | undefined> }).__env__ ?? process.env;
  const domain = env["VYNKCARD_BASE_DOMAIN"]?.trim().toLowerCase();
  const canonicalUrl = domain
    ? `https://${card.slug}.${domain}`
    : `/card/${card.slug}`;

  // og:image — must be absolute
  const baseUrl =
    appUrl ||
    env["APP_URL"]?.trim() ||
    (domain ? `https://${domain}` : "http://localhost:8080");
  const logoUrl =
    (cfg.assets as { logo?: { url?: string } } | undefined)?.logo?.url;
  // Logo URLs from the asset store are already absolute (data: or https:)
  // Reject blob: URLs — they are temporary browser object URLs that do not
  // exist on the server and cannot be resolved by social crawlers.
  const validLogoUrl =
    logoUrl && !logoUrl.startsWith("blob:") ? logoUrl : undefined;
  const ogImage = validLogoUrl || `${baseUrl}/vynk-logo-transparent.png`;
  // Ensure og:image is absolute
  const ogImageAbsolute = ogImage.startsWith("http") || ogImage.startsWith("data:")
    ? ogImage
    : `${baseUrl}${ogImage.startsWith("/") ? "" : "/"}${ogImage}`;

  return {
    meta: [
      { title: `${title} | VynkCard` },
      { name: "description", content: description },
      { property: "og:type", content: "profile" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: canonicalUrl },
      { property: "og:image", content: ogImageAbsolute },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:site_name", content: "VynkCard" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: ogImageAbsolute },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
  };
}
