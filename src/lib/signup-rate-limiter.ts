/**
 * VynkCard — Signup Rate Limiter
 *
 * Multi-layer protection against signup abuse.
 *
 * ─────────────────────────────────────────────────────────────
 * WHY THREE LAYERS?
 * ─────────────────────────────────────────────────────────────
 *
 * Layer 1 — Per-email limit
 *   Prevents repeated signup attempts against the same email
 *   address (including hammering an already-registered address).
 *   Key: normalized email (lowercase, trimmed).
 *   Does NOT reveal whether the email is already registered.
 *
 * Layer 2 — Per-IP limit
 *   Prevents one IP from creating many accounts rapidly.
 *   Uses a HIGHER threshold than per-email to avoid blocking
 *   shared IPs (NAT, offices, universities).
 *   Key: trusted client IP (see IP extraction notes below).
 *
 * Layer 3 — Global limit (process-level flood guard)
 *   Caps total signup attempts across all IPs in a short window.
 *   Defends against distributed floods where no single IP or
 *   email exceeds its individual limit.
 *   ⚠ BLOCKED in distributed deployment — in-process only.
 *
 * ─────────────────────────────────────────────────────────────
 * IP EXTRACTION POLICY
 * ─────────────────────────────────────────────────────────────
 *
 * Trusted:
 *   CF-Connecting-IP — set by Cloudflare's edge, not spoofable
 *   when the Worker is behind Cloudflare proxy (production).
 *
 * Untrusted by default:
 *   X-Forwarded-For — can be spoofed by the client; used ONLY
 *   as a last resort in local development where Cloudflare is
 *   not present and the value comes from a trusted local proxy.
 *
 * If no IP can be extracted, the IP layer is skipped (not
 * blocked) to avoid denying all local-dev signups.
 * The email layer always applies.
 *
 * ─────────────────────────────────────────────────────────────
 * ENUMERATION PROTECTION
 * ─────────────────────────────────────────────────────────────
 *
 * A "duplicate email" attempt is counted as a signup attempt
 * for rate-limiting purposes — even though signupFn returns a
 * "already exists" message. This prevents an attacker from
 * probing registered addresses freely. The rate-limit response
 * is identical to other block responses and does not reveal
 * whether the email is registered.
 *
 * ─────────────────────────────────────────────────────────────
 * DISTRIBUTED / PRODUCTION LIMITATION
 * ─────────────────────────────────────────────────────────────
 *
 * ALL three stores use in-process Maps. In Cloudflare Workers
 * each isolate has independent memory. The IP and global layers
 * provide zero cross-isolate protection in a multi-instance
 * deployment. The email layer is similarly limited.
 *
 * Production hardening requires replacing SignupStore with a
 * Cloudflare Durable Object, KV, or equivalent shared backend.
 * The interface is designed for that swap — callers do not change.
 *
 * ─────────────────────────────────────────────────────────────
 * DATA MINIMISATION
 * ─────────────────────────────────────────────────────────────
 *
 * • Email addresses and IP addresses are stored as-is in memory
 *   only for the duration of the rate-limit window.
 * • Neither is written to disk, logs, or any persistent store.
 * • No passwords, hashes, tokens, or personal details are stored.
 * • Counters are pruned automatically once the window expires.
 */

// ─── Configuration ────────────────────────────────────────────

/** Layer 1 — per-email attempts within the window before cooldown. */
export const EMAIL_MAX_ATTEMPTS   = 5;
/** Sliding window for per-email tracking (30 minutes). */
export const EMAIL_WINDOW_MS      = 30 * 60 * 1000;
/** Cooldown for a locked-out email (60 minutes). */
export const EMAIL_COOLDOWN_MS    = 60 * 60 * 1000;

/**
 * Layer 2 — per-IP attempts within the window before cooldown.
 * Higher than per-email to allow legitimate shared IPs (offices, NAT).
 */
export const IP_MAX_ATTEMPTS      = 20;
/** Sliding window for per-IP tracking (60 minutes). */
export const IP_WINDOW_MS         = 60 * 60 * 1000;
/** Cooldown for a locked-out IP (30 minutes). */
export const IP_COOLDOWN_MS       = 30 * 60 * 1000;

/**
 * Layer 3 — global attempts across ALL IPs in the window.
 * ⚠ In-process only. No cross-isolate coordination.
 */
export const GLOBAL_MAX_ATTEMPTS  = 200;
/** Sliding window for global tracking (10 minutes). */
export const GLOBAL_WINDOW_MS     = 10 * 60 * 1000;
/** Cooldown for global lock (5 minutes). */
export const GLOBAL_COOLDOWN_MS   = 5 * 60 * 1000;

// ─── Store abstraction ────────────────────────────────────────
// All three layers use the same interface so any one can be
// replaced with a distributed adapter independently.

type AttemptRecord = {
  /** Timestamps (ms) of recent attempts within the window. */
  attempts: number[];
  /** Expiry timestamp of an active cooldown, or null. */
  lockedUntil: number | null;
};

export interface SignupStore {
  get(key: string): AttemptRecord | undefined;
  set(key: string, record: AttemptRecord): void;
  delete(key: string): void;
}

class InMemorySignupStore implements SignupStore {
  private readonly map = new Map<string, AttemptRecord>();
  get(key: string) { return this.map.get(key); }
  set(key: string, record: AttemptRecord) { this.map.set(key, record); }
  delete(key: string) { this.map.delete(key); }
}

// One store per layer — all in-process by default.
let _emailStore: SignupStore  = new InMemorySignupStore();
let _ipStore: SignupStore     = new InMemorySignupStore();
let _globalStore: SignupStore = new InMemorySignupStore();

/** Replace the per-email store (tests / distributed adapters). */
export function setSignupEmailStore(s: SignupStore):  void { _emailStore  = s; }
/** Replace the per-IP store (tests / distributed adapters). */
export function setSignupIpStore(s: SignupStore):     void { _ipStore     = s; }
/** Replace the global store (tests / distributed adapters). */
export function setSignupGlobalStore(s: SignupStore): void { _globalStore = s; }

/** Reset all stores to fresh in-memory instances (for tests). */
export function resetSignupStores(): void {
  _emailStore  = new InMemorySignupStore();
  _ipStore     = new InMemorySignupStore();
  _globalStore = new InMemorySignupStore();
}

// ─── Clock abstraction ────────────────────────────────────────

let _now: () => number = () => Date.now();
export function setSignupClock(fn: () => number): void { _now = fn; }

// ─── Generic sliding-window helper ───────────────────────────

function checkWindow(
  store: SignupStore,
  key: string,
  maxAttempts: number,
  windowMs: number,
  cooldownMs: number,
  now: number,
): { blocked: boolean; retryAfterMs?: number } {
  const record = store.get(key);
  if (!record) return { blocked: false };

  // Active lockout?
  if (record.lockedUntil !== null && now < record.lockedUntil) {
    return { blocked: true, retryAfterMs: record.lockedUntil - now };
  }

  // Lockout has expired — clear it AND clear all attempts so the
  // cooldown acts as a full reset. Without this, old attempts that
  // are still inside the sliding window would immediately re-trigger
  // a new lockout the moment the clock advances past the old one.
  if (record.lockedUntil !== null && now >= record.lockedUntil) {
    store.set(key, { attempts: [], lockedUntil: null });
    return { blocked: false };
  }

  // No lockout — prune stale entries and check threshold
  const fresh = record.attempts.filter((t) => t > now - windowMs);
  if (fresh.length !== record.attempts.length) {
    store.set(key, { attempts: fresh, lockedUntil: null });
  }

  if (fresh.length >= maxAttempts) {
    const lockedUntil = now + cooldownMs;
    store.set(key, { attempts: fresh, lockedUntil });
    return { blocked: true, retryAfterMs: cooldownMs };
  }

  return { blocked: false };
}

function recordAttempt(
  store: SignupStore,
  key: string,
  maxAttempts: number,
  windowMs: number,
  cooldownMs: number,
  now: number,
): void {
  const record = store.get(key);
  const fresh  = (record?.attempts ?? []).filter((t) => t > now - windowMs);
  const next   = [...fresh, now];
  const lockedUntil = next.length >= maxAttempts
    ? now + cooldownMs
    : (record?.lockedUntil ?? null);
  store.set(key, { attempts: next, lockedUntil });
}

// ─── Public result type ───────────────────────────────────────

export type SignupRateLimitResult =
  | { allowed: true }
  | {
      allowed: false;
      /** Which layer triggered the block (for internal observability — never expose to client). */
      layer: "email" | "ip" | "global";
      retryAfterMs: number;
      /** Generic message — safe to return verbatim to the end user. */
      message: string;
    };

const GENERIC_BLOCK_MESSAGE =
  "Too many signup attempts. Please wait a few minutes and try again.";

// ─── IP extraction ────────────────────────────────────────────

/**
 * Extract the most trustworthy client IP available in the request context.
 *
 * Priority:
 *   1. CF-Connecting-IP  — set by Cloudflare, not spoofable via the origin
 *   2. X-Forwarded-For   — only used in local dev; explicitly marked untrusted
 *
 * Returns null when no IP can be identified (local dev without a proxy).
 * Callers must NOT block requests solely because the IP is unavailable.
 *
 * @param getHeader - function that returns a header value by name (case-insensitive)
 */
export function extractTrustedIp(
  getHeader: (name: string) => string | null | undefined,
): string | null {
  // 1. Cloudflare trusted header (production)
  const cfIp = getHeader("CF-Connecting-IP")?.trim();
  if (cfIp && isValidIpish(cfIp)) return cfIp;

  // 2. X-Forwarded-For — take the FIRST (leftmost) entry which is the
  //    original client in a trusted-proxy chain.  Never trust this in
  //    production without verifying the proxy is Cloudflare.
  const xff = getHeader("X-Forwarded-For")?.trim();
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first && isValidIpish(first)) return first;
  }

  return null;
}

/**
 * Minimal IP address shape validator.
 * Accepts IPv4 and IPv6; rejects empty strings, hostnames, and obvious garbage.
 * Not a full RFC validator — the goal is to reject clearly non-IP values.
 */
function isValidIpish(value: string): boolean {
  if (!value || value.length > 45) return false;
  // IPv4: digits and dots
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(value)) return true;
  // IPv6: hex and colons (including compressed :: forms)
  if (/^[0-9a-fA-F:]{3,39}$/.test(value)) return true;
  return false;
}

// ─── Main API ─────────────────────────────────────────────────

/**
 * Check whether a signup attempt is allowed.
 *
 * Call this BEFORE creating the user or hashing the password.
 * If it returns { allowed: false }, return the generic message
 * to the caller without revealing which layer blocked or whether
 * the email is registered.
 *
 * @param email    - raw email from the signup form (normalized internally)
 * @param clientIp - extracted IP (use extractTrustedIp); null skips IP layer
 */
export function checkSignupRateLimit(
  email: string,
  clientIp: string | null,
): SignupRateLimitResult {
  const emailKey  = email.toLowerCase().trim();
  const now       = _now();

  // ── Layer 1: per-email ─────────────────────────────────────
  const emailCheck = checkWindow(
    _emailStore, emailKey,
    EMAIL_MAX_ATTEMPTS, EMAIL_WINDOW_MS, EMAIL_COOLDOWN_MS, now,
  );
  if (emailCheck.blocked) {
    return { allowed: false, layer: "email", retryAfterMs: emailCheck.retryAfterMs!, message: GENERIC_BLOCK_MESSAGE };
  }

  // ── Layer 2: per-IP (skipped when IP unavailable) ──────────
  if (clientIp) {
    const ipCheck = checkWindow(
      _ipStore, clientIp,
      IP_MAX_ATTEMPTS, IP_WINDOW_MS, IP_COOLDOWN_MS, now,
    );
    if (ipCheck.blocked) {
      return { allowed: false, layer: "ip", retryAfterMs: ipCheck.retryAfterMs!, message: GENERIC_BLOCK_MESSAGE };
    }
  }

  // ── Layer 3: global flood guard ────────────────────────────
  // ⚠ In-process only — does NOT protect across Worker isolates.
  const globalCheck = checkWindow(
    _globalStore, "__global__",
    GLOBAL_MAX_ATTEMPTS, GLOBAL_WINDOW_MS, GLOBAL_COOLDOWN_MS, now,
  );
  if (globalCheck.blocked) {
    return { allowed: false, layer: "global", retryAfterMs: globalCheck.retryAfterMs!, message: GENERIC_BLOCK_MESSAGE };
  }

  return { allowed: true };
}

/**
 * Record a signup attempt (successful or failed) for all applicable layers.
 *
 * Call this AFTER checkSignupRateLimit returns { allowed: true } and
 * BEFORE returning the result to the client — regardless of whether
 * the signup succeeded or the email was already taken.
 * This ensures duplicate-email probing consumes quota.
 *
 * Do NOT call when checkSignupRateLimit returned { allowed: false } —
 * that would double-count blocked requests.
 */
export function recordSignupAttempt(
  email: string,
  clientIp: string | null,
): void {
  const emailKey = email.toLowerCase().trim();
  const now      = _now();

  recordAttempt(_emailStore, emailKey,     EMAIL_MAX_ATTEMPTS,  EMAIL_WINDOW_MS,  EMAIL_COOLDOWN_MS,  now);
  if (clientIp) {
    recordAttempt(_ipStore, clientIp,      IP_MAX_ATTEMPTS,     IP_WINDOW_MS,     IP_COOLDOWN_MS,     now);
  }
  // Global counter always increments
  recordAttempt(_globalStore, "__global__", GLOBAL_MAX_ATTEMPTS, GLOBAL_WINDOW_MS, GLOBAL_COOLDOWN_MS, now);
}

// ─── Observability helpers (for tests) ───────────────────────

/** Current in-window attempt count for an email. */
export function getEmailAttemptCount(email: string): number {
  const key  = email.toLowerCase().trim();
  const now  = _now();
  const rec  = _emailStore.get(key);
  return (rec?.attempts ?? []).filter((t) => t > now - EMAIL_WINDOW_MS).length;
}

/** Current in-window attempt count for an IP. */
export function getIpAttemptCount(ip: string): number {
  const now = _now();
  const rec = _ipStore.get(ip);
  return (rec?.attempts ?? []).filter((t) => t > now - IP_WINDOW_MS).length;
}

/** Current in-window global attempt count. */
export function getGlobalAttemptCount(): number {
  const now = _now();
  const rec = _globalStore.get("__global__");
  return (rec?.attempts ?? []).filter((t) => t > now - GLOBAL_WINDOW_MS).length;
}

/** Whether an email is currently in cooldown. */
export function isEmailLockedOut(email: string): boolean {
  const now = _now();
  const rec = _emailStore.get(email.toLowerCase().trim());
  return !!(rec?.lockedUntil && now < rec.lockedUntil);
}

/** Whether an IP is currently in cooldown. */
export function isIpLockedOut(ip: string): boolean {
  const now = _now();
  const rec = _ipStore.get(ip);
  return !!(rec?.lockedUntil && now < rec.lockedUntil);
}
