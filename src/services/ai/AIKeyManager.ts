// ============================================================
// VynkCard AI Gateway — Key Manager
// Phase 2B
//
// Manages per-provider key pools with:
//   - cooldown on 429 / transient 5xx
//   - permanent invalidation on 401/403
//   - graceful empty-slot handling
//
// State is in-process (module-level singleton).
// Design allows future migration to persistent storage
// without changing the calling interface.
//
// SECURITY:
//   - Raw key values are NEVER logged
//   - Raw key values are NEVER returned to callers beyond
//     the single getNextKey() method used inside AIService
//   - keyId is the only identifier used in logs
// ============================================================

import type { AIErrorCategory } from "./AIProvider";

// ─── Key metadata ────────────────────────────────────────────

interface KeySlot {
  /** Safe identifier for logging — e.g. "GEMINI_KEY_1" */
  readonly keyId: string;
  readonly provider: string;
  /** The actual secret — only used when calling provider */
  readonly value: string;
  /** ms timestamp after which this key can be used again */
  cooldownUntil: number;
  /** Running count of failures (reset on success) */
  failureCount: number;
  /** Permanently unusable — 401/403 received */
  invalid: boolean;
}

// ─── Cooldown durations ──────────────────────────────────────

const COOLDOWN_MS = {
  /** 429 — rate limit: cooldown 60 s, then try again */
  rate_limit: 60_000,
  /** 5xx — provider error: cooldown 15 s */
  provider_error: 15_000,
  /** Timeout — cooldown 10 s */
  timeout: 10_000,
} as const;

// ─── In-process key pool ─────────────────────────────────────

/** Module-level singleton — initialised once per server process */
const pools: Map<string, KeySlot[]> = new Map();

type RuntimeEnv = Record<string, string | undefined>;

function getRuntimeEnv(): RuntimeEnv {
  const cloudflareEnv = (globalThis as { __env__?: RuntimeEnv }).__env__;
  return cloudflareEnv ?? process.env;
}

// ─── Loader ──────────────────────────────────────────────────

/**
 * Load key slots for a provider from process.env.
 * Empty or missing slots are silently skipped.
 * Call once during AIService initialisation.
 *
 * @param provider  e.g. "gemini"
 * @param envNames  e.g. ["GEMINI_API_KEY_1","GEMINI_API_KEY_2","GEMINI_API_KEY_3"]
 */
export function loadKeys(provider: string, envNames: string[]): void {
  // Don't re-initialise — restart required to pick up new env values
  if (pools.has(provider)) return;

  const env = getRuntimeEnv();
  const slots: KeySlot[] = [];
  for (const envName of envNames) {
    const value = env[envName];
    // Skip empty / missing slots — valid in development with only 1 key
    if (!value || value.trim().length === 0) continue;
    slots.push({
      keyId: envName, // safe name for logs — never the value
      provider,
      value,
      cooldownUntil: 0,
      failureCount: 0,
      invalid: false,
    });
  }

  pools.set(provider, slots);
}

// ─── Public API ───────────────────────────────────────────────

export interface AvailableKey {
  keyId: string;
  value: string;
}

/**
 * Return the next usable key for a provider, or null if none available.
 * Skips: invalid keys, keys still in cooldown.
 */
export function getNextKey(provider: string): AvailableKey | null {
  const slots = pools.get(provider) ?? [];
  const now = Date.now();

  for (const slot of slots) {
    if (slot.invalid) continue;
    if (slot.cooldownUntil > now) continue;
    return { keyId: slot.keyId, value: slot.value };
  }
  return null;
}

/**
 * Report a successful use of a key.
 * Resets the failure counter.
 */
export function reportSuccess(provider: string, keyId: string): void {
  const slot = findSlot(provider, keyId);
  if (!slot) return;
  slot.failureCount = 0;
  slot.cooldownUntil = 0;
}

/**
 * Report a failure for a specific key.
 * Applies the correct action based on the error category.
 *
 * Category routing:
 *   bad_request  → do NOT touch the key (request was malformed, not the key)
 *   invalid_key  → mark permanently invalid
 *   rate_limit   → apply cooldown, increment failure count
 *   provider_error → apply shorter cooldown, increment failure count
 *   timeout      → apply short cooldown
 *   parse_error  → do not penalise the key (response was received)
 *   unknown      → short cooldown
 */
export function reportFailure(provider: string, keyId: string, category: AIErrorCategory): void {
  const slot = findSlot(provider, keyId);
  if (!slot) return;

  switch (category) {
    case "bad_request":
    case "parse_error":
      // Key is fine — the request or response was the problem
      return;

    case "invalid_key":
      slot.invalid = true;
      console.error(`[AIKeyManager] Key ${keyId} marked permanently invalid (401/403).`);
      return;

    case "rate_limit":
      slot.failureCount += 1;
      slot.cooldownUntil = Date.now() + COOLDOWN_MS.rate_limit;
      break;

    case "provider_error":
      slot.failureCount += 1;
      slot.cooldownUntil = Date.now() + COOLDOWN_MS.provider_error;
      break;

    case "timeout":
      slot.failureCount += 1;
      slot.cooldownUntil = Date.now() + COOLDOWN_MS.timeout;
      break;

    default:
      slot.failureCount += 1;
      slot.cooldownUntil = Date.now() + COOLDOWN_MS.timeout;
  }
}

/**
 * Check whether a provider has at least one usable key right now.
 */
export function hasUsableKey(provider: string): boolean {
  return getNextKey(provider) !== null;
}

/**
 * Returns a safe status summary for diagnostic logging.
 * Never includes actual key values.
 */
export function getPoolStatus(provider: string): {
  total: number;
  available: number;
  invalid: number;
  coolingDown: number;
} {
  const slots = pools.get(provider) ?? [];
  const now = Date.now();
  return {
    total: slots.length,
    available: slots.filter((s) => !s.invalid && s.cooldownUntil <= now).length,
    invalid: slots.filter((s) => s.invalid).length,
    coolingDown: slots.filter((s) => !s.invalid && s.cooldownUntil > now).length,
  };
}

// ─── Internal helpers ────────────────────────────────────────

function findSlot(provider: string, keyId: string): KeySlot | undefined {
  return (pools.get(provider) ?? []).find((s) => s.keyId === keyId);
}
