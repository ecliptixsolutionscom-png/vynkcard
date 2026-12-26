// ============================================================
// VynkCard AI Gateway — Error Logger
// Phase 2B
//
// Server-side structured logging for every AI request.
// Frontend receives ONLY safe generic error messages.
//
// NEVER logs:
//   - Raw API key values
//   - Authorization header contents
//   - Full provider error bodies (may contain key hints)
//   - Internal file paths in production
//   - Stack traces to the client
// ============================================================

import type { AIErrorCategory } from "./AIProvider";

// ─── Log entry schema ────────────────────────────────────────

export interface AIRequestLog {
  requestId: string;
  provider: string;
  model: string;
  /** Safe key identifier e.g. "GEMINI_API_KEY_1" — never the value */
  keyId: string;
  /** High-level task name e.g. "analyzeBusiness" */
  task: string;
  httpStatus?: number;
  errorCategory?: AIErrorCategory;
  /** Total wall-clock time in ms */
  latencyMs: number;
  retryCount: number;
  /** Whether a fallback provider was ultimately used */
  fallbackUsed: boolean;
  /** Whether the request ultimately succeeded */
  success: boolean;
  timestamp: string; // ISO 8601
}

// ─── Safe client-facing messages ────────────────────────────

/** Map of error categories to safe user-facing messages */
const SAFE_CLIENT_MESSAGES: Record<AIErrorCategory | "success" | "all_failed", string> = {
  bad_request: "We couldn't process your business details. Please check your inputs and try again.",
  invalid_key: "Something went wrong while analysing your business. Please try again.",
  rate_limit: "VynkCard AI is experiencing high demand. Please try again in a moment.",
  provider_error: "We couldn't generate your business analysis right now. Please try again.",
  timeout: "The analysis took too long to complete. Please try again.",
  parse_error: "We couldn't generate your business analysis right now. Please try again.",
  unknown: "Something went wrong while analysing your business. Please try again.",
  success: "",
  all_failed: "VynkCard AI is temporarily unavailable. Please try again in a few minutes.",
};

export function getSafeClientMessage(category: AIErrorCategory | "all_failed"): string {
  return SAFE_CLIENT_MESSAGES[category] ?? SAFE_CLIENT_MESSAGES.unknown;
}

// ─── Logger ──────────────────────────────────────────────────

/**
 * Log a completed AI request.
 * Uses console.error for failures and console.info for success.
 * The existing error-capture.ts in src/lib will capture these.
 *
 * Phase 3+: route to a database logging table or external service.
 */
export function logAIRequest(entry: AIRequestLog): void {
  // Build a sanitized log object — no secret values
  const logLine = {
    requestId: entry.requestId,
    provider: entry.provider,
    model: entry.model,
    keyId: entry.keyId, // identifier only, never the value
    task: entry.task,
    success: entry.success,
    httpStatus: entry.httpStatus,
    errorCategory: entry.errorCategory,
    latencyMs: entry.latencyMs,
    retryCount: entry.retryCount,
    fallbackUsed: entry.fallbackUsed,
    timestamp: entry.timestamp,
  };

  if (entry.success) {
    console.info(`[AIGateway] ${JSON.stringify(logLine)}`);
  } else {
    console.error(`[AIGateway] ${JSON.stringify(logLine)}`);
  }

  void persistAIRequestLog(logLine);
}

async function persistAIRequestLog(logLine: {
  requestId: string;
  provider: string;
  model: string;
  keyId: string;
  task: string;
  success: boolean;
  httpStatus?: number;
  errorCategory?: AIErrorCategory;
  latencyMs: number;
  retryCount: number;
  fallbackUsed: boolean;
  timestamp: string;
}) {
  try {
    const [{ ensureProductionTables }, { executeMysql }] = await Promise.all([
      import("@/lib/admin.functions"),
      import("@/lib/mysql.server"),
    ]);
    await ensureProductionTables();
    await executeMysql(
      `insert into ai_logs (request_id, provider, model, success, error_category, latency_ms, payload)
       values (?, ?, ?, ?, ?, ?, cast(? as json))`,
      [
        logLine.requestId,
        logLine.provider,
        logLine.model,
        logLine.success ? 1 : 0,
        logLine.errorCategory ?? null,
        logLine.latencyMs,
        JSON.stringify(logLine),
      ],
    );
  } catch (error) {
    console.warn("[AIGateway] AI log database write skipped", {
      message: error instanceof Error ? error.message : String(error),
    });
  }
}

/**
 * Generate a safe request ID.
 * Uses the native Node 20 crypto.randomUUID() — no package needed.
 */
export function generateRequestId(): string {
  // crypto.randomUUID is available in Node 20+ globally
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  // Fallback for environments without crypto global
  return `req-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}
