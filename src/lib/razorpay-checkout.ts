export type RazorpaySuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature?: string;
};

type RazorpayCheckout = new (options: {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name?: string; email?: string; contact?: string };
  theme: { color: string };
  handler: (response: RazorpaySuccess) => void;
  modal: { ondismiss: () => void };
}) => { open: () => void };

declare global {
  interface Window {
    Razorpay?: RazorpayCheckout;
  }
}

export function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve();

  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Could not load Razorpay.")), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load Razorpay."));
    document.head.appendChild(script);
  });
}

export function openRazorpay({
  key,
  orderId,
  amount,
  currency,
  description,
  prefill,
}: {
  key: string;
  orderId: string;
  amount: number;
  currency: string;
  description: string;
  prefill: { name?: string; email?: string; contact?: string };
}) {
  return new Promise<RazorpaySuccess>((resolve, reject) => {
    if (!window.Razorpay) return reject(new Error("Razorpay is not available."));
    new window.Razorpay({
      key,
      amount,
      currency,
      name: "VynkCard",
      description,
      order_id: orderId,
      prefill,
      theme: { color: "#FF5A4F" },
      handler: resolve,
      modal: { ondismiss: () => reject(new Error("Payment was cancelled.")) },
    }).open();
  });
}
