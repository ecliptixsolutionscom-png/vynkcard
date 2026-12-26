import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ensureProductionTables } from "@/lib/admin.functions";

type RuntimeEnv = Record<string, string | undefined>;

function getRuntimeEnv(): RuntimeEnv {
  const cloudflareEnv = (globalThis as { __env__?: RuntimeEnv }).__env__;
  return cloudflareEnv ?? process.env;
}

function requireAdmin(password: string) {
  const expected = getRuntimeEnv()["ADMIN_PASSWORD"] ?? getRuntimeEnv()["VYNK_ADMIN_PASSWORD"];
  if (!expected || password !== expected) throw new Error("Unauthorized.");
}

const uploadSchema = z.object({
  password: z.string().min(1),
  type: z.string().default("upload"),
  filename: z.string().max(191),
  contentType: z.string().max(128).optional(),
  dataUrl: z.string().min(1).max(1_500_000),
  alt: z.string().max(255).optional(),
  cardId: z.number().optional(),
});

export const Route = createFileRoute("/api/upload-asset")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const data = uploadSchema.parse(await request.json());
          requireAdmin(data.password);
          await ensureProductionTables();
          const { executeMysql, sql } = await import("@/lib/mysql.server");

          // ponytail: data URLs keep uploads working without an R2 bucket; swap to R2 when a bucket binding exists.
          await executeMysql(`
            insert into assets (card_id, type, url, alt, metadata)
            values (
              ${sql(data.cardId ?? null)}, ${sql(data.type)}, ${sql(data.dataUrl)},
              ${sql(data.alt ?? data.filename)}, ${sql(JSON.stringify({
                filename: data.filename,
                contentType: data.contentType,
              }))}
            )
          `);

          return Response.json({ success: true });
        } catch (error) {
          console.error("[asset-upload] failed", error);
          return Response.json({ success: false, message: "Could not upload asset." }, { status: 400 });
        }
      },
    },
  },
});
