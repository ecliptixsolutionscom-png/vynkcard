import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import { getPublicCardUrl } from "@/lib/card.functions";

type CardSummary = {
  slug: string;
  title: string;
  status: string;
  publicUrl: string;
  createdAt: string | null;
  updatedAt: string | null;
};

function hasMysqlConfig() {
  const env =
    (globalThis as { __env__?: Record<string, string | undefined> }).__env__ ?? process.env;
  return Boolean(
    env["MYSQL_HOST"] && env["MYSQL_USER"] && env["MYSQL_PASSWORD"] && env["MYSQL_DATABASE"],
  );
}

export type DashboardResult =
  | { authenticated: false }
  | {
      authenticated: true;
      user: { name: string; email: string };
      cards: CardSummary[];
      metrics: {
        views: number;
        leads: number;
        whatsapp: number;
        phone: number;
        website: number;
        qr: number;
      };
      billing: {
        paid: boolean;
        amount: number | null;
        currency: string | null;
        purchasedAt: string | null;
      };
    };

export const getDashboardFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<DashboardResult> => {
    const token = getCookie("vynk_session");
    if (!token) return { authenticated: false };

    const { getSessionUser } = await import("@/lib/auth.server");
    const user = await getSessionUser(`vynk_session=${token}`);
    if (!user) return { authenticated: false };

    if (!hasMysqlConfig()) {
      const { getLocalCardsForUser } = await import("@/lib/local-public-cards.server");
      const cards = (await getLocalCardsForUser(user.id)).map((card) => ({
        slug: card.slug,
        title: card.title,
        status: card.status,
        publicUrl: getPublicCardUrl(card.slug),
        createdAt: card.config.settings.publishedAt ?? null,
        updatedAt: card.config.settings.publishedAt ?? null,
      }));
      return {
        authenticated: true,
        user: { name: user.name || user.email.split("@")[0] || "there", email: user.email },
        cards,
        metrics: { views: 0, leads: 0, whatsapp: 0, phone: 0, website: 0, qr: 0 },
        billing: { paid: false, amount: null, currency: null, purchasedAt: null },
      };
    }

    const { queryMysql, sql } = await import("@/lib/mysql.server");
    const cards = await queryMysql<{
      slug: string;
      title: string;
      status: string;
      created_at: string | null;
      updated_at: string | null;
    }>(`
      select slug, title, status, created_at, updated_at
      from cards
      where user_id = ${sql(user.id)}
      order by updated_at desc
    `);
    const [leadRow, eventRow, paymentRow] = await Promise.all([
      queryMysql<{ total: string }>(`
        select count(*) as total from leads where slug in (
          select slug from cards where user_id = ${sql(user.id)}
        )
      `),
      queryMysql<{ total: string }>(`
        select count(*) as total from analytics_events where slug in (
          select slug from cards where user_id = ${sql(user.id)}
        ) and event = 'view'
      `),
      queryMysql<{ amount: number; currency: string; created_at: string }>(`
        select amount, currency, created_at from payments
        where user_id = ${sql(user.id)} and status in ('paid', 'captured')
        order by created_at desc limit 1
      `),
    ]);

    const payment = paymentRow[0];
    return {
      authenticated: true,
      user: { name: user.name || user.email.split("@")[0] || "there", email: user.email },
      cards: cards.map((card) => ({
        slug: card.slug,
        title: card.title,
        status: card.status,
        publicUrl: getPublicCardUrl(card.slug),
        createdAt: card.created_at,
        updatedAt: card.updated_at,
      })),
      metrics: {
        views: Number(eventRow[0]?.total ?? 0),
        leads: Number(leadRow[0]?.total ?? 0),
        whatsapp: 0,
        phone: 0,
        website: 0,
        qr: 0,
      },
      billing: {
        paid: Boolean(payment),
        amount: payment?.amount ?? null,
        currency: payment?.currency ?? null,
        purchasedAt: payment?.created_at ?? null,
      },
    };
  },
);

// ─── deleteCardFn ────────────────────────────────────────────────────────────
//
// Deletes a card that belongs to the authenticated user.
//
// Security guarantees (server-side only — never trust the client):
//   1. Session cookie is read server-side via getCookie.
//   2. User identity is resolved from the session — never from client input.
//   3. Ownership is verified before deletion:
//      - Local mode:  card.userId === user.id  (enforced in deleteLocalCardForUser)
//      - MySQL mode:  WHERE slug = ? AND user_id = ?  (ownership in the query itself)
//   4. A missing card, unowned card, or unauthenticated request all return
//      { success: false } — never a partial delete or a thrown error.

export type DeleteCardResult =
  | { success: true }
  | { success: false; message: string };

const cardDetailsSchema = z.object({
  slug: z.string().min(1).max(96),
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().max(500),
  email: z.union([z.string().email().max(191), z.literal("")]),
  phone: z.string().trim().max(64),
  website: z.union([z.string().url().max(500), z.literal("")]),
});

export const getCardDetailsFn = createServerFn({ method: "POST" })
  .validator((raw) => z.object({ slug: z.string().min(1).max(96) }).parse(raw))
  .handler(async ({ data }) => {
    const token = getCookie("vynk_session");
    if (!token) return null;
    const { getSessionUser } = await import("@/lib/auth.server");
    const user = await getSessionUser(`vynk_session=${token}`);
    if (!user) return null;
    let business;
    if (hasMysqlConfig()) {
      const { queryMysql, sql } = await import("@/lib/mysql.server");
      const rows = await queryMysql<{ config: string }>(
        `select config from cards where slug = ${sql(data.slug)} and user_id = ${sql(user.id)} limit 1`,
      );
      if (rows[0]) business = (JSON.parse(rows[0].config) as import("@/components/vynkcard/types/card-config").CardConfig).business;
    } else {
      const { getLocalCardsForUser } = await import("@/lib/local-public-cards.server");
      business = (await getLocalCardsForUser(user.id)).find((card) => card.slug === data.slug)?.config.business;
    }
    if (!business) return null;
    return {
      slug: data.slug,
      name: business.name,
      description: business.description ?? "",
      email: business.email ?? "",
      phone: business.phone ?? "",
      website: business.website ?? "",
    };
  });

export const updateCardDetailsFn = createServerFn({ method: "POST" })
  .validator((raw) => cardDetailsSchema.parse(raw))
  .handler(async ({ data }) => {
    const token = getCookie("vynk_session");
    if (!token) return false;
    const { getSessionUser } = await import("@/lib/auth.server");
    const user = await getSessionUser(`vynk_session=${token}`);
    if (!user) return false;
    const { slug, ...details } = data;
    if (!hasMysqlConfig()) {
      const { updateLocalCardDetails } = await import("@/lib/local-public-cards.server");
      return updateLocalCardDetails(slug, user.id, details);
    }
    const { queryMysql, executeMysql, sql } = await import("@/lib/mysql.server");
    const rows = await queryMysql<{ config: string }>(
      `select config from cards where slug = ${sql(slug)} and user_id = ${sql(user.id)} limit 1`,
    );
    if (!rows[0]) return false;
    const config = JSON.parse(rows[0].config) as import("@/components/vynkcard/types/card-config").CardConfig;
    config.business = { ...config.business, ...details };
    await executeMysql(`update cards set title = ${sql(details.name)}, config = ${sql(JSON.stringify(config))}
      where slug = ${sql(slug)} and user_id = ${sql(user.id)}`);
    return true;
  });

export const deleteCardFn = createServerFn({ method: "POST" })
  .validator((raw) => z.object({ slug: z.string().min(1).max(96) }).parse(raw))
  .handler(async ({ data }): Promise<DeleteCardResult> => {
    // 1. Authenticate — read session server-side
    const token = getCookie("vynk_session");
    if (!token) return { success: false, message: "Not authenticated." };

    const { getSessionUser } = await import("@/lib/auth.server");
    const user = await getSessionUser(`vynk_session=${token}`);
    if (!user) return { success: false, message: "Not authenticated." };

    // 2. Local JSON mode — ownership verified inside deleteLocalCardForUser
    if (!hasMysqlConfig()) {
      const { deleteLocalCardForUser } = await import("@/lib/local-public-cards.server");
      const deleted = await deleteLocalCardForUser(data.slug, user.id);
      if (!deleted) {
        return { success: false, message: "Card not found or you do not own this card." };
      }
      return { success: true };
    }

    // 3. MySQL mode — ownership verified in the WHERE clause (slug AND user_id)
    const { queryMysql, executeMysql, sql } = await import("@/lib/mysql.server");

    // Confirm card exists and belongs to this user before deleting
    const rows = await queryMysql<{ id: string }>(
      `select id from cards
       where slug = ${sql(data.slug)} and user_id = ${sql(user.id)}
       limit 1`,
    );
    if (!rows[0]) {
      return { success: false, message: "Card not found or you do not own this card." };
    }

    const cardId = rows[0].id;

    // Hard delete — ownership already confirmed above
    await executeMysql(
      `delete from cards where id = ${sql(cardId)} and user_id = ${sql(user.id)}`,
    );

    return { success: true };
  });
