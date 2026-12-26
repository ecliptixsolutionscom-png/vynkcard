import { createFileRoute } from "@tanstack/react-router";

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

async function ensurePaymentsTable() {
  const { executeMysql } = await import("@/lib/mysql.server");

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

export const Route = createFileRoute("/api/razorpay-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = await request.text();
        const signature = request.headers.get("x-razorpay-signature") ?? "";
        const env = getRuntimeEnv();
        const secret = env["RAZORPAY_WEBHOOK_SECRET"] ?? env["RAZORPAY_KEY_SECRET"];

        if (!secret) {
          return Response.json({ success: false, message: "Webhook secret is not configured." }, { status: 500 });
        }

        const expected = await hmacSha256Hex(secret, body);
        if (!constantEqual(expected, signature)) {
          return Response.json({ success: false, message: "Invalid signature." }, { status: 401 });
        }

        const event = JSON.parse(body) as {
          event?: string;
          payload?: {
            payment?: {
              entity?: {
                id?: string;
                order_id?: string;
                amount?: number;
                currency?: string;
                status?: string;
              };
            };
          };
        };
        const payment = event.payload?.payment?.entity;

        if (payment?.id) {
          const { executeMysql, sql } = await import("@/lib/mysql.server");

          await ensurePaymentsTable();
          await executeMysql(`
            insert into payments (
              provider, order_id, payment_id, signature, amount, currency, status, payload
            ) values (
              'razorpay', ${sql(payment.order_id ?? null)}, ${sql(payment.id)}, ${sql(signature)},
              ${sql(payment.amount ?? 0)}, ${sql(payment.currency ?? "INR")},
              ${sql(payment.status ?? event.event ?? "webhook")}, ${sql(body)}
            )
          `);
        }

        return Response.json({ success: true });
      },
    },
  },
});
