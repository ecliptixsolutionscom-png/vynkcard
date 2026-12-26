import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

type RuntimeEnv = Record<string, string | undefined>;

function getRuntimeEnv(): RuntimeEnv {
  const cloudflareEnv = (globalThis as { __env__?: RuntimeEnv }).__env__;
  return cloudflareEnv ?? process.env;
}

function requireAdmin(password: string) {
  const env = getRuntimeEnv();
  const expected = env["ADMIN_PASSWORD"] ?? env["VYNK_ADMIN_PASSWORD"];
  if (!expected) throw new Error("Admin password is not configured.");
  if (password !== expected) throw new Error("Invalid admin password.");
}

export async function ensureProductionTables() {
  const { executeMysql } = await import("@/lib/mysql.server");
  const statements = [
    `create table if not exists applications (
      id bigint unsigned not null auto_increment,
      application_code varchar(64) not null,
      business_name varchar(255) not null,
      owner_name varchar(255) null,
      email varchar(255) not null,
      phone varchar(50) not null,
      plan varchar(100) null,
      amount int unsigned null,
      payment_status varchar(32) not null default 'pending',
      razorpay_order_id varchar(191) null,
      razorpay_payment_id varchar(191) null,
      status varchar(32) not null default 'submitted',
      payload json not null,
      created_at timestamp not null default current_timestamp,
      updated_at timestamp not null default current_timestamp on update current_timestamp,
      primary key (id),
      unique key applications_code_unique (application_code),
      key applications_email_index (email),
      key applications_payment_status_index (payment_status),
      key applications_status_index (status)
    )`,
    `create table if not exists users (
      id bigint unsigned not null auto_increment,
      email varchar(191) not null,
      name varchar(191) null,
      password_hash varchar(255) null,
      status varchar(32) not null default 'active',
      created_at timestamp not null default current_timestamp,
      updated_at timestamp not null default current_timestamp on update current_timestamp,
      primary key (id),
      unique key users_email_unique (email)
    )`,
    `create table if not exists user_roles (
      id bigint unsigned not null auto_increment,
      user_id varchar(191) not null,
      role enum('admin', 'staff') not null,
      created_at timestamp not null default current_timestamp,
      primary key (id),
      unique key user_roles_user_role_unique (user_id, role)
    )`,
    `create table if not exists cards (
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
    )`,
    `create table if not exists card_versions (
      id bigint unsigned not null auto_increment,
      card_id bigint unsigned not null,
      version int unsigned not null,
      config json not null,
      note varchar(255) null,
      created_at timestamp not null default current_timestamp,
      primary key (id),
      unique key card_versions_card_version_unique (card_id, version),
      key card_versions_card_id_index (card_id)
    )`,
    `create table if not exists assets (
      id bigint unsigned not null auto_increment,
      card_id bigint unsigned null,
      user_id bigint unsigned null,
      type varchar(64) not null,
      url mediumtext not null,
      alt varchar(255) null,
      metadata json null,
      created_at timestamp not null default current_timestamp,
      primary key (id),
      key assets_card_id_index (card_id),
      key assets_user_id_index (user_id)
    )`,
    `create table if not exists payments (
      id bigint unsigned not null auto_increment,
      user_id bigint unsigned null,
      card_id bigint unsigned null,
      application_id bigint unsigned null,
      provider varchar(32) not null default 'razorpay',
      order_id varchar(191) null,
      payment_id varchar(191) null,
      signature varchar(255) null,
      amount int unsigned not null,
      currency varchar(8) not null default 'INR',
      status varchar(32) not null default 'created',
      payload json null,
      created_at timestamp not null default current_timestamp,
      updated_at timestamp not null default current_timestamp on update current_timestamp,
      primary key (id),
      key payments_order_id_index (order_id),
      key payments_payment_id_index (payment_id),
      key payments_status_index (status)
    )`,
    `create table if not exists subscriptions (
      id bigint unsigned not null auto_increment,
      user_id bigint unsigned not null,
      plan varchar(64) not null,
      status varchar(32) not null default 'active',
      current_period_end datetime null,
      created_at timestamp not null default current_timestamp,
      updated_at timestamp not null default current_timestamp on update current_timestamp,
      primary key (id),
      key subscriptions_user_id_index (user_id),
      key subscriptions_status_index (status)
    )`,
    `create table if not exists leads (
      id bigint unsigned not null auto_increment,
      card_id bigint unsigned null,
      slug varchar(96) null,
      name varchar(191) null,
      email varchar(191) null,
      phone varchar(64) null,
      message text null,
      source varchar(64) null,
      payload json null,
      created_at timestamp not null default current_timestamp,
      primary key (id),
      key leads_card_id_index (card_id),
      key leads_slug_index (slug),
      key leads_created_at_index (created_at)
    )`,
    `create table if not exists analytics_events (
      id bigint unsigned not null auto_increment,
      card_id bigint unsigned null,
      slug varchar(96) null,
      event varchar(64) not null,
      metadata json null,
      created_at timestamp not null default current_timestamp,
      primary key (id),
      key analytics_card_id_index (card_id),
      key analytics_slug_event_index (slug, event),
      key analytics_created_at_index (created_at)
    )`,
    `create table if not exists ai_logs (
      id bigint unsigned not null auto_increment,
      request_id varchar(64) not null,
      provider varchar(64) not null,
      model varchar(128) null,
      success tinyint(1) not null default 0,
      error_category varchar(64) null,
      latency_ms int unsigned null,
      payload json null,
      created_at timestamp not null default current_timestamp,
      primary key (id),
      key ai_logs_request_id_index (request_id),
      key ai_logs_provider_index (provider),
      key ai_logs_created_at_index (created_at)
    )`,
    `create table if not exists plans (
      id bigint unsigned not null auto_increment,
      code varchar(64) not null,
      name varchar(191) not null,
      price int unsigned not null,
      currency varchar(8) not null default 'INR',
      features json not null,
      active tinyint(1) not null default 1,
      created_at timestamp not null default current_timestamp,
      updated_at timestamp not null default current_timestamp on update current_timestamp,
      primary key (id),
      unique key plans_code_unique (code)
    )`,
    `create table if not exists admin_audit_logs (
      id bigint unsigned not null auto_increment,
      admin_user_id varchar(191) not null,
      action varchar(128) not null,
      target_type varchar(64) null,
      target_id varchar(191) null,
      detail text null,
      created_at timestamp not null default current_timestamp,
      primary key (id),
      key admin_audit_admin_user_index (admin_user_id),
      key admin_audit_action_index (action),
      key admin_audit_created_at_index (created_at)
    )`,
  ];

  for (const statement of statements) await executeMysql(statement);
}

const adminSchema = z.object({ password: z.string().min(1) });

export const setupProductionFn = createServerFn({ method: "POST" })
  .validator((raw) => adminSchema.parse(raw))
  .handler(async ({ data }) => {
    requireAdmin(data.password);
    await ensureProductionTables();
    return { success: true as const };
  });

export const getAdminDashboardFn = createServerFn({ method: "POST" })
  .validator((raw) => adminSchema.parse(raw))
  .handler(async ({ data }) => {
    requireAdmin(data.password);
    await ensureProductionTables();
    const { queryMysql } = await import("@/lib/mysql.server");

    const count = async (table: string) => {
      const rows = await queryMysql<{ total: string }>(`select count(*) as total from ${table}`);
      return Number(rows[0]?.total ?? 0);
    };

    const [applications, cards, payments, assets, leads, analytics, aiLogs] = await Promise.all([
      count("applications"),
      count("cards"),
      count("payments"),
      count("assets"),
      count("leads"),
      count("analytics_events"),
      count("ai_logs"),
    ]);

    const recentApplications = await queryMysql<{
      application_code: string;
      plan: string | null;
      payment_status: string;
      status: string;
      created_at: string;
    }>(`
      select application_code, plan, payment_status, status, created_at
      from applications
      order by id desc
      limit 10
    `);

    const recentCards = await queryMysql<{
      slug: string;
      title: string;
      status: string;
      visibility: string;
      created_at: string;
    }>(`
      select slug, title, status, visibility, created_at
      from cards
      order by id desc
      limit 10
    `);

    const events = await queryMysql<{ event: string; total: string }>(`
      select event, count(*) as total
      from analytics_events
      group by event
      order by total desc
      limit 10
    `);

    return {
      success: true as const,
      counts: { applications, cards, payments, assets, leads, analytics, aiLogs },
      recentApplications,
      recentCards,
      events,
    };
  });
