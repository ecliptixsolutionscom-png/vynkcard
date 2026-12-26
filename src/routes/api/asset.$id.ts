// ============================================================
// VynkCard — Asset Serve Endpoint
// Phase 3A: Durable Asset Pipeline
//
// GET /api/asset/:id
// Reads a stored data URL from the MySQL `assets` table and
// re-emits it as the correct Content-Type binary response.
//
// This makes the durable URL work transparently in:
//   - CardRenderer <img src="/api/asset/42" />
//   - /create preview
//   - /card/:slug published card
//
// Security notes:
//   - Assets are public-read (business card images are public by design)
//   - IDs are opaque integers — no sequential guessing risk for
//     sensitive data since all assets are publicly shareable images
//   - Raw data URL bytes never leak the MySQL connection details
// ============================================================

import { createFileRoute } from "@tanstack/react-router";

function hasMysqlConfig(): boolean {
  const env =
    (globalThis as { __env__?: Record<string, string | undefined> }).__env__ ?? process.env;
  return Boolean(env.MYSQL_HOST && env.MYSQL_USER && env.MYSQL_PASSWORD && env.MYSQL_DATABASE);
}

export const Route = createFileRoute("/api/asset/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const rawId = params.id;

        // Only accept positive integers
        if (!/^\d+$/.test(rawId)) {
          return new Response("Not found", { status: 404 });
        }

        const assetId = parseInt(rawId, 10);
        if (!Number.isFinite(assetId) || assetId <= 0) {
          return new Response("Not found", { status: 404 });
        }

        if (!hasMysqlConfig()) {
          return new Response("Asset storage not configured", { status: 503 });
        }

        try {
          const { queryMysql, sql } = await import("@/lib/mysql.server");

          const rows = await queryMysql<{
            url: string;
            metadata: string | null;
          }>(`
            select url, metadata
            from assets
            where id = ${sql(assetId)}
            limit 1
          `);

          const row = rows[0];
          if (!row) {
            return new Response("Not found", { status: 404 });
          }

          const dataUrl: string = row.url;

          // Parse "data:<mime>;base64,<data>"
          const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/s);
          if (!match) {
            // Not a data URL (could be a plain HTTPS URL stored by older code)
            // Redirect to the actual URL rather than serving it
            return Response.redirect(dataUrl, 302);
          }

          const contentType = match[1];
          const base64Data = match[2];

          // Decode base64 → binary
          // atob is available in both Cloudflare Workers and modern browsers
          const binaryString = atob(base64Data);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }

          // Derive a safe filename for Content-Disposition
          let fileName = "asset";
          try {
            if (row.metadata) {
              const meta = JSON.parse(row.metadata) as { fileName?: string };
              if (meta.fileName) fileName = meta.fileName;
            }
          } catch {
            // ignore malformed metadata
          }

          return new Response(bytes, {
            status: 200,
            headers: {
              "content-type": contentType,
              "content-length": String(bytes.length),
              // Cache for 1 year — assets are immutable once stored
              "cache-control": "public, max-age=31536000, immutable",
              "content-disposition": `inline; filename="${fileName.replace(/"/g, "")}"`,
              "x-content-type-options": "nosniff",
            },
          });
        } catch (error) {
          console.error("[asset-serve] failed", error);
          return new Response("Internal server error", { status: 500 });
        }
      },
    },
  },
});
