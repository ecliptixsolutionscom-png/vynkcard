// ============================================================
// VynkCard Auth — Server Utilities
// Password hashing (bcryptjs), session management, token generation
// LOCAL DEVELOPMENT — no Resend, no email delivery
// ============================================================

import bcrypt from "bcryptjs";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ─── Runtime env helper (mirrors pattern from mysql.server.ts) ─

type RuntimeEnv = Record<string, string | undefined>;

function getRuntimeEnv(): RuntimeEnv {
  const cloudflareEnv = (globalThis as { __env__?: RuntimeEnv }).__env__;
  return cloudflareEnv ?? process.env;
}

function isDevelopment(): boolean {
  const env = getRuntimeEnv();
  return (env["NODE_ENV"] ?? "development") !== "production";
}

function getSessionSecret(): string {
  const env = getRuntimeEnv();
  const secret = env["SESSION_SECRET"];
  if (!secret) {
    throw new Error("SESSION_SECRET is not set. Add it to .env.local (min 32 chars).");
  }
  if (secret.length < 32) {
    throw new Error("SESSION_SECRET must be at least 32 characters.");
  }
  return secret;
}

// ─── Password hashing ───────────────────────────────────────

const BCRYPT_ROUNDS = 12;

type LocalUser = {
  id: string;
  email: string;
  name: string | null;
  password_hash: string | null;
  status: string;
};

type LocalAuthStore = {
  users: LocalUser[];
  sessions: { token: string; userId: string; expiresAt: number }[];
  resetTokens: { tokenHash: string; userId: string; expiresAt: number; used: boolean }[];
};

const emptyLocalStore = (): LocalAuthStore => ({ users: [], sessions: [], resetTokens: [] });

function usesLocalAuth() {
  const env = getRuntimeEnv();
  return (
    isDevelopment() &&
    (!env["MYSQL_HOST"] || !env["MYSQL_USER"] || !env["MYSQL_PASSWORD"] || !env["MYSQL_DATABASE"])
  );
}

function readLocalStore(): LocalAuthStore {
  try {
    const file = join(process.cwd(), ".local-auth", "accounts.json");
    return existsSync(file)
      ? (JSON.parse(readFileSync(file, "utf8")) as LocalAuthStore)
      : emptyLocalStore();
  } catch {
    return emptyLocalStore();
  }
}

function writeLocalStore(store: LocalAuthStore) {
  const directory = join(process.cwd(), ".local-auth");
  if (!existsSync(directory)) mkdirSync(directory, { recursive: true });
  writeFileSync(join(directory, "accounts.json"), JSON.stringify(store, null, 2), "utf8");
}

/**
 * Hash a plaintext password with bcrypt (12 rounds).
 * Never call this with a value that has already been hashed.
 */
export async function hashPassword(plaintext: string): Promise<string> {
  return bcrypt.hash(plaintext, BCRYPT_ROUNDS);
}

/**
 * Verify a plaintext password against a bcrypt hash.
 * Returns true only when they match.
 */
export async function verifyPassword(plaintext: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plaintext, hash);
}

// ─── Secure random token generation ─────────────────────────

/**
 * Generate a cryptographically secure hex token of `byteLength` bytes.
 * Uses Web Crypto — works in Cloudflare Workers & Node.
 */
export function generateSecureToken(byteLength = 32): string {
  const bytes = new Uint8Array(byteLength);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Hash a raw token with SHA-256 for safe DB storage.
 * We store only the hash; never the raw token.
 */
export async function hashToken(raw: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(raw);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// ─── Session cookie ──────────────────────────────────────────

export const SESSION_COOKIE_NAME = "vynk_session";
// 14 days
const SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;
export const SESSION_TTL_SECONDS = SESSION_TTL_MS / 1000;

/**
 * Build the Set-Cookie header string for a new session.
 * HttpOnly, SameSite=Lax. Secure flag is added in production.
 */
export function buildSessionCookie(token: string): string {
  const dev = isDevelopment();
  const maxAge = SESSION_TTL_SECONDS;
  const parts = [
    `${SESSION_COOKIE_NAME}=${token}`,
    `Max-Age=${maxAge}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (!dev) {
    parts.push("Secure");
  }
  return parts.join("; ");
}

/**
 * Build the Set-Cookie header string that clears the session cookie.
 */
export function clearSessionCookie(): string {
  return `${SESSION_COOKIE_NAME}=; Max-Age=0; Path=/; HttpOnly; SameSite=Lax`;
}

/**
 * Extract the session token value from a Cookie header string.
 * Returns null if not found.
 */
export function extractSessionToken(cookieHeader: string | null): string | null {
  if (!cookieHeader) return null;
  for (const part of cookieHeader.split(";")) {
    const [k, v] = part.trim().split("=");
    if (k === SESSION_COOKIE_NAME && v) {
      return decodeURIComponent(v);
    }
  }
  return null;
}

// ─── MySQL session table helpers ────────────────────────────

async function ensureSessionTable() {
  const { executeMysql } = await import("@/lib/mysql.server");
  await executeMysql(`
    create table if not exists sessions (
      id bigint unsigned not null auto_increment,
      session_token varchar(128) not null,
      user_id bigint unsigned not null,
      expires_at datetime not null,
      created_at timestamp not null default current_timestamp,
      primary key (id),
      unique key sessions_token_unique (session_token),
      key sessions_user_id_index (user_id),
      key sessions_expires_at_index (expires_at)
    )
  `);
}

async function ensurePasswordResetTable() {
  const { executeMysql } = await import("@/lib/mysql.server");
  await executeMysql(`
    create table if not exists password_reset_tokens (
      id bigint unsigned not null auto_increment,
      user_id bigint unsigned not null,
      token_hash varchar(128) not null,
      expires_at datetime not null,
      used_at datetime null,
      created_at timestamp not null default current_timestamp,
      primary key (id),
      unique key prt_token_hash_unique (token_hash),
      key prt_user_id_index (user_id),
      key prt_expires_at_index (expires_at)
    )
  `);
}

// ─── DB-backed session operations ───────────────────────────

export interface DbUser {
  id: string;
  email: string;
  name: string | null;
  status: string;
}

/** Create a session row and return the raw token to set as cookie. */
export async function createSession(userId: string): Promise<string> {
  if (usesLocalAuth()) {
    const store = readLocalStore();
    const token = generateSecureToken(32);
    store.sessions = store.sessions.filter((session) => session.expiresAt > Date.now());
    store.sessions.push({ token, userId, expiresAt: Date.now() + SESSION_TTL_MS });
    writeLocalStore(store);
    return token;
  }

  await ensureSessionTable();
  const { executeMysql, sql } = await import("@/lib/mysql.server");

  const token = generateSecureToken(32);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  const expiresAtMysql = expiresAt.toISOString().slice(0, 19).replace("T", " ");

  await executeMysql(`
    insert into sessions (session_token, user_id, expires_at)
    values (${sql(token)}, ${sql(userId)}, ${sql(expiresAtMysql)})
  `);

  return token;
}

/** Look up a valid (non-expired) session. Returns user or null. */
export async function getSessionUser(cookieHeader: string | null): Promise<DbUser | null> {
  const token = extractSessionToken(cookieHeader);
  if (!token) return null;

  if (usesLocalAuth()) {
    const store = readLocalStore();
    const session = store.sessions.find(
      (item) => item.token === token && item.expiresAt > Date.now(),
    );
    const user = session ? store.users.find((item) => item.id === session.userId) : null;
    return user && user.status === "active"
      ? { id: user.id, email: user.email, name: user.name, status: user.status }
      : null;
  }

  await ensureSessionTable();
  const { queryMysql, sql } = await import("@/lib/mysql.server");

  const now = new Date().toISOString().slice(0, 19).replace("T", " ");
  const rows = await queryMysql<{
    id: string;
    email: string;
    name: string | null;
    status: string;
  }>(`
    select u.id, u.email, u.name, u.status
    from sessions s
    join users u on u.id = s.user_id
    where s.session_token = ${sql(token)}
      and s.expires_at > ${sql(now)}
      and u.status = 'active'
    limit 1
  `);

  return rows[0] ?? null;
}

/** Delete all sessions for a user (e.g. after password reset). */
export async function invalidateUserSessions(userId: string): Promise<void> {
  if (usesLocalAuth()) {
    const store = readLocalStore();
    store.sessions = store.sessions.filter((session) => session.userId !== userId);
    writeLocalStore(store);
    return;
  }

  await ensureSessionTable();
  const { executeMysql, sql } = await import("@/lib/mysql.server");
  await executeMysql(`delete from sessions where user_id = ${sql(userId)}`);
}

/** Delete a specific session token (logout). */
export async function deleteSession(cookieHeader: string | null): Promise<void> {
  const token = extractSessionToken(cookieHeader);
  if (!token) return;

  if (usesLocalAuth()) {
    const store = readLocalStore();
    store.sessions = store.sessions.filter((session) => session.token !== token);
    writeLocalStore(store);
    return;
  }

  await ensureSessionTable();
  const { executeMysql, sql } = await import("@/lib/mysql.server");
  await executeMysql(`delete from sessions where session_token = ${sql(token)}`);
}

// ─── Password reset token operations ────────────────────────

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 60 minutes

export interface ResetTokenResult {
  /** Raw token — to be placed in the reset URL. Never stored in DB. */
  rawToken: string;
  /** Development-only reset URL. Never shown in production. */
}

/** Create a password reset token for a userId. Returns raw token for dev display. */
export async function createPasswordResetToken(userId: string): Promise<ResetTokenResult> {
  if (usesLocalAuth()) {
    const store = readLocalStore();
    const rawToken = generateSecureToken(32);
    const tokenHash = await hashToken(rawToken);
    store.resetTokens = store.resetTokens.filter(
      (item) => item.userId !== userId && item.expiresAt > Date.now(),
    );
    store.resetTokens.push({
      tokenHash,
      userId,
      expiresAt: Date.now() + RESET_TOKEN_TTL_MS,
      used: false,
    });
    writeLocalStore(store);
    return { rawToken };
  }

  await ensurePasswordResetTable();
  const { executeMysql, sql } = await import("@/lib/mysql.server");

  // Invalidate any previous unused tokens for this user
  await executeMysql(`
    delete from password_reset_tokens
    where user_id = ${sql(userId)} and used_at is null
  `);

  const rawToken = generateSecureToken(32);
  const tokenHash = await hashToken(rawToken);
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);
  const expiresAtMysql = expiresAt.toISOString().slice(0, 19).replace("T", " ");

  await executeMysql(`
    insert into password_reset_tokens (user_id, token_hash, expires_at)
    values (${sql(userId)}, ${sql(tokenHash)}, ${sql(expiresAtMysql)})
  `);

  // Only expose raw token + URL in development — NEVER in production
  return { rawToken };
}

export interface ResetTokenValidation {
  valid: boolean;
  userId?: string;
  error?: "not_found" | "expired" | "used";
}

/** Validate a raw reset token. Returns userId on success. */
export async function validateResetToken(rawToken: string): Promise<ResetTokenValidation> {
  if (usesLocalAuth()) {
    const tokenHash = await hashToken(rawToken);
    const token = readLocalStore().resetTokens.find((item) => item.tokenHash === tokenHash);
    if (!token) return { valid: false, error: "not_found" };
    if (token.used) return { valid: false, error: "used" };
    if (token.expiresAt <= Date.now()) return { valid: false, error: "expired" };
    return { valid: true, userId: token.userId };
  }

  await ensurePasswordResetTable();
  const { queryMysql, sql } = await import("@/lib/mysql.server");

  const tokenHash = await hashToken(rawToken);
  const now = new Date().toISOString().slice(0, 19).replace("T", " ");

  const rows = await queryMysql<{
    id: string;
    user_id: string;
    expires_at: string;
    used_at: string | null;
  }>(`
    select id, user_id, expires_at, used_at
    from password_reset_tokens
    where token_hash = ${sql(tokenHash)}
    limit 1
  `);

  const row = rows[0];
  if (!row) return { valid: false, error: "not_found" };
  if (row.used_at) return { valid: false, error: "used" };

  // expires_at from DB comes back as a string — compare lexicographically (ISO safe)
  const expiresAtStr = row.expires_at.toString().replace("T", " ").slice(0, 19);
  if (expiresAtStr <= now) return { valid: false, error: "expired" };

  return { valid: true, userId: row.user_id };
}

/** Mark a reset token as used. */
export async function consumeResetToken(rawToken: string): Promise<void> {
  if (usesLocalAuth()) {
    const store = readLocalStore();
    const tokenHash = await hashToken(rawToken);
    const token = store.resetTokens.find((item) => item.tokenHash === tokenHash);
    if (token) token.used = true;
    writeLocalStore(store);
    return;
  }

  await ensurePasswordResetTable();
  const { executeMysql, sql } = await import("@/lib/mysql.server");

  const tokenHash = await hashToken(rawToken);
  const now = new Date().toISOString().slice(0, 19).replace("T", " ");

  await executeMysql(`
    update password_reset_tokens
    set used_at = ${sql(now)}
    where token_hash = ${sql(tokenHash)}
  `);
}

// ─── User lookup helpers ─────────────────────────────────────

/** Find a user by email (case-insensitive via LOWER). */
export async function findUserByEmail(email: string): Promise<{
  id: string;
  email: string;
  name: string | null;
  password_hash: string | null;
  status: string;
} | null> {
  if (usesLocalAuth()) {
    return (
      readLocalStore().users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ??
      null
    );
  }

  const { queryMysql, sql } = await import("@/lib/mysql.server");

  const rows = await queryMysql<{
    id: string;
    email: string;
    name: string | null;
    password_hash: string | null;
    status: string;
  }>(`
    select id, email, name, password_hash, status
    from users
    where lower(email) = lower(${sql(email)})
    limit 1
  `);

  return rows[0] ?? null;
}

/** Create a new user row and return the new user's id. */
export async function createUser(
  email: string,
  name: string,
  passwordHash: string,
): Promise<string> {
  if (usesLocalAuth()) {
    const store = readLocalStore();
    const id = `local_${Date.now().toString(36)}_${generateSecureToken(4)}`;
    store.users.push({
      id,
      email: email.toLowerCase().trim(),
      name: name.trim(),
      password_hash: passwordHash,
      status: "active",
    });
    writeLocalStore(store);
    return id;
  }

  const { queryMysql, executeMysql, sql } = await import("@/lib/mysql.server");

  await executeMysql(`
    insert into users (email, name, password_hash, status)
    values (${sql(email.toLowerCase().trim())}, ${sql(name.trim())}, ${sql(passwordHash)}, 'active')
  `);

  const rows = await queryMysql<{ id: string }>(`
    select id from users
    where lower(email) = lower(${sql(email)})
    limit 1
  `);

  const id = rows[0]?.id;
  if (!id) throw new Error("User was inserted but could not be retrieved.");
  return id;
}

/** Update a user's password_hash by userId. */
export async function updatePasswordHash(userId: string, newHash: string): Promise<void> {
  if (usesLocalAuth()) {
    const store = readLocalStore();
    const user = store.users.find((item) => item.id === userId);
    if (user) user.password_hash = newHash;
    writeLocalStore(store);
    return;
  }

  const { executeMysql, sql } = await import("@/lib/mysql.server");
  await executeMysql(`
    update users
    set password_hash = ${sql(newHash)},
        updated_at = current_timestamp
    where id = ${sql(userId)}
  `);
}

// ─── Payment state check (server-side) ──────────────────────

/**
 * Check if a user has a completed payment in the payments table.
 * Returns true when at least one payment row with status 'captured' or 'paid' exists.
 * Never trust client-side payment flags.
 *
 * In local development mode (no MySQL), returns true for any active authenticated
 * user so they are routed to the dashboard instead of the payment page.
 * The Razorpay payment gate is a production/MySQL concern only.
 */
export async function userHasPaid(userId: string): Promise<boolean> {
  if (usesLocalAuth()) {
    // Local dev: no payment system. Return true if the user is active
    // so the post-login redirect goes to /dashboard, not /create?stage=payment.
    const store = readLocalStore();
    return store.users.some((u) => u.id === userId && u.status === "active");
  }

  const { queryMysql, sql } = await import("@/lib/mysql.server");
  const rows = await queryMysql<{ cnt: string }>(`
    select count(*) as cnt
    from payments
    where user_id = ${sql(userId)}
      and status in ('captured', 'paid')
    limit 1
  `);
  return parseInt(rows[0]?.cnt ?? "0", 10) > 0;
}

// ─── Admin role checks ───────────────────────────────────────

/**
 * Check if a user has an admin role.
 *
 * MySQL mode: queries the existing `user_roles` table
 *   (role = 'admin' is treated as super-admin for Phase 1 of the admin panel).
 *
 * Local dev mode (no MySQL): checks the ADMIN_USER_IDS environment variable
 *   which is a comma-separated list of local user IDs that should be admins.
 *   Example: ADMIN_USER_IDS=local_muqwb0h1_fd999671
 *
 * NEVER trust a client-supplied admin flag.
 * This function must be called server-side on every admin request.
 */
export async function isAdminUser(userId: string): Promise<boolean> {
  if (usesLocalAuth()) {
    const env = getRuntimeEnv();
    const adminIds = (env["ADMIN_USER_IDS"] ?? "")
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);
    return adminIds.includes(userId);
  }

  const { queryMysql, sql } = await import("@/lib/mysql.server");
  const rows = await queryMysql<{ id: string }>(`
    select id from user_roles
    where user_id = ${sql(userId)}
      and role = 'admin'
    limit 1
  `);
  return rows.length > 0;
}

/**
 * Get the admin role for a user, or null if they are not an admin.
 * Returns 'admin' when the user has the admin role in user_roles.
 * In local dev mode returns 'admin' if userId is in ADMIN_USER_IDS.
 */
export async function getAdminRole(userId: string): Promise<"admin" | null> {
  const isAdmin = await isAdminUser(userId);
  return isAdmin ? "admin" : null;
}

/**
 * Write an entry to the admin_audit_log table.
 * In local dev mode, writes to .local-admin/audit.json instead.
 * Fails silently — audit logging must never break the main action.
 */
export async function writeAdminAuditLog(entry: {
  adminUserId: string;
  action: string;
  targetType?: string;
  targetId?: string;
  detail?: string;
}): Promise<void> {
  try {
    if (usesLocalAuth()) {
      // Persist to local JSON audit file in dev mode
      const { existsSync, readFileSync, writeFileSync, mkdirSync } = await import("node:fs");
      const { join } = await import("node:path");
      const dir = join(process.cwd(), ".local-admin");
      const file = join(dir, "audit.json");
      if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
      type Entry = {
        id: string; adminUserId: string; action: string;
        targetType: string | null; targetId: string | null;
        detail: string | null; created_at: string;
      };
      const existing: Entry[] = existsSync(file)
        ? (JSON.parse(readFileSync(file, "utf8")) as Entry[])
        : [];
      existing.unshift({
        id: `audit_${Date.now().toString(36)}`,
        adminUserId: entry.adminUserId,
        action: entry.action,
        targetType: entry.targetType ?? null,
        targetId: entry.targetId ?? null,
        detail: entry.detail ?? null,
        created_at: new Date().toISOString(),
      });
      writeFileSync(file, JSON.stringify(existing.slice(0, 500), null, 2), "utf8");
      return;
    }

    const { executeMysql, sql } = await import("@/lib/mysql.server");
    await executeMysql(`
      insert into admin_audit_logs (admin_user_id, action, target_type, target_id, detail)
      values (
        ${sql(entry.adminUserId)},
        ${sql(entry.action)},
        ${sql(entry.targetType ?? null)},
        ${sql(entry.targetId ?? null)},
        ${sql(entry.detail ?? null)}
      )
    `);
  } catch {
    // Silently ignore audit log failures
  }
}
