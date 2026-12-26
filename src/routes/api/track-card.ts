import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const trackSchema = z.object({
  slug: z.string().max(96).optional(),
  event: z.string().max(64),
  metadata: z.record(z.unknown()).optional(),
});

async function ensureAnalyticsTable() {
  const { executeMysql } = await import("@/lib/mysql.server");

  await executeMysql(`
    create table if not exists analytics_events (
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
    )
  `);
}

export const Route = createFileRoute("/api/track-card")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const data = trackSchema.parse(await request.json());
          const { executeMysql, sql } = await import("@/lib/mysql.server");

          await ensureAnalyticsTable();
          await executeMysql(`
            insert into analytics_events (slug, event, metadata)
            values (${sql(data.slug ?? null)}, ${sql(data.event)}, ${sql(JSON.stringify(data.metadata ?? {}))})
          `);

          return Response.json({ success: true });
        } catch (error) {
          console.error("[analytics] track failed", error);
          return Response.json({ success: false }, { status: 200 });
        }
      },
    },
  },
});
