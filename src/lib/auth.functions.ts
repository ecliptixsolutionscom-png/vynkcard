// ============================================================
// VynkCard Auth — Server Functions (TanStack Start createServerFn)
// signupFn, loginFn, logoutFn, getCurrentUserFn,
// forgotPasswordFn, resetPasswordFn, getPaymentStatusFn
//
// LOCAL DEVELOPMENT — no Resend, no email delivery
// Dev-only reset link is shown inline. Never shown in production.
// ============================================================

import { createServerFn } from "@tanstack/react-start";
import { getCookie, setCookie, deleteCookie } from "@tanstack/react-start/server";
import { z } from "zod";

// Mirror the constants from auth.server to avoid a top-level import of that
// server-only module (which pulls in bcryptjs) into the client bundle.
const SESSION_COOKIE_NAME = "vynk_session";
// 14 days in seconds
const SESSION_TTL_SECONDS = 14 * 24 * 60 * 60;

// ─── Validation schemas ─────────────────────────────────────

const signupSchema = z.object({
  name: z.string().min(1, "Name is required.").max(191),
  email: z.string().min(1, "Email is required.").email("Enter a valid email address.").max(191),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
  /** Optional draft slug to associate with the new user account. */
  draftSlug: z.string().max(96).optional(),
});

const loginSchema = z.object({
  email: z.string().min(1, "Email is required.").email("Enter a valid email address.").max(191),
  password: z.string().min(1, "Password is required.").max(128),
  /** Optional draft slug to associate after login. */
  draftSlug: z.string().max(96).optional(),
});

const forgotPasswordSchema = z.object({
  email: z.string().min(1, "Email is required.").email("Enter a valid email address.").max(191),
});

const resetPasswordSchema = z.object({
  token: z.string().min(1, "Reset token is required."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128, "Password is too long."),
  confirmPassword: z.string().min(1, "Please confirm your password."),
});

// ─── Helpers ────────────────────────────────────────────────

function hasMysqlConfig(): boolean {
  const env =
    (globalThis as { __env__?: Record<string, string | undefined> }).__env__ ?? process.env;
  return Boolean(env.MYSQL_HOST && env.MYSQL_USER && env.MYSQL_PASSWORD && env.MYSQL_DATABASE);
}

function getBaseUrl(): string {
  // In Cloudflare Workers / Nitro, use the HOST env or fallback for dev
  const env =
    (globalThis as { __env__?: Record<string, string | undefined> }).__env__ ?? process.env;
  const host = env["APP_URL"] ?? env["HOST"] ?? env["VYNKCARD_BASE_URL"] ?? "http://localhost:8080";
  return host.startsWith("http") ? host : `https://${host}`;
}

function isDevelopment(): boolean {
  const env =
    (globalThis as { __env__?: Record<string, string | undefined> }).__env__ ?? process.env;
  return (env["NODE_ENV"] ?? "development") !== "production";
}

/** Associate an existing draft card (by slug) with a user_id. */
async function claimDraft(slug: string, userId: string): Promise<void> {
  if (!hasMysqlConfig()) {
    const { claimLocalPublicCard } = await import("@/lib/local-public-cards.server");
    await claimLocalPublicCard(slug, userId);
    return;
  }
  const { executeMysql, sql } = await import("@/lib/mysql.server");
  await executeMysql(`
    update cards
    set user_id = ${sql(userId)},
        updated_at = current_timestamp
    where slug = ${sql(slug)}
      and (user_id is null or user_id = ${sql(userId)})
    limit 1
  `);
}

// ─── signupFn ────────────────────────────────────────────────

export type SignupResult = { success: true; email: string } | { success: false; message: string };

export const signupFn = createServerFn({ method: "POST" })
  .validator((raw) => signupSchema.parse(raw))
  .handler(async ({ data }): Promise<SignupResult> => {
    const { findUserByEmail, hashPassword, createUser, createSession } =
      await import("@/lib/auth.server");

    const normalizedEmail = data.email.toLowerCase().trim();

    // ── Rate-limit check — runs BEFORE any DB query or bcrypt ──
    // Three layers: per-email, per-IP, global flood guard.
    const { checkSignupRateLimit, recordSignupAttempt, extractTrustedIp } =
      await import("@/lib/signup-rate-limiter");
    const { getRequestHeader } = await import("@tanstack/react-start/server");

    // Extract the most trustworthy IP available.
    // CF-Connecting-IP is trusted (Cloudflare sets it).
    // X-Forwarded-For is accepted only as a local-dev fallback.
    const clientIp = extractTrustedIp((name) => getRequestHeader(name) ?? null);

    const limitCheck = checkSignupRateLimit(normalizedEmail, clientIp);
    if (!limitCheck.allowed) {
      // Generic message — does not reveal whether the email exists
      // or which layer (email/IP/global) triggered the block.
      return { success: false, message: limitCheck.message };
    }

    // Check uniqueness — reject duplicate emails.
    // We call recordSignupAttempt BEFORE returning so that probing
    // already-registered emails consumes signup quota.
    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      recordSignupAttempt(normalizedEmail, clientIp);
      return {
        success: false,
        message: "An account with this email already exists. Please log in.",
      };
    }

    const passwordHash = await hashPassword(data.password);
    const userId = await createUser(normalizedEmail, data.name, passwordHash);

    // Record the successful attempt so that one IP/email cannot
    // create unlimited accounts by always succeeding quickly.
    recordSignupAttempt(normalizedEmail, clientIp);

    // Associate draft card if provided
    if (data.draftSlug) {
      await claimDraft(data.draftSlug, userId);
    }

    // Create DB session and set HttpOnly cookie
    const sessionToken = await createSession(userId);
    setCookie(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
      secure: !isDevelopment(),
    });

    return { success: true, email: normalizedEmail };
  });

// ─── loginFn ─────────────────────────────────────────────────

export type LoginResult =
  | { success: true; hasPaid: boolean; isAdmin: boolean; email: string }
  | { success: false; message: string };

export const loginFn = createServerFn({ method: "POST" })
  .validator((raw) => loginSchema.parse(raw))
  .handler(async ({ data }): Promise<LoginResult> => {
    const { findUserByEmail, verifyPassword, createSession, userHasPaid, isAdminUser } =
      await import("@/lib/auth.server");

    const normalizedEmail = data.email.toLowerCase().trim();

    // ── Rate-limit check (runs BEFORE expensive bcrypt) ──────
    // Import lazily to keep the client bundle clean.
    const { checkLoginRateLimit, recordLoginFailure, clearLoginFailures } =
      await import("@/lib/login-rate-limiter");

    const rateLimit = checkLoginRateLimit(normalizedEmail);
    if (!rateLimit.allowed) {
      // Return the same generic message regardless of whether the account exists.
      // Never reveal the exact threshold or remaining time to the caller.
      return { success: false, message: rateLimit.message };
    }

    const user = await findUserByEmail(normalizedEmail);

    // Generic error — do not reveal whether the email exists
    const GENERIC_ERROR = "Email or password is incorrect.";

    if (!user || !user.password_hash) {
      recordLoginFailure(normalizedEmail);
      return { success: false, message: GENERIC_ERROR };
    }

    if (user.status !== "active") {
      recordLoginFailure(normalizedEmail);
      return { success: false, message: GENERIC_ERROR };
    }

    const passwordOk = await verifyPassword(data.password, user.password_hash);
    if (!passwordOk) {
      recordLoginFailure(normalizedEmail);
      return { success: false, message: GENERIC_ERROR };
    }

    // ── Authentication succeeded — clear failure record ──────
    clearLoginFailures(normalizedEmail);

    // Associate draft card if provided
    if (data.draftSlug) {
      await claimDraft(data.draftSlug, user.id);
    }

    // Create DB session and set HttpOnly cookie
    const sessionToken = await createSession(user.id);
    setCookie(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_TTL_SECONDS,
      secure: !isDevelopment(),
    });

    // Server-side role + payment checks — never trust client
    const [paid, admin] = await Promise.all([
      userHasPaid(user.id),
      isAdminUser(user.id),
    ]);

    return { success: true, hasPaid: paid, isAdmin: admin, email: normalizedEmail };
  });

// ─── logoutFn ────────────────────────────────────────────────

export type LogoutResult = { success: true };

export const logoutFn = createServerFn({ method: "POST" }).handler(
  async (): Promise<LogoutResult> => {
    const token = getCookie(SESSION_COOKIE_NAME);

    if (token) {
      const { deleteSession, extractSessionToken } = await import("@/lib/auth.server");
      // deleteSession expects the raw cookie header; pass a minimal fake header
      await deleteSession(`${SESSION_COOKIE_NAME}=${token}`);
    }

    deleteCookie(SESSION_COOKIE_NAME, { path: "/" });

    return { success: true };
  },
);

// ─── getCurrentUserFn ─────────────────────────────────────────

export type CurrentUserResult =
  { loggedIn: true; id: string; email: string; name: string | null } | { loggedIn: false };

export const getCurrentUserFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<CurrentUserResult> => {
    const token = getCookie(SESSION_COOKIE_NAME);
    if (!token) return { loggedIn: false };

    const { getSessionUser } = await import("@/lib/auth.server");
    // Build a minimal cookie header string for getSessionUser
    const user = await getSessionUser(`${SESSION_COOKIE_NAME}=${token}`);

    if (!user) return { loggedIn: false };
    return { loggedIn: true, id: user.id, email: user.email, name: user.name };
  },
);

// ─── forgotPasswordFn ────────────────────────────────────────

export type ForgotPasswordResult =
  | {
      success: true;
      /** Generic message — safe to show to any visitor */
      message: string;
      /** DEVELOPMENT ONLY. null in production. */
    }
  | { success: false; message: string };

export const forgotPasswordFn = createServerFn({ method: "POST" })
  .validator((raw) => forgotPasswordSchema.parse(raw))
  .handler(async ({ data }): Promise<ForgotPasswordResult> => {
    // Generic message — prevents account-existence enumeration
    const GENERIC_MESSAGE =
      "If an account exists for this email address, a password reset link has been sent.";

    const { findUserByEmail, createPasswordResetToken } = await import("@/lib/auth.server");
    const { canSendPasswordReset, sendPasswordResetEmail } = await import("@/lib/email.server");

    const normalizedEmail = data.email.toLowerCase().trim();
    const user = await findUserByEmail(normalizedEmail);

    // Always return the same generic message whether or not the user exists
    if (!user || user.status !== "active") {
      return { success: true, message: GENERIC_MESSAGE };
    }

    if (!canSendPasswordReset(normalizedEmail)) {
      return { success: true, message: GENERIC_MESSAGE };
    }

    const { rawToken } = await createPasswordResetToken(user.id);
    const resetUrl = new URL("/reset-password", getBaseUrl());
    resetUrl.searchParams.set("token", rawToken);
    await sendPasswordResetEmail({ to: normalizedEmail, resetUrl: resetUrl.toString() });

    return {
      success: true,
      message: GENERIC_MESSAGE,
      // devResetUrl is null in production — only set in development
    };
  });

// ─── resetPasswordFn ─────────────────────────────────────────

export type ResetPasswordResult = { success: true } | { success: false; message: string };

export const resetPasswordFn = createServerFn({ method: "POST" })
  .validator((raw) => resetPasswordSchema.parse(raw))
  .handler(async ({ data }): Promise<ResetPasswordResult> => {
    if (data.password !== data.confirmPassword) {
      return { success: false, message: "Passwords do not match." };
    }

    const {
      validateResetToken,
      consumeResetToken,
      hashPassword,
      updatePasswordHash,
      invalidateUserSessions,
    } = await import("@/lib/auth.server");

    const validation = await validateResetToken(data.token);

    if (!validation.valid || !validation.userId) {
      const messages: Record<string, string> = {
        not_found: "This reset link is invalid.",
        expired: "This reset link has expired. Please request a new one.",
        used: "This reset link has already been used.",
      };
      return {
        success: false,
        message: messages[validation.error ?? "not_found"] ?? "Invalid reset link.",
      };
    }

    const newHash = await hashPassword(data.password);
    await updatePasswordHash(validation.userId, newHash);
    await consumeResetToken(data.token);
    // Invalidate all existing sessions after password change
    await invalidateUserSessions(validation.userId);

    return { success: true };
  });

// ─── getPaymentStatusFn ──────────────────────────────────────

export type PaymentStatusResult = { loggedIn: false } | { loggedIn: true; hasPaid: boolean };

export const getPaymentStatusFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<PaymentStatusResult> => {
    const token = getCookie(SESSION_COOKIE_NAME);
    if (!token) return { loggedIn: false };

    const { getSessionUser, userHasPaid } = await import("@/lib/auth.server");
    const user = await getSessionUser(`${SESSION_COOKIE_NAME}=${token}`);
    if (!user) return { loggedIn: false };

    const paid = await userHasPaid(user.id);
    return { loggedIn: true, hasPaid: paid };
  },
);
