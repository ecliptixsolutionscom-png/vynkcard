// ============================================================
// VynkCard — Asset Server Functions
// Phase 3A: Durable Asset Pipeline
//
// Stores uploaded images as base64 data URLs in MySQL.
// Returns a durable /api/asset/:id URL that survives browser refresh.
//
// Future: swap the MySQL data URL storage for Cloudflare R2
// by changing the storage layer here — the API contract is unchanged.
//
// SECURITY:
//   - No storage credentials exposed to the browser
//   - File size re-validated server-side
//   - MIME type re-validated server-side
//   - IDs are opaque numeric MySQL primary keys
// ============================================================

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

// ─── Constants ────────────────────────────────────────────────

/** Maximum file size accepted by the server (5 MB base64 ≈ ~7 MB text — mediumtext holds 16 MB). */
const MAX_DATA_URL_BYTES = 7 * 1024 * 1024; // 7 MB encoded

const ALLOWED_MIME_TYPES = new Set(["image/png", "image/jpeg", "image/webp"]);

// ─── Schema ───────────────────────────────────────────────────

const uploadAssetSchema = z.object({
  /** Base64 data URL, e.g. "data:image/png;base64,..." */
  dataUrl: z
    .string()
    .min(10, "dataUrl is required")
    .max(MAX_DATA_URL_BYTES, "Image data is too large. Please choose a smaller image."),
  /** MIME type — re-validated server-side even if client sends it */
  contentType: z.enum(["image/png", "image/jpeg", "image/webp"]),
  /** Original file name for metadata */
  fileName: z.string().max(255),
  /** Optional alt text for accessibility */
  alt: z.string().max(255).optional(),
  /** Optional asset type label — "logo" | "gallery" | "profile" | etc. */
  assetType: z.string().max(64).optional(),
});

// ─── Result type ──────────────────────────────────────────────

export type UploadAssetResult =
  | {
      success: true;
      /** Durable server-relative URL e.g. /api/asset/42 */
      url: string;
      /** MySQL asset row ID — can be used to construct the URL */
      assetId: number;
    }
  | { success: false; message: string };

// ─── Helper ───────────────────────────────────────────────────

function hasMysqlConfig(): boolean {
  const env =
    (globalThis as { __env__?: Record<string, string | undefined> }).__env__ ?? process.env;
  return Boolean(env.MYSQL_HOST && env.MYSQL_USER && env.MYSQL_PASSWORD && env.MYSQL_DATABASE);
}

// ─── uploadAssetFn ────────────────────────────────────────────

/**
 * Upload an image file as a base64 data URL.
 * Validates MIME type and size server-side.
 * Stores the data URL in the MySQL `assets` table.
 * Returns a durable /api/asset/:id URL that persists across browser sessions.
 *
 * Called from the onboarding UI immediately after the user selects an image.
 * The client retains the blob: URL for instant local preview until this
 * call succeeds, then replaces it with the durable URL.
 */
export const uploadAssetFn = createServerFn({ method: "POST" })
  .validator((raw) => uploadAssetSchema.parse(raw))
  .handler(async ({ data }): Promise<UploadAssetResult> => {
    // Re-validate MIME type from the data URL header (defence-in-depth)
    const dataUrlPrefix = data.dataUrl.slice(0, 64);
    const mimeFromDataUrl = dataUrlPrefix.match(/^data:([^;]+);base64,/)?.[1] ?? "";

    if (!ALLOWED_MIME_TYPES.has(mimeFromDataUrl)) {
      return {
        success: false,
        message: "Unsupported image type. Please upload a PNG, JPEG, or WebP image.",
      };
    }

    // Ensure the declared contentType matches what's in the data URL
    if (mimeFromDataUrl !== data.contentType) {
      return {
        success: false,
        message: "Image type mismatch. Please try uploading again.",
      };
    }

    if (!hasMysqlConfig()) {
      // Without MySQL, fall back gracefully — the caller can still use the
      // blob URL as a local preview-only asset.
      return {
        success: false,
        message: "Asset storage is not configured. Images will appear as local previews only.",
      };
    }

    try {
      const { queryMysql, executeMysql, sql } = await import("@/lib/mysql.server");

      // Ensure the assets table exists (idempotent DDL, same as admin.functions.ts)
      await executeMysql(`
        create table if not exists assets (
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
        )
      `);

      await executeMysql(`
        insert into assets (type, url, alt, metadata)
        values (
          ${sql(data.assetType ?? "image")},
          ${sql(data.dataUrl)},
          ${sql(data.alt ?? data.fileName)},
          ${sql(JSON.stringify({ fileName: data.fileName, contentType: data.contentType }))}
        )
      `);

      // Retrieve the auto-increment ID that was just inserted
      const rows = await queryMysql<{ id: string }>(`
        select last_insert_id() as id
      `);

      const rawId = rows[0]?.id;
      if (!rawId) {
        return { success: false, message: "Asset was stored but the ID could not be retrieved." };
      }

      const assetId = parseInt(rawId, 10);
      const url = `/api/asset/${assetId}`;

      return { success: true, url, assetId };
    } catch (error) {
      console.error("[asset-upload] failed", error);
      return {
        success: false,
        message: "Image upload failed. Please try again.",
      };
    }
  });
