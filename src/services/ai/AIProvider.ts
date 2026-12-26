// ============================================================
// VynkCard AI Gateway — Provider Interface
// Phase 2B
//
// Every AI provider (Gemini, Groq, OpenRouter) must implement
// this interface. AIService is provider-agnostic.
//
// SECURITY: This file is server-only.
//   Never import from a client component or route directly.
//   All calls must go through createServerFn() in ai.functions.ts
// ============================================================

import type { AIAnalysis, AIOnboardingData } from "@/components/onboarding/AIOnboarding/types";

// ─── Error Categories ────────────────────────────────────────

/**
 * Normalized error categories across all providers.
 * Used by AIKeyManager to decide whether to rotate/cooldown/abort.
 */
export type AIErrorCategory =
  | "bad_request" // 400 — malformed prompt or schema; do NOT rotate key
  | "invalid_key" // 401/403 — key is invalid or revoked; flag permanently
  | "rate_limit" // 429 — quota or rate limit hit; cooldown and rotate
  | "provider_error" // 5xx — provider-side failure; retry then rotate
  | "timeout" // Network/fetch timeout; retry once then rotate
  | "parse_error" // Response received but JSON/schema validation failed
  | "unknown"; // Catch-all

// ─── Provider Error ──────────────────────────────────────────

export class AIProviderError extends Error {
  readonly category: AIErrorCategory;
  readonly httpStatus?: number;
  readonly provider: string;
  readonly retryable: boolean;

  constructor(opts: {
    message: string;
    category: AIErrorCategory;
    provider: string;
    httpStatus?: number;
  }) {
    super(opts.message);
    this.name = "AIProviderError";
    this.category = opts.category;
    this.provider = opts.provider;
    this.httpStatus = opts.httpStatus;

    // Retryable categories: provider_error and timeout only
    // bad_request: never retry (request is the problem)
    // invalid_key: handled by key rotation, not plain retry
    // rate_limit: handled by cooldown, not plain retry
    // parse_error: retrying the same request will produce the same parse issue
    this.retryable = opts.category === "provider_error" || opts.category === "timeout";
  }
}

// ─── Provider Result ─────────────────────────────────────────

export interface AIProviderResult {
  analysis: AIAnalysis;
  /** Raw provider model used e.g. "gemini-1.5-flash-latest" */
  model: string;
  /** Approximate latency in ms */
  latencyMs: number;
}

// ─── Provider Interface ──────────────────────────────────────

export interface AIProvider {
  /** Unique provider name — used in logs and key lookups */
  readonly name: string;

  /**
   * Analyse a business from normalized onboarding data.
   *
   * MUST:
   * - run server-side only
   * - never log raw API keys
   * - throw AIProviderError with correct category on failure
   * - validate and parse structured JSON output
   * - never return fabricated business claims
   */
  analyzeBusiness(data: AIOnboardingData, apiKey: string): Promise<AIProviderResult>;
}

// ─── HTTP helper — classify status code ─────────────────────

/**
 * Maps an HTTP status code to the correct AIErrorCategory.
 * Used consistently by all provider implementations.
 */
export function classifyHttpStatus(status: number, provider: string): AIErrorCategory {
  if (status === 400) return "bad_request";
  if (status === 401 || status === 403) return "invalid_key";
  if (status === 429) return "rate_limit";
  if (status >= 500 && status < 600) return "provider_error";
  // Unexpected 2xx/3xx or other
  console.error(`[${provider}] unexpected HTTP status ${status}`);
  return "unknown";
}
