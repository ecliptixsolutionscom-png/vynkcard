import { z } from "zod";

export const submissionSchema = z.object({
  fields: z.record(z.string()).default({}),
  services: z
    .array(z.record(z.string()))
    .default([{ title: "", description: "", icon: "" }]),
  products: z
    .array(z.record(z.string()))
    .default([{ name: "", price: "", description: "", buyLink: "" }]),
  projects: z
    .array(z.record(z.string()))
    .default([{ name: "", description: "", link: "" }]),
  gallery: z.array(z.string()).default([]),
  downloads: z.array(z.string()).default([]),
  theme: z.string().default("corporate"),
  features: z.array(z.string()).default([]),
  plan: z.string().default("professional"),
  payment: z
    .object({
      provider: z.literal("razorpay"),
      orderId: z.string(),
      paymentId: z.string(),
      signature: z.string().optional(),
      amount: z.number(),
      currency: z.string().default("INR"),
      status: z.literal("paid"),
    })
    .optional(),
});

export type SubmissionData = z.infer<typeof submissionSchema>;

type RuntimeEnv = Record<string, string | undefined>;

function getRuntimeEnv(): RuntimeEnv {
  const cloudflareEnv = (globalThis as { __env__?: RuntimeEnv }).__env__;
  return cloudflareEnv ?? process.env;
}

async function hmacSha256Hex(secret: string, value: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return [...new Uint8Array(signature)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function constantEqual(left: string, right: string) {
  if (left.length !== right.length) return false;
  let diff = 0;
  for (let i = 0; i < left.length; i += 1) diff |= left.charCodeAt(i) ^ right.charCodeAt(i);
  return diff === 0;
}

export async function verifyRazorpayPayment(payment: NonNullable<SubmissionData["payment"]>) {
  const secret = getRuntimeEnv()["RAZORPAY_KEY_SECRET"];
  if (!secret) throw new Error("Razorpay secret is not configured.");
  if (!payment.signature) throw new Error("Missing Razorpay payment signature.");

  const expected = await hmacSha256Hex(secret, `${payment.orderId}|${payment.paymentId}`);
  if (!constantEqual(expected, payment.signature)) {
    throw new Error("Invalid Razorpay payment signature.");
  }
}

async function ensureOnboardingTables() {
  const { executeMysql } = await import("@/lib/mysql.server");

  await executeMysql(`
    create table if not exists applications (
      id bigint unsigned not null auto_increment,
      application_code varchar(32) not null,
      payload json not null,
      plan varchar(64) null,
      theme varchar(64) null,
      features json not null,
      status varchar(32) not null default 'submitted',
      payment_status varchar(32) not null default 'pending_review',
      payment_provider varchar(32) null,
      payment_amount int unsigned null,
      payment_payload json null,
      created_at timestamp not null default current_timestamp,
      updated_at timestamp not null default current_timestamp on update current_timestamp,
      primary key (id),
      unique key applications_application_code_unique (application_code),
      key applications_status_index (status),
      key applications_payment_status_index (payment_status),
      key applications_created_at_index (created_at)
    )
  `);

  await executeMysql(`
    create table if not exists payments (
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
    )
  `);
}

export async function saveApplication(data: SubmissionData) {
  if (data.payment) await verifyRazorpayPayment(data.payment);

  const code = "VYNK-" + Math.random().toString(36).slice(2, 7).toUpperCase();
  const { executeMysql, queryMysql, sql } = await import("@/lib/mysql.server");

  await ensureOnboardingTables();

  await executeMysql(
    `insert into applications
        (
          application_code,
          payload,
          plan,
          theme,
          features,
          status,
          payment_status,
          payment_provider,
          payment_amount,
          payment_payload
        )
       values (
        ${sql(code)},
        ${sql(JSON.stringify(data))},
        ${sql(data.plan)},
        ${sql(data.theme)},
        ${sql(JSON.stringify(data.features))},
        ${sql("submitted")},
        ${sql(data.payment?.status ?? "pending_review")},
        ${sql(data.payment?.provider ?? null)},
        ${sql(data.payment?.amount ?? null)},
        ${sql(JSON.stringify(data.payment ?? null))}
       )`,
  );

  if (data.payment) {
    const rows = await queryMysql<{ id: string }>(
      `select id from applications where application_code = ${sql(code)} limit 1`,
    );
    const applicationId = rows[0]?.id ?? null;

    await executeMysql(`
      insert into payments (
        application_id, provider, order_id, payment_id, signature, amount, currency, status, payload
      ) values (
        ${sql(applicationId)}, 'razorpay', ${sql(data.payment.orderId)},
        ${sql(data.payment.paymentId)}, ${sql(data.payment.signature ?? null)},
        ${sql(data.payment.amount)}, ${sql(data.payment.currency)}, 'paid',
        ${sql(JSON.stringify(data.payment))}
      )
    `);
  }

  return { applicationCode: code, status: "submitted" as const };
}
