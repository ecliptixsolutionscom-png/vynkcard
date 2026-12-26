import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { ensureProductionTables } from "@/lib/admin.functions";

const leadSchema = z.object({
  slug: z.string().max(96).optional(),
  name: z.string().max(191).optional(),
  company: z.string().max(100).optional(),
  email: z.string().max(191).optional(),
  phone: z.string().max(64).optional(),
  message: z.string().max(4000).optional(),
  source: z.string().max(64).default("card"),
});

export const Route = createFileRoute("/api/lead")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let data: z.infer<typeof leadSchema>;
        try {
          data = leadSchema.parse(await request.json());
          if (data.source === "newsletter" || data.source === "consultation") {
            data.email = z.string().trim().email().max(191).parse(data.email);
          }
          if (data.source === "consultation" && (!data.name?.trim() || !data.phone?.trim())) {
            return Response.json({ success: false }, { status: 400 });
          }
        } catch {
          return Response.json({ success: false }, { status: 400 });
        }

        try {
          await ensureProductionTables();
          const { executeMysql, sql } = await import("@/lib/mysql.server");

          await executeMysql(`
            insert into leads (slug, name, email, phone, message, source, payload)
            values (
              ${sql(data.slug ?? null)}, ${sql(data.name ?? null)}, ${sql(data.email ?? null)},
              ${sql(data.phone ?? null)}, ${sql(data.message ?? null)}, ${sql(data.source)},
              ${sql(JSON.stringify(data))}
            )
          `);

          return Response.json({ success: true });
        } catch (error) {
          console.error("[lead] failed", error);
          return Response.json({ success: false }, { status: 503 });
        }
      },
    },
  },
});
