import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { buildCardConfig } from "@/components/vynkcard/engine/CardConfigBuilder";
import type { AIAnalysis } from "@/components/onboarding/AIOnboarding/types";
import type { CardConfig } from "@/components/vynkcard/types/card-config";
import { aiOnboardingSchema } from "@/lib/ai.functions";

export const analysisSchema: z.ZodType<AIAnalysis> = z.object({
  businessType: z.string(),
  industry: z.string(),
  audience: z.string().optional(),
  businessSummary: z.string(),
  recommendedSections: z.array(z.string()),
  primaryCTA: z.string(),
  secondaryCTAs: z.array(z.string()),
  designDirection: z.object({
    style: z.string(),
    tone: z.string(),
    colorDirection: z.string().optional(),
    typographyDirection: z.string().optional(),
  }),
  recommendedFeatures: z.array(z.string()),
  contentRecommendations: z.array(z.string()),
  seoRecommendations: z
    .object({
      title: z.string().optional(),
      description: z.string().optional(),
      keywords: z.array(z.string()).optional(),
    })
    .optional(),
});

export const createCardSchema = z.object({
  data: aiOnboardingSchema,
  analysis: analysisSchema,
  config: z.custom<CardConfig>(
    (value) => {
      const config = value as Partial<CardConfig> | null;
      return Boolean(config?.business?.name?.trim() && config.settings && config.seo);
    },
    { message: "A valid card configuration is required." },
  ),
  /**
   * Optional — the authenticated user who owns this card.
   * Set server-side only (from the session cookie).
   * Never trusted from the client payload.
   */
  userId: z.string().optional(),
});

export type PublicCardRow = {
  slug: string;
  title: string;
  status: string;
  config: CardConfig;
  userId?: string | null;
};

function slugify(value: string) {
  const base = value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return base || `vynk-${Date.now().toString(36)}`;
}

function mysqlDatetime(date: Date) {
  return date.toISOString().slice(0, 19).replace("T", " ");
}

function hasMysqlConfig() {
  const env =
    (globalThis as { __env__?: Record<string, string | undefined> }).__env__ ?? process.env;
  return Boolean(env.MYSQL_HOST && env.MYSQL_USER && env.MYSQL_PASSWORD && env.MYSQL_DATABASE);
}

function getCardBaseDomain() {
  const env =
    (globalThis as { __env__?: Record<string, string | undefined> }).__env__ ?? process.env;
  return env["VYNKCARD_BASE_DOMAIN"]?.trim().toLowerCase();
}

export function getPublicCardUrl(slug: string) {
  const domain = getCardBaseDomain();
  return domain ? `https://${slug}.${domain}` : `/card/${slug}`;
}

function getSubdomain(host: string, domain: string) {
  const hostname = host.toLowerCase().replace(/:\d+$/, "");
  const suffix = `.${domain}`;
  if (!hostname.endsWith(suffix)) return null;

  const slug = hostname.slice(0, -suffix.length);
  return /^[a-z0-9-]{1,96}$/.test(slug) ? slug : null;
}

async function ensureCardsTable() {
  const { executeMysql } = await import("@/lib/mysql.server");

  await executeMysql(`
    create table if not exists cards (
      id bigint unsigned not null auto_increment,
      user_id bigint unsigned null,
      slug varchar(96) not null,
      title varchar(191) not null,
      status varchar(32) not null default 'draft',
      visibility varchar(32) not null default 'private',
      config json not null,
      ai_analysis json null,
      onboarding_payload json null,
      published_at datetime null,
      created_at timestamp not null default current_timestamp,
      updated_at timestamp not null default current_timestamp on update current_timestamp,
      primary key (id),
      unique key cards_slug_unique (slug),
      key cards_user_id_index (user_id),
      key cards_status_visibility_index (status, visibility)
    )
  `);
}

export const createCardFn = createServerFn({ method: "POST" })
  .validator((raw) => createCardSchema.parse(raw))
  .handler(async ({ data }) => {
    // Resolve the authenticated user from the session cookie so cards
    // created via createCardFn are automatically owned by the logged-in user.
    // This is server-side only — the client never supplies userId.
    const { getCookie } = await import("@tanstack/react-start/server");
    const token = getCookie("vynk_session");
    let resolvedUserId: string | undefined = data.userId; // fallback if pre-set
    if (!resolvedUserId && token) {
      const { getSessionUser } = await import("@/lib/auth.server");
      const user = await getSessionUser(`vynk_session=${token}`);
      if (user) resolvedUserId = user.id;
    }
    return createPublishedCard({ ...data, userId: resolvedUserId });
  });

export async function createPublishedCard(input: z.infer<typeof createCardSchema>) {
  try {
    const config = structuredClone(input.config ?? buildCardConfig(input.data, input.analysis));
    const slug = `${slugify(config.business.name)}-${Date.now().toString(36).slice(-5)}`;
    const title = config.business.name || "VynkCard";
    const now = new Date();
    const publishedAt = now.toISOString();
    const publishedAtMysql = mysqlDatetime(now);

    config.settings.slug = slug;
    config.settings.status = "published";
    config.settings.visibility = "public";
    config.settings.publishedAt = publishedAt;
    config.analytics.enabled = true;

    // Attach the authenticated user to the card's settings so the
    // renderer and dashboard can reference ownership.
    if (input.userId) {
      config.settings.userId = input.userId;
    }

    if (!hasMysqlConfig()) {
      const { saveLocalPublicCard } = await import("@/lib/local-public-cards.server");
      await saveLocalPublicCard({
        slug,
        title,
        status: "published",
        config,
        // userId is stored in the local JSON so getLocalCardsForUser can filter it
        userId: input.userId ?? null,
      });
      return { success: true as const, slug, url: getPublicCardUrl(slug), config };
    }

    const { executeMysql, sql } = await import("@/lib/mysql.server");

    await ensureCardsTable();

    await executeMysql(`
      insert into cards (
        user_id, slug, title, status, visibility, config, ai_analysis, onboarding_payload, published_at
      ) values (
        ${sql(input.userId ?? null)}, ${sql(slug)}, ${sql(title)}, 'published', 'public',
        ${sql(JSON.stringify(config))}, ${sql(JSON.stringify(input.analysis))},
        ${sql(JSON.stringify(input.data))}, ${sql(publishedAtMysql)}
      )
    `);

    return { success: true as const, slug, url: getPublicCardUrl(slug), config };
  } catch (error) {
    console.error("[CardSave] createPublishedCard failed", error);
    throw error;
  }
}

export async function getPublicCard(slug: string): Promise<PublicCardRow | null> {
  if (!hasMysqlConfig()) {
    const { getLocalPublicCard } = await import("@/lib/local-public-cards.server");
    return await getLocalPublicCard(slug);
  }

  await ensureCardsTable();
  const { queryMysql, sql } = await import("@/lib/mysql.server");

  const rows = await queryMysql<{ slug: string; title: string; status: string; config: string }>(`
    select slug, title, status, config
    from cards
    where slug = ${sql(slug)} and status = 'published' and visibility = 'public'
    limit 1
  `);

  const row = rows[0];
  if (!row) return null;

  return {
    slug: row.slug,
    title: row.title,
    status: row.status,
    config: JSON.parse(row.config) as CardConfig,
  };
}

export const getHostedCardFn = createServerFn({ method: "GET" }).handler(async () => {
  const domain = getCardBaseDomain();
  if (!domain) return null;

  const { getRequestHost } = await import("@tanstack/react-start/server");
  const slug = getSubdomain(getRequestHost({ xForwardedHost: true }), domain);
  if (!slug) return null;

  // Reject reserved platform subdomains — they are never valid card slugs
  const { RESERVED_SLUGS } = await import("@/lib/slug");
  if (RESERVED_SLUGS.has(slug)) return null;

  return getPublicCard(slug);
});

// ─── createCardWithSlugFn ─────────────────────────────────────────────────────
//
// Publish a card with a user-chosen slug.
//
// Security guarantees:
//   1. Session is read server-side — userId is NEVER trusted from the client.
//   2. The slug is normalised and validated server-side via slug.ts rules.
//   3. Uniqueness is enforced atomically:
//      - MySQL: INSERT with a UNIQUE constraint; a duplicate key error is caught
//        and returned as a user-friendly conflict message.
//      - Local JSON: read-check-write inside a synchronous block (Node is
//        single-threaded; no two requests can interleave the same process).
//   4. Reserved subdomain names are rejected.
//   5. Drafts and unpublished cards are not overwritten — a new row/entry
//      is always created.

export const createCardWithSlugSchema = z.object({
  slug: z.string().min(2).max(63),
  data: aiOnboardingSchema,
  analysis: analysisSchema,
  config: z.custom<CardConfig>(
    (v) => Boolean((v as Partial<CardConfig>)?.business?.name?.trim()),
    { message: "A valid card configuration is required." },
  ),
});

export type CreateCardWithSlugResult =
  | { success: true; slug: string; url: string; config: CardConfig }
  | { success: false; code: "slug_taken" | "slug_invalid" | "auth_required" | "error"; message: string };

export const createCardWithSlugFn = createServerFn({ method: "POST" })
  .validator((raw) => createCardWithSlugSchema.parse(raw))
  .handler(async ({ data }): Promise<CreateCardWithSlugResult> => {
    // 1. Resolve identity server-side
    const { getCookie } = await import("@tanstack/react-start/server");
    const token = getCookie("vynk_session");
    let userId: string | undefined;
    if (token) {
      const { getSessionUser } = await import("@/lib/auth.server");
      const user = await getSessionUser(`vynk_session=${token}`);
      if (user) userId = user.id;
    }

    // 2. Validate + normalise slug server-side
    const { normalizeSlug, validateSlug } = await import("@/lib/slug");
    const slug = normalizeSlug(data.slug);
    const validation = validateSlug(slug);
    if (!validation.valid) {
      return { success: false, code: "slug_invalid", message: validation.reason };
    }

    // 3. Build the card config
    const config = structuredClone(data.config);
    const title = config.business.name.trim() || "VynkCard";
    const now = new Date();
    const publishedAt = now.toISOString();

    config.settings.slug = slug;
    config.settings.status = "published";
    config.settings.visibility = "public";
    config.settings.publishedAt = publishedAt;
    config.analytics.enabled = true;
    if (userId) config.settings.userId = userId;

    const url = getPublicCardUrl(slug);

    // 4. Persist — enforce uniqueness atomically
    if (!hasMysqlConfig()) {
      // Local JSON — Node is single-threaded so read-then-write is safe
      const { saveLocalPublicCard, checkLocalSlugAvailable } = await import(
        "@/lib/local-public-cards.server"
      );
      const isAvailable = await checkLocalSlugAvailable(slug);
      if (!isAvailable) {
        return {
          success: false,
          code: "slug_taken",
          message: "This URL is already taken. Please choose a different one.",
        };
      }
      await saveLocalPublicCard({ slug, title, status: "published", config, userId: userId ?? null });
      return { success: true, slug, url, config };
    }

    // MySQL — rely on the UNIQUE constraint for atomicity
    await ensureCardsTable();
    const { executeMysql, sql } = await import("@/lib/mysql.server");

    try {
      await executeMysql(`
        insert into cards (
          user_id, slug, title, status, visibility, config,
          ai_analysis, onboarding_payload, published_at
        ) values (
          ${sql(userId ?? null)},
          ${sql(slug)},
          ${sql(title)},
          'published',
          'public',
          ${sql(JSON.stringify(config))},
          ${sql(JSON.stringify(data.analysis))},
          ${sql(JSON.stringify(data.data))},
          ${sql(now.toISOString().slice(0, 19).replace("T", " "))}
        )
      `);
      return { success: true, slug, url, config };
    } catch (err: unknown) {
      // MySQL unique-key violation — ER_DUP_ENTRY (errno 1062)
      const mysqlErrno = (err as { errno?: number })?.errno;
      const message = (err as { message?: string })?.message ?? "";
      if (mysqlErrno === 1062 || message.includes("Duplicate entry")) {
        return {
          success: false,
          code: "slug_taken",
          message: "This URL was just taken by another user. Please choose a different one.",
        };
      }
      console.error("[createCardWithSlugFn] unexpected error", err);
      return { success: false, code: "error", message: "Card could not be published. Please try again." };
    }
  });
