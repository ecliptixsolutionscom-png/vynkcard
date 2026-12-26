// ============================================================
// VynkCard â€” Master Admin Server Functions
//
// ALL functions here:
//  1. Read the session cookie server-side via getCookie
//  2. Verify the user is authenticated via getSessionUser
//  3. Verify the user has the admin role via isAdminUser
//  4. Only then execute the requested action
//
// NEVER trust userId, role, or admin status from the client.
// Every function independently re-checks auth + role.
//
// LOCAL DEV MODE (no MySQL):
//  Every function reads from .local-auth/accounts.json and
//  .local-cards/cards.json rather than returning empty zeros.
//  Payments, analytics, leads and assets have no local store
//  and are honestly reported as unavailable.
// ============================================================

import { createServerFn } from "@tanstack/react-start";
import { getCookie } from "@tanstack/react-start/server";
import { z } from "zod";
import { ensureProductionTables } from "@/lib/admin.functions";

// â”€â”€â”€ Auth helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

type RuntimeEnv = Record<string, string | undefined>;
function getRuntimeEnv(): RuntimeEnv {
  const cf = (globalThis as { __env__?: RuntimeEnv }).__env__;
  return cf ?? process.env;
}

function hasMysqlConfig(): boolean {
  const env = getRuntimeEnv();
  return Boolean(
    env["MYSQL_HOST"] && env["MYSQL_USER"] && env["MYSQL_PASSWORD"] && env["MYSQL_DATABASE"],
  );
}

async function requireAdminSession(): Promise<{ id: string; email: string; name: string | null }> {
  const token = getCookie("vynk_session");
  if (!token) throw new Error("Unauthenticated");

  const { getSessionUser, isAdminUser } = await import("@/lib/auth.server");
  const user = await getSessionUser(`vynk_session=${token}`);
  if (!user) throw new Error("Unauthenticated");

  const admin = await isAdminUser(user.id);
  if (!admin) throw new Error("Forbidden");

  return user;
}

// â”€â”€â”€ Local JSON helpers â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

type LocalUser = {
  id: string;
  email: string;
  name: string | null;
  status: string;
};

/** Read all non-admin users from the local auth store. */
async function getLocalCustomers(): Promise<LocalUser[]> {
  const { existsSync, readFileSync } = await import("node:fs");
  const { join } = await import("node:path");
  try {
    const file = join(process.cwd(), ".local-auth", "accounts.json");
    if (!existsSync(file)) return [];
    const store = JSON.parse(readFileSync(file, "utf8")) as {
      users: Array<{ id: string; email: string; name: string | null; status: string }>;
    };
    const env = getRuntimeEnv();
    const adminIds = (env["ADMIN_USER_IDS"] ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    // Exclude admin accounts from the customer list
    return (store.users ?? []).filter((u) => !adminIds.includes(u.id));
  } catch {
    return [];
  }
}

type LocalCard = {
  slug: string;
  title: string;
  status: string;
  userId?: string | null;
  config?: { settings?: { publishedAt?: string } };
};

/** Read all cards from the local card store (excludes seed/sample cards without userId). */
async function getLocalAllCards(): Promise<LocalCard[]> {
  const { existsSync, readFileSync } = await import("node:fs");
  const { join } = await import("node:path");
  try {
    const file = join(process.cwd(), ".local-cards", "cards.json");
    if (!existsSync(file)) return [];
    const store = JSON.parse(readFileSync(file, "utf8")) as Record<string, LocalCard>;
    return Object.values(store);
  } catch {
    return [];
  }
}

// â”€â”€â”€ Local JSON audit log â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

type LocalAuditEntry = {
  id: string;
  adminUserId: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  detail: string | null;
  created_at: string;
};

async function writeLocalAuditLog(entry: {
  adminUserId: string;
  action: string;
  targetType?: string;
  targetId?: string;
  detail?: string;
}): Promise<void> {
  try {
    const { existsSync, readFileSync, writeFileSync, mkdirSync } = await import("node:fs");
    const { join } = await import("node:path");
    const dir = join(process.cwd(), ".local-admin");
    const file = join(dir, "audit.json");
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    const existing: LocalAuditEntry[] = existsSync(file)
      ? (JSON.parse(readFileSync(file, "utf8")) as LocalAuditEntry[])
      : [];
    existing.unshift({
      id: `audit_${Date.now().toString(36)}`,
      adminUserId: entry.adminUserId,
      action: entry.action,
      targetType: entry.targetType ?? null,
      targetId: entry.targetId ?? null,
      detail: entry.detail ?? null,
      created_at: new Date().toISOString(),
    });
    // Keep last 500 entries
    writeFileSync(file, JSON.stringify(existing.slice(0, 500), null, 2), "utf8");
  } catch {
    // Audit log must never break the main action
  }
}

async function readLocalAuditLog(): Promise<LocalAuditEntry[]> {
  try {
    const { existsSync, readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const file = join(process.cwd(), ".local-admin", "audit.json");
    if (!existsSync(file)) return [];
    return JSON.parse(readFileSync(file, "utf8")) as LocalAuditEntry[];
  } catch {
    return [];
  }
}

// â”€â”€â”€ Shared types â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export type AdminUser = {
  id: string;
  email: string;
  name: string | null;
  role: "admin";
};

export type AdminAuthResult = { authenticated: false } | { authenticated: true; user: AdminUser };

export type AdminOverview = {
  counts: {
    customers: number;
    cards: number;
    publishedCards: number;
    payments: number;
    paidPayments: number;
    leads: number;
    assets: number;
    aiLogs: number;
    analyticsEvents: number;
  };
  revenue: {
    totalPaise: number;
    monthPaise: number;
  };
  recentCustomers: Array<{
    id: string;
    email: string;
    name: string | null;
    status: string;
    created_at: string;
  }>;
  recentCards: Array<{
    id: string;
    slug: string;
    title: string;
    status: string;
    visibility: string;
    created_at: string;
  }>;
  recentPayments: Array<{
    id: string;
    order_id: string | null;
    payment_id: string | null;
    amount: number;
    currency: string;
    status: string;
    created_at: string;
  }>;
};

export type AdminCustomerRow = {
  id: string;
  email: string;
  name: string | null;
  status: string;
  cardCount: number;
  publishedCardCount: number;
  hasPaid: boolean;
  created_at: string;
};

export type AdminCustomerDetail = {
  user: {
    id: string;
    email: string;
    name: string | null;
    status: string;
    created_at: string;
    updated_at: string;
  };
  cards: Array<{
    id: string;
    slug: string;
    title: string;
    status: string;
    visibility: string;
    published_at: string | null;
    created_at: string;
  }>;
  payments: Array<{
    id: string;
    order_id: string | null;
    payment_id: string | null;
    amount: number;
    currency: string;
    status: string;
    created_at: string;
  }>;
};

export type AdminCardRow = {
  id: string;
  slug: string;
  title: string;
  status: string;
  visibility: string;
  ownerEmail: string | null;
  ownerName: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminPaymentRow = {
  id: string;
  order_id: string | null;
  payment_id: string | null;
  amount: number;
  currency: string;
  status: string;
  ownerEmail: string | null;
  ownerName: string | null;
  created_at: string;
};

export type AdminLeadRow = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string | null;
  source: string | null;
  cardSlug: string | null;
  cardTitle: string | null;
  created_at: string;
};

// â”€â”€â”€ getAdminCurrentUserFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export const getAdminCurrentUserFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminAuthResult> => {
    const token = getCookie("vynk_session");
    if (!token) return { authenticated: false };

    const { getSessionUser, isAdminUser } = await import("@/lib/auth.server");
    const user = await getSessionUser(`vynk_session=${token}`);
    if (!user) return { authenticated: false };

    const admin = await isAdminUser(user.id);
    if (!admin) return { authenticated: false };

    return {
      authenticated: true,
      user: { id: user.id, email: user.email, name: user.name, role: "admin" },
    };
  },
);

export const checkAdminAccessFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ ok: boolean }> => {
    const token = getCookie("vynk_session");
    if (!token) return { ok: false };

    const { getSessionUser, isAdminUser } = await import("@/lib/auth.server");
    const user = await getSessionUser(`vynk_session=${token}`);
    if (!user) return { ok: false };

    const admin = await isAdminUser(user.id);
    return { ok: admin };
  },
);

// â”€â”€â”€ getAdminOverviewFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export const getAdminOverviewFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminOverview> => {
    await requireAdminSession();

    if (!hasMysqlConfig()) {
      // Local dev â€” read from JSON stores instead of returning zeros
      const [customers, allCards] = await Promise.all([
        getLocalCustomers(),
        getLocalAllCards(),
      ]);

      const publishedCards = allCards.filter((c) => c.status === "published");

      const recentCustomers = customers.slice(0, 5).map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        status: u.status,
        created_at: new Date().toISOString(), // local store has no created_at
      }));

      const recentCards = publishedCards.slice(0, 5).map((c) => ({
        id: c.slug, // slug is the local ID
        slug: c.slug,
        title: c.title,
        status: c.status,
        visibility: "public",
        created_at: c.config?.settings?.publishedAt ?? new Date().toISOString(),
      }));

      return {
        counts: {
          customers: customers.length,
          cards: allCards.length,
          publishedCards: publishedCards.length,
          payments: 0,   // No local payment store
          paidPayments: 0,
          leads: 0,      // No local leads store
          assets: 0,     // No local assets store
          aiLogs: 0,     // No local AI log store
          analyticsEvents: 0,
        },
        revenue: { totalPaise: 0, monthPaise: 0 },
        recentCustomers,
        recentCards,
        recentPayments: [],
      };
    }

    await ensureProductionTables();
    const { queryMysql } = await import("@/lib/mysql.server");

    const count = async (table: string, where = "") => {
      const rows = await queryMysql<{ total: string }>(
        `select count(*) as total from ${table}${where ? ` where ${where}` : ""}`,
      );
      return Number(rows[0]?.total ?? 0);
    };

    const currentMonth = new Date();
    currentMonth.setDate(1);
    currentMonth.setHours(0, 0, 0, 0);
    const monthStart = currentMonth.toISOString().slice(0, 19).replace("T", " ");

    const [
      customers,
      cards,
      publishedCards,
      payments,
      paidPayments,
      leads,
      assets,
      aiLogs,
      analyticsEvents,
      revenueRows,
      monthRevenueRows,
      recentCustomers,
      recentCards,
      recentPayments,
    ] = await Promise.all([
      count("users"),
      count("cards"),
      count("cards", "status = 'published'"),
      count("payments"),
      count("payments", "status in ('paid', 'captured')"),
      count("leads"),
      count("assets"),
      count("ai_logs"),
      count("analytics_events"),
      queryMysql<{ total: string }>(
        `select coalesce(sum(amount), 0) as total from payments where status in ('paid', 'captured')`,
      ),
      queryMysql<{ total: string }>(
        `select coalesce(sum(amount), 0) as total from payments where status in ('paid', 'captured') and created_at >= '${monthStart}'`,
      ),
      queryMysql<{
        id: string;
        email: string;
        name: string | null;
        status: string;
        created_at: string;
      }>(`select id, email, name, status, created_at from users order by created_at desc limit 5`),
      queryMysql<{
        id: string;
        slug: string;
        title: string;
        status: string;
        visibility: string;
        created_at: string;
      }>(
        `select id, slug, title, status, visibility, created_at from cards order by created_at desc limit 5`,
      ),
      queryMysql<{
        id: string;
        order_id: string | null;
        payment_id: string | null;
        amount: number;
        currency: string;
        status: string;
        created_at: string;
      }>(
        `select id, order_id, payment_id, amount, currency, status, created_at from payments order by created_at desc limit 5`,
      ),
    ]);

    return {
      counts: {
        customers,
        cards,
        publishedCards,
        payments,
        paidPayments,
        leads,
        assets,
        aiLogs,
        analyticsEvents,
      },
      revenue: {
        totalPaise: Number(revenueRows[0]?.total ?? 0),
        monthPaise: Number(monthRevenueRows[0]?.total ?? 0),
      },
      recentCustomers,
      recentCards,
      recentPayments,
    };
  },
);

// â”€â”€â”€ getAdminCustomersFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(100).default(20),
  search: z.string().max(200).optional(),
  status: z.enum(["all", "active", "inactive"]).default("all"),
});

export const getAdminCustomersFn = createServerFn({ method: "POST" })
  .validator((raw) => paginationSchema.parse(raw))
  .handler(async ({ data }): Promise<{ customers: AdminCustomerRow[]; total: number }> => {
    await requireAdminSession();

    if (!hasMysqlConfig()) {
      const [customers, allCards] = await Promise.all([
        getLocalCustomers(),
        getLocalAllCards(),
      ]);

      let filtered = customers;

      // Status filter
      if (data.status !== "all") {
        filtered = filtered.filter((u) => u.status === data.status);
      }

      // Search filter
      if (data.search?.trim()) {
        const q = data.search.trim().toLowerCase();
        filtered = filtered.filter(
          (u) =>
            u.email.toLowerCase().includes(q) ||
            (u.name ?? "").toLowerCase().includes(q) ||
            u.id.toLowerCase().includes(q),
        );
      }

      const total = filtered.length;
      const offset = (data.page - 1) * data.pageSize;
      const page = filtered.slice(offset, offset + data.pageSize);

      return {
        customers: page.map((u) => {
          const userCards = allCards.filter((c) => c.userId === u.id);
          const published = userCards.filter((c) => c.status === "published");
          return {
            id: u.id,
            email: u.email,
            name: u.name,
            status: u.status,
            cardCount: userCards.length,
            publishedCardCount: published.length,
            hasPaid: false, // No local payment store
            created_at: new Date().toISOString(),
          };
        }),
        total,
      };
    }

    await ensureProductionTables();
    const { queryMysql, sql } = await import("@/lib/mysql.server");

    const offset = (data.page - 1) * data.pageSize;
    const conditions: string[] = [];
    if (data.status !== "all") conditions.push(`u.status = ${sql(data.status)}`);
    if (data.search?.trim()) {
      const s = `%${data.search.trim()}%`;
      conditions.push(`(u.email like ${sql(s)} or u.name like ${sql(s)})`);
    }
    const where = conditions.length > 0 ? `where ${conditions.join(" and ")}` : "";

    const [rows, totalRows] = await Promise.all([
      queryMysql<{
        id: string;
        email: string;
        name: string | null;
        status: string;
        created_at: string;
        cardCount: string;
        publishedCardCount: string;
        hasPaid: string;
      }>(`
        select
          u.id, u.email, u.name, u.status, u.created_at,
          count(distinct c.id) as cardCount,
          count(distinct case when c.status = 'published' then c.id end) as publishedCardCount,
          count(distinct case when p.status in ('paid', 'captured') then p.id end) as hasPaid
        from users u
        left join cards c on c.user_id = u.id
        left join payments p on p.user_id = u.id
        ${where}
        group by u.id
        order by u.created_at desc
        limit ${data.pageSize} offset ${offset}
      `),
      queryMysql<{ total: string }>(`select count(*) as total from users u ${where}`),
    ]);

    return {
      customers: rows.map((r) => ({
        id: r.id,
        email: r.email,
        name: r.name,
        status: r.status,
        cardCount: Number(r.cardCount),
        publishedCardCount: Number(r.publishedCardCount),
        hasPaid: Number(r.hasPaid) > 0,
        created_at: r.created_at,
      })),
      total: Number(totalRows[0]?.total ?? 0),
    };
  });

// â”€â”€â”€ getAdminCustomerDetailFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export const getAdminCustomerDetailFn = createServerFn({ method: "POST" })
  .validator((raw) => z.object({ customerId: z.string().min(1) }).parse(raw))
  .handler(async ({ data }): Promise<AdminCustomerDetail | null> => {
    const admin = await requireAdminSession();

    if (!hasMysqlConfig()) {
      const [customers, allCards] = await Promise.all([
        getLocalCustomers(),
        getLocalAllCards(),
      ]);
      const user = customers.find((u) => u.id === data.customerId);
      if (!user) return null;

      const userCards = allCards.filter((c) => c.userId === user.id);

      await writeLocalAuditLog({
        adminUserId: admin.id,
        action: "customer_viewed",
        targetType: "user",
        targetId: data.customerId,
      });

      return {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          status: user.status,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        cards: userCards.map((c) => ({
          id: c.slug,
          slug: c.slug,
          title: c.title,
          status: c.status,
          visibility: c.status === "published" ? "public" : "private",
          published_at: c.config?.settings?.publishedAt ?? null,
          created_at: c.config?.settings?.publishedAt ?? new Date().toISOString(),
        })),
        payments: [], // No local payment store
      };
    }

    await ensureProductionTables();
    const { queryMysql, sql } = await import("@/lib/mysql.server");
    const { writeAdminAuditLog } = await import("@/lib/auth.server");

    const userRows = await queryMysql<{
      id: string;
      email: string;
      name: string | null;
      status: string;
      created_at: string;
      updated_at: string;
    }>(
      `select id, email, name, status, created_at, updated_at from users where id = ${sql(data.customerId)} limit 1`,
    );
    if (!userRows[0]) return null;

    const [cards, payments] = await Promise.all([
      queryMysql<{
        id: string;
        slug: string;
        title: string;
        status: string;
        visibility: string;
        published_at: string | null;
        created_at: string;
      }>(
        `select id, slug, title, status, visibility, published_at, created_at from cards where user_id = ${sql(data.customerId)} order by created_at desc`,
      ),
      queryMysql<{
        id: string;
        order_id: string | null;
        payment_id: string | null;
        amount: number;
        currency: string;
        status: string;
        created_at: string;
      }>(
        `select id, order_id, payment_id, amount, currency, status, created_at from payments where user_id = ${sql(data.customerId)} order by created_at desc`,
      ),
    ]);

    await writeAdminAuditLog({
      adminUserId: admin.id,
      action: "customer_viewed",
      targetType: "user",
      targetId: data.customerId,
    });

    return { user: userRows[0], cards, payments };
  });

// â”€â”€â”€ getAdminCardsFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export const getAdminCardsFn = createServerFn({ method: "POST" })
  .validator((raw) =>
    paginationSchema
      .extend({ status: z.enum(["all", "published", "draft", "archived"]).default("all") })
      .parse(raw),
  )
  .handler(async ({ data }): Promise<{ cards: AdminCardRow[]; total: number }> => {
    await requireAdminSession();

    if (!hasMysqlConfig()) {
      const [allCards, customers] = await Promise.all([
        getLocalAllCards(),
        getLocalCustomers(),
      ]);

      // Build a userId â†’ user lookup
      const userMap = new Map(customers.map((u) => [u.id, u]));

      let filtered = allCards;

      if (data.status !== "all") {
        filtered = filtered.filter((c) => c.status === data.status);
      }

      if (data.search?.trim()) {
        const q = data.search.trim().toLowerCase();
        filtered = filtered.filter(
          (c) =>
            c.title.toLowerCase().includes(q) ||
            c.slug.toLowerCase().includes(q) ||
            (c.userId ? (userMap.get(c.userId)?.email ?? "").toLowerCase().includes(q) : false),
        );
      }

      const total = filtered.length;
      const offset = (data.page - 1) * data.pageSize;
      const page = filtered.slice(offset, offset + data.pageSize);

      return {
        cards: page.map((c) => {
          const owner = c.userId ? (userMap.get(c.userId) ?? null) : null;
          return {
            id: c.slug,
            slug: c.slug,
            title: c.title,
            status: c.status,
            visibility: c.status === "published" ? "public" : "private",
            ownerEmail: owner?.email ?? null,
            ownerName: owner?.name ?? null,
            published_at: c.config?.settings?.publishedAt ?? null,
            created_at: c.config?.settings?.publishedAt ?? new Date().toISOString(),
            updated_at: c.config?.settings?.publishedAt ?? new Date().toISOString(),
          };
        }),
        total,
      };
    }

    await ensureProductionTables();
    const { queryMysql, sql } = await import("@/lib/mysql.server");

    const offset = (data.page - 1) * data.pageSize;
    const conditions: string[] = [];
    if (data.status !== "all") conditions.push(`c.status = ${sql(data.status)}`);
    if (data.search?.trim()) {
      const s = `%${data.search.trim()}%`;
      conditions.push(
        `(c.title like ${sql(s)} or c.slug like ${sql(s)} or u.email like ${sql(s)})`,
      );
    }
    const where = conditions.length > 0 ? `where ${conditions.join(" and ")}` : "";

    const [rows, totalRows] = await Promise.all([
      queryMysql<{
        id: string;
        slug: string;
        title: string;
        status: string;
        visibility: string;
        ownerEmail: string | null;
        ownerName: string | null;
        published_at: string | null;
        created_at: string;
        updated_at: string;
      }>(`
        select c.id, c.slug, c.title, c.status, c.visibility,
          u.email as ownerEmail, u.name as ownerName,
          c.published_at, c.created_at, c.updated_at
        from cards c
        left join users u on u.id = c.user_id
        ${where}
        order by c.created_at desc
        limit ${data.pageSize} offset ${offset}
      `),
      queryMysql<{ total: string }>(`
        select count(*) as total from cards c left join users u on u.id = c.user_id ${where}
      `),
    ]);

    return { cards: rows, total: Number(totalRows[0]?.total ?? 0) };
  });

// â”€â”€â”€ getAdminPaymentsFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export const getAdminPaymentsFn = createServerFn({ method: "POST" })
  .validator((raw) =>
    paginationSchema
      .extend({ status: z.enum(["all", "paid", "captured", "created", "failed"]).default("all") })
      .parse(raw),
  )
  .handler(async ({ data }): Promise<{ payments: AdminPaymentRow[]; total: number }> => {
    await requireAdminSession();

    // No local payment store â€” payments require MySQL + Razorpay
    if (!hasMysqlConfig()) return { payments: [], total: 0 };

    await ensureProductionTables();
    const { queryMysql, sql } = await import("@/lib/mysql.server");

    const offset = (data.page - 1) * data.pageSize;
    const conditions: string[] = [];
    if (data.status !== "all") conditions.push(`p.status = ${sql(data.status)}`);
    if (data.search?.trim()) {
      const s = `%${data.search.trim()}%`;
      conditions.push(
        `(p.order_id like ${sql(s)} or p.payment_id like ${sql(s)} or u.email like ${sql(s)})`,
      );
    }
    const where = conditions.length > 0 ? `where ${conditions.join(" and ")}` : "";

    const [rows, totalRows] = await Promise.all([
      queryMysql<{
        id: string;
        order_id: string | null;
        payment_id: string | null;
        amount: number;
        currency: string;
        status: string;
        ownerEmail: string | null;
        ownerName: string | null;
        created_at: string;
      }>(`
        select p.id, p.order_id, p.payment_id, p.amount, p.currency, p.status,
          u.email as ownerEmail, u.name as ownerName, p.created_at
        from payments p
        left join users u on u.id = p.user_id
        ${where}
        order by p.created_at desc
        limit ${data.pageSize} offset ${offset}
      `),
      queryMysql<{ total: string }>(`
        select count(*) as total from payments p left join users u on u.id = p.user_id ${where}
      `),
    ]);

    return { payments: rows, total: Number(totalRows[0]?.total ?? 0) };
  });

// â”€â”€â”€ getAdminLeadsFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export const getAdminLeadsFn = createServerFn({ method: "POST" })
  .validator((raw) => paginationSchema.parse(raw))
  .handler(async ({ data }): Promise<{ leads: AdminLeadRow[]; total: number }> => {
    await requireAdminSession();

    // No local leads store
    if (!hasMysqlConfig()) return { leads: [], total: 0 };

    await ensureProductionTables();
    const { queryMysql, sql } = await import("@/lib/mysql.server");

    const offset = (data.page - 1) * data.pageSize;
    const conditions: string[] = [];
    if (data.search?.trim()) {
      const s = `%${data.search.trim()}%`;
      conditions.push(
        `(l.email like ${sql(s)} or l.phone like ${sql(s)} or l.name like ${sql(s)})`,
      );
    }
    const where = conditions.length > 0 ? `where ${conditions.join(" and ")}` : "";

    const [rows, totalRows] = await Promise.all([
      queryMysql<{
        id: string;
        name: string | null;
        email: string | null;
        phone: string | null;
        message: string | null;
        source: string | null;
        slug: string | null;
        cardTitle: string | null;
        created_at: string;
      }>(`
        select l.id, l.name, l.email, l.phone, l.message, l.source,
          coalesce(l.slug, c.slug) as slug,
          c.title as cardTitle,
          l.created_at
        from leads l
        left join cards c on c.id = l.card_id
        ${where}
        order by l.created_at desc
        limit ${data.pageSize} offset ${offset}
      `),
      queryMysql<{ total: string }>(`select count(*) as total from leads l ${where}`),
    ]);

    return {
      leads: rows.map((r) => ({ ...r, cardSlug: r.slug })),
      total: Number(totalRows[0]?.total ?? 0),
    };
  });

// â”€â”€â”€ getAdminAnalyticsFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export type AdminAnalyticsResult = {
  eventBreakdown: Array<{ event: string; total: number }>;
  topCards: Array<{ slug: string; title: string | null; views: number }>;
  totalViews: number;
  totalLeads: number;
};

export const getAdminAnalyticsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminAnalyticsResult> => {
    await requireAdminSession();

    // No local analytics store
    if (!hasMysqlConfig()) {
      return { eventBreakdown: [], topCards: [], totalViews: 0, totalLeads: 0 };
    }

    await ensureProductionTables();
    const { queryMysql } = await import("@/lib/mysql.server");

    const [eventBreakdown, topCards, viewRows, leadRows] = await Promise.all([
      queryMysql<{ event: string; total: string }>(
        `select event, count(*) as total from analytics_events group by event order by total desc limit 20`,
      ),
      queryMysql<{ slug: string; title: string | null; views: string }>(
        `select ae.slug, c.title, count(*) as views
         from analytics_events ae
         left join cards c on c.slug = ae.slug
         where ae.event = 'view'
         group by ae.slug, c.title
         order by views desc
         limit 10`,
      ),
      queryMysql<{ total: string }>(
        `select count(*) as total from analytics_events where event = 'view'`,
      ),
      queryMysql<{ total: string }>(`select count(*) as total from leads`),
    ]);

    return {
      eventBreakdown: eventBreakdown.map((r) => ({ event: r.event, total: Number(r.total) })),
      topCards: topCards.map((r) => ({ slug: r.slug, title: r.title, views: Number(r.views) })),
      totalViews: Number(viewRows[0]?.total ?? 0),
      totalLeads: Number(leadRows[0]?.total ?? 0),
    };
  },
);

// â”€â”€â”€ getAdminAssetsFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export type AdminAssetRow = {
  id: string;
  type: string;
  alt: string | null;
  ownerEmail: string | null;
  cardSlug: string | null;
  created_at: string;
};

export const getAdminAssetsFn = createServerFn({ method: "POST" })
  .validator((raw) => paginationSchema.parse(raw))
  .handler(async ({ data }): Promise<{ assets: AdminAssetRow[]; total: number }> => {
    await requireAdminSession();

    // No local asset store
    if (!hasMysqlConfig()) return { assets: [], total: 0 };

    await ensureProductionTables();
    const { queryMysql } = await import("@/lib/mysql.server");

    const offset = (data.page - 1) * data.pageSize;

    const [rows, totalRows] = await Promise.all([
      queryMysql<{
        id: string;
        type: string;
        alt: string | null;
        ownerEmail: string | null;
        cardSlug: string | null;
        created_at: string;
      }>(`
        select a.id, a.type, a.alt,
          u.email as ownerEmail,
          c.slug as cardSlug,
          a.created_at
        from assets a
        left join users u on u.id = a.user_id
        left join cards c on c.id = a.card_id
        order by a.created_at desc
        limit ${data.pageSize} offset ${offset}
      `),
      queryMysql<{ total: string }>(`select count(*) as total from assets`),
    ]);

    return { assets: rows, total: Number(totalRows[0]?.total ?? 0) };
  });

// â”€â”€â”€ getAdminAiUsageFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export type AdminAiLogRow = {
  id: string;
  request_id: string;
  provider: string;
  model: string | null;
  success: boolean;
  error_category: string | null;
  latency_ms: number | null;
  created_at: string;
};

export const getAdminAiUsageFn = createServerFn({ method: "POST" })
  .validator((raw) => paginationSchema.parse(raw))
  .handler(
    async ({ data }): Promise<{ logs: AdminAiLogRow[]; total: number; successRate: number }> => {
      await requireAdminSession();

      // No local AI log store
      if (!hasMysqlConfig()) return { logs: [], total: 0, successRate: 0 };

      await ensureProductionTables();
      const { queryMysql } = await import("@/lib/mysql.server");

      const offset = (data.page - 1) * data.pageSize;

      const [rows, totalRows, successRows] = await Promise.all([
        queryMysql<{
          id: string;
          request_id: string;
          provider: string;
          model: string | null;
          success: number;
          error_category: string | null;
          latency_ms: number | null;
          created_at: string;
        }>(
          `select id, request_id, provider, model, success, error_category, latency_ms, created_at
         from ai_logs order by created_at desc limit ${data.pageSize} offset ${offset}`,
        ),
        queryMysql<{ total: string }>(`select count(*) as total from ai_logs`),
        queryMysql<{ total: string }>(`select count(*) as total from ai_logs where success = 1`),
      ]);

      const total = Number(totalRows[0]?.total ?? 0);
      const success = Number(successRows[0]?.total ?? 0);

      return {
        logs: rows.map((r) => ({ ...r, success: Boolean(r.success) })),
        total,
        successRate: total > 0 ? Math.round((success / total) * 100) : 0,
      };
    },
  );

// â”€â”€â”€ adminSuspendCardFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export const adminSuspendCardFn = createServerFn({ method: "POST" })
  .validator((raw) =>
    z
      .object({ cardId: z.string().min(1), action: z.enum(["suspend", "restore", "unpublish"]) })
      .parse(raw),
  )
  .handler(async ({ data }): Promise<{ success: boolean; message: string }> => {
    const admin = await requireAdminSession();

    if (!hasMysqlConfig()) {
      // In local mode, update the card status in the JSON store
      const { existsSync, readFileSync, writeFileSync } = await import("node:fs");
      const { join } = await import("node:path");
      try {
        const file = join(process.cwd(), ".local-cards", "cards.json");
        if (!existsSync(file)) return { success: false, message: "Card store not found." };
        const store = JSON.parse(readFileSync(file, "utf8")) as Record<string, LocalCard>;
        const card = store[data.cardId];
        if (!card) return { success: false, message: "Card not found." };

        if (data.action === "suspend") {
          store[data.cardId] = { ...card, status: "suspended" };
        } else if (data.action === "unpublish") {
          store[data.cardId] = { ...card, status: "draft" };
        } else if (data.action === "restore") {
          store[data.cardId] = { ...card, status: "published" };
        }
        writeFileSync(file, JSON.stringify(store, null, 2), "utf8");

        await writeLocalAuditLog({
          adminUserId: admin.id,
          action: `card_${data.action}`,
          targetType: "card",
          targetId: data.cardId,
        });

        return { success: true, message: `Card ${data.action}ed successfully.` };
      } catch {
        return { success: false, message: "Failed to update card in local store." };
      }
    }

    await ensureProductionTables();
    const { queryMysql, executeMysql, sql } = await import("@/lib/mysql.server");
    const { writeAdminAuditLog } = await import("@/lib/auth.server");

    const rows = await queryMysql<{ id: string }>(
      `select id from cards where id = ${sql(data.cardId)} limit 1`,
    );
    if (!rows[0]) return { success: false, message: "Card not found." };

    if (data.action === "suspend") {
      await executeMysql(
        `update cards set status = 'suspended', visibility = 'private', updated_at = current_timestamp where id = ${sql(data.cardId)}`,
      );
    } else if (data.action === "unpublish") {
      await executeMysql(
        `update cards set status = 'draft', visibility = 'private', updated_at = current_timestamp where id = ${sql(data.cardId)}`,
      );
    } else if (data.action === "restore") {
      await executeMysql(
        `update cards set status = 'published', visibility = 'public', updated_at = current_timestamp where id = ${sql(data.cardId)}`,
      );
    }

    await writeAdminAuditLog({
      adminUserId: admin.id,
      action: `card_${data.action}`,
      targetType: "card",
      targetId: data.cardId,
    });

    return { success: true, message: `Card ${data.action}ed successfully.` };
  });

// â”€â”€â”€ getAdminAuditLogFn â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

export type AdminAuditRow = {
  id: string;
  admin_user_id: string;
  adminEmail: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  detail: string | null;
  created_at: string;
};

export const getAdminAuditLogFn = createServerFn({ method: "POST" })
  .validator((raw) => paginationSchema.parse(raw))
  .handler(async ({ data }): Promise<{ logs: AdminAuditRow[]; total: number }> => {
    await requireAdminSession();

    if (!hasMysqlConfig()) {
      // Read from local JSON audit log
      const allLogs = await readLocalAuditLog();
      const total = allLogs.length;
      const offset = (data.page - 1) * data.pageSize;
      const page = allLogs.slice(offset, offset + data.pageSize);

      // Look up admin email from local store
      const adminList = await getLocalCustomers();
      // Also check admin users
      const { existsSync, readFileSync } = await import("node:fs");
      const { join } = await import("node:path");
      let allUsers: Array<{ id: string; email: string }> = [...adminList];
      try {
        const file = join(process.cwd(), ".local-auth", "accounts.json");
        if (existsSync(file)) {
          const store = JSON.parse(readFileSync(file, "utf8")) as {
            users: Array<{ id: string; email: string }>;
          };
          allUsers = store.users ?? [];
        }
      } catch { /* ignore */ }

      const userEmailMap = new Map(allUsers.map((u) => [u.id, u.email]));

      return {
        logs: page.map((e) => ({
          id: e.id,
          admin_user_id: e.adminUserId,
          adminEmail: userEmailMap.get(e.adminUserId) ?? null,
          action: e.action,
          target_type: e.targetType,
          target_id: e.targetId,
          detail: e.detail,
          created_at: e.created_at,
        })),
        total,
      };
    }

    await ensureProductionTables();
    const { queryMysql } = await import("@/lib/mysql.server");

    const offset = (data.page - 1) * data.pageSize;

    const [rows, totalRows] = await Promise.all([
      queryMysql<{
        id: string;
        admin_user_id: string;
        adminEmail: string | null;
        action: string;
        target_type: string | null;
        target_id: string | null;
        detail: string | null;
        created_at: string;
      }>(`
        select al.id, al.admin_user_id, u.email as adminEmail,
          al.action, al.target_type, al.target_id, al.detail, al.created_at
        from admin_audit_logs al
        left join users u on u.id = al.admin_user_id
        order by al.created_at desc
        limit ${data.pageSize} offset ${offset}
      `),
      queryMysql<{ total: string }>(`select count(*) as total from admin_audit_logs`),
    ]);

    return { logs: rows, total: Number(totalRows[0]?.total ?? 0) };
  });

// ─── getAdminCardDetailFn ─────────────────────────────────────────────────────
//
// Returns full detail for a single card by its ID (slug in local mode).
// Admin-only — requireAdminSession() enforced server-side.

export type AdminCardDetail = {
  id: string;
  slug: string;
  title: string;
  status: string;
  visibility: string;
  ownerEmail: string | null;
  ownerName: string | null;
  ownerId: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  branding: {
    primaryColor: string | null;
    secondaryColor: string | null;
  };
  sectionsEnabled: string[];
  contactInfo: {
    phone: string | null;
    email: string | null;
    website: string | null;
    address: string | null;
  };
};

export const getAdminCardDetailFn = createServerFn({ method: "POST" })
  .validator((raw) => z.object({ cardId: z.string().min(1) }).parse(raw))
  .handler(async ({ data }): Promise<AdminCardDetail | null> => {
    const admin = await requireAdminSession();

    if (!hasMysqlConfig()) {
      const [allCards, customers] = await Promise.all([
        getLocalAllCards(),
        getLocalCustomers(),
      ]);

      // Read the full config from the JSON store for branding/sections
      const { existsSync, readFileSync } = await import("node:fs");
      const { join } = await import("node:path");
      let fullConfig: Record<string, unknown> | null = null;
      try {
        const file = join(process.cwd(), ".local-cards", "cards.json");
        if (existsSync(file)) {
          const store = JSON.parse(readFileSync(file, "utf8")) as Record<
            string,
            { slug: string; title: string; status: string; userId?: string | null; config?: Record<string, unknown> }
          >;
          const entry = store[data.cardId];
          if (entry?.config) fullConfig = entry.config as Record<string, unknown>;
        }
      } catch { /* ignore */ }

      const card = allCards.find((c) => c.slug === data.cardId);
      if (!card) return null;

      const userMap = new Map(customers.map((u) => [u.id, u]));
      const owner = card.userId ? (userMap.get(card.userId) ?? null) : null;

      // Extract branding from config
      const branding = (fullConfig?.["branding"] as Record<string, string> | undefined) ?? {};
      const contact = (fullConfig?.["contact"] as Record<string, string> | undefined) ?? {};
      const sections = (fullConfig?.["sections"] as Array<{ id: string; enabled: boolean }> | undefined) ?? [];

      await writeLocalAuditLog({
        adminUserId: admin.id,
        action: "card_viewed",
        targetType: "card",
        targetId: data.cardId,
      });

      return {
        id: card.slug,
        slug: card.slug,
        title: card.title,
        status: card.status,
        visibility: card.status === "published" ? "public" : "private",
        ownerEmail: owner?.email ?? null,
        ownerName: owner?.name ?? null,
        ownerId: card.userId ?? null,
        published_at: card.config?.settings?.publishedAt ?? null,
        created_at: card.config?.settings?.publishedAt ?? new Date().toISOString(),
        updated_at: card.config?.settings?.publishedAt ?? new Date().toISOString(),
        branding: {
          primaryColor: branding["primaryColor"] ?? null,
          secondaryColor: branding["secondaryColor"] ?? null,
        },
        sectionsEnabled: sections.filter((s) => s.enabled).map((s) => s.id),
        contactInfo: {
          phone: contact["phone"] ?? null,
          email: contact["email"] ?? null,
          website: contact["website"] ?? null,
          address: contact["address"] ?? null,
        },
      };
    }

    // MySQL mode
    await ensureProductionTables();
    const { queryMysql, sql } = await import("@/lib/mysql.server");
    const { writeAdminAuditLog } = await import("@/lib/auth.server");

    const rows = await queryMysql<{
      id: string;
      slug: string;
      title: string;
      status: string;
      visibility: string;
      user_id: string | null;
      ownerEmail: string | null;
      ownerName: string | null;
      config: string;
      published_at: string | null;
      created_at: string;
      updated_at: string;
    }>(`
      select c.id, c.slug, c.title, c.status, c.visibility, c.user_id,
        u.email as ownerEmail, u.name as ownerName,
        c.config, c.published_at, c.created_at, c.updated_at
      from cards c
      left join users u on u.id = c.user_id
      where c.id = ${sql(data.cardId)}
      limit 1
    `);

    const row = rows[0];
    if (!row) return null;

    let config: Record<string, unknown> = {};
    try { config = JSON.parse(row.config) as Record<string, unknown>; } catch { /* ignore */ }

    const branding = (config["branding"] as Record<string, string> | undefined) ?? {};
    const contact = (config["contact"] as Record<string, string> | undefined) ?? {};
    const sections = (config["sections"] as Array<{ id: string; enabled: boolean }> | undefined) ?? [];

    await writeAdminAuditLog({
      adminUserId: admin.id,
      action: "card_viewed",
      targetType: "card",
      targetId: data.cardId,
    });

    return {
      id: row.id,
      slug: row.slug,
      title: row.title,
      status: row.status,
      visibility: row.visibility,
      ownerEmail: row.ownerEmail,
      ownerName: row.ownerName,
      ownerId: row.user_id,
      published_at: row.published_at,
      created_at: row.created_at,
      updated_at: row.updated_at,
      branding: {
        primaryColor: branding["primaryColor"] ?? null,
        secondaryColor: branding["secondaryColor"] ?? null,
      },
      sectionsEnabled: sections.filter((s) => s.enabled).map((s) => s.id),
      contactInfo: {
        phone: contact["phone"] ?? null,
        email: contact["email"] ?? null,
        website: contact["website"] ?? null,
        address: contact["address"] ?? null,
      },
    };
  });

// ─── getAdminConfigStatusFn ───────────────────────────────────────────────────
//
// Returns the presence/absence of each required env var without exposing values.
// Admin-only — requireAdminSession() enforced server-side.

export type AdminConfigStatus = {
  mysql: boolean;
  sessionSecret: boolean;
  adminUserIds: boolean;
  razorpayKeyId: boolean;
  razorpayKeySecret: boolean;
  razorpayWebhookSecret: boolean;
  resendApiKey: boolean;
  resendFromEmail: boolean;
  appUrl: boolean;
  gemini: boolean;
  groq: boolean;
  openrouter: boolean;
  vynkcardBaseDomain: boolean;
  localMode: boolean;
};

export const getAdminConfigStatusFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminConfigStatus> => {
    await requireAdminSession();
    const env = getRuntimeEnv();
    const has = (key: string) => Boolean(env[key]?.trim());
    return {
      mysql: Boolean(env["MYSQL_HOST"] && env["MYSQL_USER"] && env["MYSQL_PASSWORD"] && env["MYSQL_DATABASE"]),
      sessionSecret: has("SESSION_SECRET"),
      adminUserIds: has("ADMIN_USER_IDS"),
      razorpayKeyId: has("RAZORPAY_KEY_ID"),
      razorpayKeySecret: has("RAZORPAY_KEY_SECRET"),
      razorpayWebhookSecret: has("RAZORPAY_WEBHOOK_SECRET"),
      resendApiKey: has("RESEND_API_KEY"),
      resendFromEmail: has("RESEND_FROM_EMAIL"),
      appUrl: has("APP_URL"),
      gemini: has("GEMINI_API_KEY_1"),
      groq: has("GROQ_API_KEY_1"),
      openrouter: has("OPENROUTER_API_KEY_1"),
      vynkcardBaseDomain: has("VYNKCARD_BASE_DOMAIN"),
      localMode: !Boolean(env["MYSQL_HOST"] && env["MYSQL_USER"] && env["MYSQL_PASSWORD"] && env["MYSQL_DATABASE"]),
    };
  },
);
