import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { submissionSchema } from "@/lib/onboarding-submit.server";
import { getFormPackage } from "@/lib/form-packages";

type RuntimeEnv = Record<string, string | undefined>;

function getRuntimeEnv(): RuntimeEnv {
  const cloudflareEnv = (globalThis as { __env__?: RuntimeEnv }).__env__;
  return cloudflareEnv ?? process.env;
}

const paymentOrderSchema = z.object({
  plan: z.string(),
});

export const createRazorpayOrder = createServerFn({ method: "POST" })
  .validator((data) => paymentOrderSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      const plan = getFormPackage(data.plan);
      if (!plan) return { success: false as const, message: "Selected plan is not available." };

      const env = getRuntimeEnv();
      const keyId = env["RAZORPAY_KEY_ID"];
      const keySecret = env["RAZORPAY_KEY_SECRET"];

      if (!keyId || !keySecret) {
        return {
          success: false as const,
          message:
            "Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.local.",
        };
      }

      const receipt = `vynk_${data.plan}_${Date.now()}`.slice(0, 40);
      const response = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          amount: plan.amountPaise,
          currency: "INR",
          receipt,
        }),
      });

      if (!response.ok) {
        return {
          success: false as const,
          message: "Could not create Razorpay payment order.",
        };
      }

      const order = (await response.json()) as { id: string; amount: number; currency: string };
      return {
        success: true as const,
        keyId,
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
      };
    } catch {
      return {
        success: false as const,
        message: "Could not create Razorpay payment order.",
      };
    }
  });

const paymentVerificationSchema = z.object({
  orderId: z.string(),
  paymentId: z.string(),
  signature: z.string(),
});

export const verifyRazorpayPaymentFn = createServerFn({ method: "POST" })
  .validator((data) => paymentVerificationSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      const { verifyRazorpayPayment } = await import("@/lib/onboarding-submit.server");
      await verifyRazorpayPayment({
        provider: "razorpay",
        ...data,
        amount: 0,
        currency: "INR",
        status: "paid",
      });

      const env = getRuntimeEnv();
      const keyId = env["RAZORPAY_KEY_ID"];
      const keySecret = env["RAZORPAY_KEY_SECRET"];
      if (!keyId || !keySecret) throw new Error("Razorpay is not configured.");

      const response = await fetch(
        `https://api.razorpay.com/v1/payments/${encodeURIComponent(data.paymentId)}`,
        {
          headers: { authorization: `Basic ${btoa(`${keyId}:${keySecret}`)}` },
        },
      );
      const payment = response.ok
        ? ((await response.json()) as { order_id?: string; status?: string })
        : null;
      if (
        !payment ||
        payment.order_id !== data.orderId ||
        !["authorized", "captured"].includes(payment.status ?? "")
      ) {
        throw new Error("Razorpay payment was not confirmed.");
      }

      return { success: true as const };
    } catch {
      return { success: false as const, message: "Payment could not be verified." };
    }
  });

export const submitApplication = createServerFn({ method: "POST" })
  .validator((data) => submissionSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      const { saveApplication } = await import("@/lib/onboarding-submit.server");
      return await saveApplication(data);
    } catch (error) {
      console.error("[onboarding] insert failed", error);
      throw new Error("Could not submit your application. Please try again.");
    }
  });
