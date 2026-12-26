/**
 * VynkCard — Login Rate Limiter
 *
 * Protects loginFn against repeated failed-password attempts.
 *
 * Design decisions
 * ────────────────
 * Key:        Normalized email address (lowercase, trimmed).
 *             Not keyed on IP because no trustworthy IP source is available
 *             inside a Cloudflare Workers / Nitro createServerFn handler.
 *             Using the email prevents arbitrary headers from bypassing the
 *             limit; a real attacker must still guess the correct email.
 *
 * Storage:    In-process Map.  Deliberately mirrors the existing
 *             canSendPasswordReset pattern in email.server.ts so the
 *             codebase stays consistent.
 *
 * ⚠ Limitation: in-process memory is NOT shared across Worker instances
 *   (Cloudflare Workers, multiple Node processes).  In a single-process
 *   local dev or a single-Worker deployment this is effective.  For
 *   multi-instance production deployments, replace the LoginStore
 *   interface implementation with a KV / Durable-Object / Redis adapter.
 *
 * Policy (configurable via constants)
 * ────────────────────────────────────
 * MAX_FAILURES      – maximum consecutive failures before cooldown
 * WINDOW_MS         – sliding window duration
 * COOLDOWN_MS       – lockout duration once MAX_FAILURES is reached
 *                     (separate from WINDOW_MS so we can distinguish
 *                      "slow down" from "locked out")
 *
 * Behaviour
 * ──────────
 * • Attempts are checked BEFORE expensive bcrypt verification.
 * • A locked-out account returns a generic rate-limit response that
 *   does NOT reveal whether the email exists.
 * • Successful login CLEARS the failure record for that email.
 * • The lock is temporary — no permanent account lockout from
 *   unauthenticated requests.
 * • No passwords, hashes, tokens, or secrets are stored or logged.
 */

// ─── Configuration ────────────────────────────────────────────

/** Maximum consecutive failures within the window before lockout. */
export const RATE_LIMIT_MAX_FAILURES = 10;

/** Sliding window length in milliseconds (10 minutes). */
export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;

/** How long a locked-out account must wait before attempting again (15 minutes). */
export const RATE_LIMIT_COOLDOWN_MS = 15 * 60 * 1000;

// ─── Storage interface ────────────────────────────────────────
// Encapsulated so the backend can be swapped without changing callers.

type FailureRecord = {
  /** Timestamps (ms) of recent failed attempts within the window. */
  attempts: number[];
  /** Timestamp when the lockout expires, or null if not locked. */
  lockedUntil: number | null;
};

/**
 * Pluggable store interface.  The default implementation uses an
 * in-process Map.  Replace with a distributed adapter for multi-instance
 * deployments.
 */
export interface LoginStore {
  get(email: string): FailureRecord | undefined;
  set(email: string, record: FailureRecord): void;
  delete(email: string): void;
}

/** Default in-process store. */
class InMemoryLoginStore implements LoginStore {
  private readonly store = new Map<string, FailureRecord>();
  get(email: string) { return this.store.get(email); }
  set(email: string, record: FailureRecord) { this.store.set(email, record); }
  delete(email: string) { this.store.delete(email); }
}

// Singleton — one store per process.
let _store: LoginStore = new InMemoryLoginStore();

/**
 * Replace the backing store (used in tests or for production adapters).
 * Call before any login attempts.
 */
export function setLoginStore(store: LoginStore): void {
  _store = store;
}

/** Reset the default in-process store (for tests). */
export function resetLoginStore(): void {
  _store = new InMemoryLoginStore();
}

// ─── Clock abstraction ────────────────────────────────────────
// Allows tests to inject a deterministic clock.

let _now: () => number = () => Date.now();

/** Override the clock (for tests). Restore by calling with Date.now. */
export function setLoginClock(fn: () => number): void {
  _now = fn;
}

// ─── Public API ───────────────────────────────────────────────

export type RateLimitCheckResult =
  | { allowed: true }
  | { allowed: false; retryAfterMs: number; message: string };

/**
 * Check whether a login attempt is allowed for the given email.
 *
 * Call this BEFORE verifying the password.
 * If it returns { allowed: false }, return the generic error immediately
 * without running bcrypt.
 */
export function checkLoginRateLimit(email: string): RateLimitCheckResult {
  const key = email.toLowerCase().trim();
  const now = _now();
  const record = _store.get(key);

  if (!record) return { allowed: true };

  // ── Active lockout? ───────────────────────────────────────
  if (record.lockedUntil !== null && now < record.lockedUntil) {
    const retryAfterMs = record.lockedUntil - now;
    return {
      allowed: false,
      retryAfterMs,
      // Generic message — does not confirm whether the email exists
      message: "Too many failed attempts. Please wait a few minutes and try again.",
    };
  }

  // Lockout expired — clear the lockout AND all attempts so the cooldown
  // period acts as a full counter reset. Without this, old attempts that
  // are still inside the sliding window would immediately re-trigger a
  // new lockout the moment the clock passes the old expiry.
  if (record.lockedUntil !== null && now >= record.lockedUntil) {
    _store.set(key, { attempts: [], lockedUntil: null });
    return { allowed: true };
  }

  // ── Within-window failures ────────────────────────────────
  const current = _store.get(key);
  const windowAttempts = (current?.attempts ?? []).filter(
    (t) => t > now - RATE_LIMIT_WINDOW_MS,
  );

  if (windowAttempts.length >= RATE_LIMIT_MAX_FAILURES) {
    // Threshold reached — apply cooldown
    const lockedUntil = now + RATE_LIMIT_COOLDOWN_MS;
    _store.set(key, { attempts: windowAttempts, lockedUntil });
    return {
      allowed: false,
      retryAfterMs: RATE_LIMIT_COOLDOWN_MS,
      message: "Too many failed attempts. Please wait a few minutes and try again.",
    };
  }

  return { allowed: true };
}

/**
 * Record a failed login attempt for the given email.
 *
 * Call this when authentication fails (wrong password, user not found,
 * inactive account).  Do NOT call when the rate limit itself blocked the
 * request — that would double-count the attempt.
 */
export function recordLoginFailure(email: string): void {
  const key = email.toLowerCase().trim();
  const now = _now();
  const record = _store.get(key);

  // Prune stale attempts outside the current window
  const windowAttempts = (record?.attempts ?? []).filter(
    (t) => t > now - RATE_LIMIT_WINDOW_MS,
  );
  const newAttempts = [...windowAttempts, now];

  // If this failure pushes us over the threshold, lock immediately
  const lockedUntil =
    newAttempts.length >= RATE_LIMIT_MAX_FAILURES
      ? now + RATE_LIMIT_COOLDOWN_MS
      : (record?.lockedUntil ?? null);

  _store.set(key, { attempts: newAttempts, lockedUntil });
}

/**
 * Clear the rate-limit record for an email after a successful login.
 *
 * This prevents a successfully logged-in user from hitting a limit
 * caused by previous failed attempts.
 */
export function clearLoginFailures(email: string): void {
  _store.delete(email.toLowerCase().trim());
}

/**
 * Return the current failure count for an email (for tests / observability).
 * Returns 0 if no record exists.
 */
export function getFailureCount(email: string): number {
  const key = email.toLowerCase().trim();
  const now = _now();
  const record = _store.get(key);
  if (!record) return 0;
  return record.attempts.filter((t) => t > now - RATE_LIMIT_WINDOW_MS).length;
}

/**
 * Return whether an email is currently locked out.
 */
export function isLockedOut(email: string): boolean {
  const key = email.toLowerCase().trim();
  const now = _now();
  const record = _store.get(key);
  return !!(record?.lockedUntil && now < record.lockedUntil);
}
