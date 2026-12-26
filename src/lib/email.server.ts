type RuntimeEnv = Record<string, string | undefined>;

function getRuntimeEnv(): RuntimeEnv {
  const cloudflareEnv = (globalThis as { __env__?: RuntimeEnv }).__env__;
  return cloudflareEnv ?? process.env;
}

const resetRequests = new Map<string, number[]>();
const RESET_WINDOW_MS = 15 * 60 * 1000;
const MAX_RESET_REQUESTS = 3;

/** Limits delivery attempts without changing the generic client response. */
export function canSendPasswordReset(email: string): boolean {
  const now = Date.now();
  const attempts = (resetRequests.get(email) ?? []).filter((time) => time > now - RESET_WINDOW_MS);
  if (attempts.length >= MAX_RESET_REQUESTS) {
    resetRequests.set(email, attempts);
    return false;
  }

  resetRequests.set(email, [...attempts, now]);
  return true;
}

function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[character]!,
  );
}

export async function sendPasswordResetEmail({
  to,
  resetUrl,
}: {
  to: string;
  resetUrl: string;
}): Promise<void> {
  const env = getRuntimeEnv();
  const apiKey = env.RESEND_API_KEY;
  const from = env.RESEND_FROM_EMAIL;
  const requestId = crypto.randomUUID();

  if (!apiKey || !from) {
    console.error("Password reset email failed", {
      requestId,
      provider: "resend",
      errorCategory: "missing_configuration",
    });
    return;
  }

  const safeUrl = escapeHtml(resetUrl);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: "Reset your VynkCard password",
        text: `VynkCard\n\nReset your password\n\nWe received a request to reset your VynkCard password. Use this link to choose a new password:\n${resetUrl}\n\nThis link will expire in 60 minutes.\n\nIf you did not request a password reset, you can safely ignore this email.`,
        html: `<main style="font-family:Arial,sans-serif;color:#1d1714;line-height:1.5;max-width:560px;margin:0 auto;padding:32px"><p style="font-size:22px;font-weight:700;margin:0 0 28px">VynkCard</p><h1 style="font-size:28px;margin:0 0 16px">Reset your password</h1><p>We received a request to reset your VynkCard password.</p><p style="margin:28px 0"><a href="${safeUrl}" style="display:inline-block;background:#ff5b50;color:#fff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700">Reset Password</a></p><p>If the button does not work, copy and paste this link into your browser:</p><p style="word-break:break-all"><a href="${safeUrl}">${safeUrl}</a></p><p>This link will expire in 60 minutes.</p><p>If you did not request a password reset, you can safely ignore this email.</p></main>`,
      }),
    });

    if (!response.ok) {
      console.error("Password reset email failed", {
        requestId,
        provider: "resend",
        status: response.status,
        errorCategory: "provider_request_failed",
      });
    }
  } catch {
    console.error("Password reset email failed", {
      requestId,
      provider: "resend",
      errorCategory: "network_error",
    });
  }
}
