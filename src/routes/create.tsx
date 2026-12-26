import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Globe,
  Landmark,
  Loader2,
  Lock,
  Rocket,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Step1Business } from "@/components/onboarding/AIOnboarding/Step1Business";
import { Step2Contact } from "@/components/onboarding/AIOnboarding/Step2Contact";
import { Step3Content } from "@/components/onboarding/AIOnboarding/Step3Content";
import { Step4Preferences } from "@/components/onboarding/AIOnboarding/Step4Preferences";
import { AISummary } from "@/components/onboarding/AIOnboarding/AISummary";
import {
  DEFAULT_ONBOARDING_DATA,
  STEP_LABELS,
  TOTAL_STEPS,
} from "@/components/onboarding/AIOnboarding/constants";
import {
  mockAnalyzeBusiness,
  normalizeOnboardingData,
} from "@/components/onboarding/AIOnboarding/utils";
import { hasErrors, validateStep } from "@/components/onboarding/AIOnboarding/validation";
import type {
  AIAnalysis,
  AIOnboardingData,
  StepValidationErrors,
} from "@/components/onboarding/AIOnboarding/types";
import { CardRenderer } from "@/components/vynkcard/CardRenderer";
import { buildCardConfig } from "@/components/vynkcard/engine/CardConfigBuilder";
import type { CardConfig } from "@/components/vynkcard/types/card-config";
import { Logo } from "@/components/vynk/Logo";
import { formPackages, getFormPackage } from "@/lib/form-packages";
import { aiOnboardingSchema, analyzeBusinessFn, decidePreferenceFn } from "@/lib/ai.functions";
import { createRazorpayOrder, verifyRazorpayPaymentFn } from "@/lib/onboarding.functions";
import { loadRazorpay, openRazorpay } from "@/lib/razorpay-checkout";
import { cn } from "@/lib/utils";
import { DEFAULT_PREVIEW_CARD, SAMPLE_CARDS } from "@/lib/sample-cards";
import {
  signupFn,
  loginFn,
  forgotPasswordFn,
  getCurrentUserFn,
  getPaymentStatusFn,
} from "@/lib/auth.functions";
import { createCardWithSlugFn } from "@/lib/card.functions";
import { suggestSlug, normalizeSlug, validateSlug, checkSlugAvailabilityFn } from "@/lib/slug";

export const Route = createFileRoute("/create")({
  component: CreateCard,
  validateSearch: ({ stage, plan }: Record<string, unknown>): { stage?: "payment"; plan?: string } => ({
    ...(stage === "payment" ? { stage } : {}),
    ...(typeof plan === "string" && getFormPackage(plan) ? { plan } : {}),
  }),
  head: () => ({
    meta: [
      { title: "Create Your VynkCard" },
      {
        name: "description",
        content: "Create and preview your VynkCard before signing up.",
      },
      { name: "robots", content: "noindex, nofollow" },
    ],
    links: [{ rel: "canonical", href: "/create" }],
  }),
});

type Stage =
  | "landing"
  | "onboarding"
  | "analyzing"
  | "summary"
  | "preview"
  | "editing"
  | "auth"
  | "plans"
  | "payment"
  | "payment-success"
  | "slug-picker"
  | "publish"
  | "published";

const draftStorageKey = "vynkcard:create:draft:v1";
const draftSchema = z.object({
  step: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  plan: z.string().optional(),
  data: aiOnboardingSchema.extend({
    business: aiOnboardingSchema.shape.business.extend({
      name: z.string(),
      description: z.string(),
    }),
  }),
});

const stageLabels: Record<Exclude<Stage, "landing">, string> = {
  onboarding: "Create Card",
  analyzing: "AI Analysis",
  summary: "Summary",
  preview: "Preview",
  editing: "AI Builder",
  auth: "Login / Signup",
  plans: "Select Plan",
  payment: "Payment Checkout",
  "payment-success": "Payment Success",
  "slug-picker": "Choose URL",
  publish: "Publish",
  published: "Published",
};

const workflowStages: Exclude<Stage, "landing" | "analyzing" | "summary">[] = [
  "onboarding",
  "editing",
  "plans",
  "preview",
  "slug-picker",
  "publish",
  "published",
  "auth",
  "payment",
  "payment-success",
];

function WorkspaceShell({ stage, children }: { stage: Stage; children: React.ReactNode }) {
  const activeStages = workflowStages.map((id) => [id, stageLabels[id]] as const);
  const currentWorkflowStage = stage === "analyzing" || stage === "summary" ? "onboarding" : stage;
  return (
    <main className="relative min-h-screen bg-background pb-10">
      <div className="mesh-bg pointer-events-none absolute inset-x-0 top-0 h-[420px]" />
      <div className="relative mx-auto max-w-[1500px] px-4 py-5 md:px-8">
        <header className="flex items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back to site
          </Link>
          <Logo compact />
        </header>

        {stage !== "landing" ? (
          <nav className="mt-6 flex gap-2 overflow-x-auto pb-2" aria-label="Creation progress">
            {activeStages.map(([id, label]) => (
              <span
                key={id}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold",
                  id === currentWorkflowStage
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card/60 text-muted-foreground",
                )}
              >
                {label}
              </span>
            ))}
          </nav>
        ) : null}

        {children}
      </div>
    </main>
  );
}

function PreviewPane({
  config = DEFAULT_PREVIEW_CARD.config,
  isAnalyzing = false,
}: {
  config?: CardConfig;
  isAnalyzing?: boolean;
}) {
  return (
    <aside className="w-full min-w-0 rounded-[28px] border border-border bg-card/60 p-3 shadow-[var(--shadow-glass)] lg:sticky lg:top-6">
      <div className="mb-3 flex items-center justify-between px-2">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
          Live Preview
        </span>
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
          CardRenderer
        </span>
      </div>
      <div className="secure-preview relative max-h-[760px] overflow-x-hidden overflow-y-auto rounded-[22px] border border-border bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <CardRenderer config={config} preview />
        </motion.div>
        {isAnalyzing ? (
          <div className="absolute inset-0 grid place-items-center bg-background/75 p-6 text-center backdrop-blur-sm">
            <div>
              <Loader2 className="mx-auto size-7 animate-spin text-primary" />
              <p className="mt-3 text-sm font-semibold">AI is building your card...</p>
              <div className="mt-3 h-1.5 w-40 overflow-hidden rounded-full bg-secondary">
                <motion.div
                  className="h-full bg-primary"
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

function CreateCard() {
  const analyzeBusinessServer = useServerFn(analyzeBusinessFn);
  const decidePreferenceServer = useServerFn(decidePreferenceFn);
  const createPaymentOrder = useServerFn(createRazorpayOrder);
  const verifyPayment = useServerFn(verifyRazorpayPaymentFn);

  const { stage: searchStage, plan: searchPlan } = Route.useSearch();
  const initialStage = searchStage ?? "landing";

  const [stage, setStage] = useState<Stage>(initialStage);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [data, setData] = useState<AIOnboardingData>(DEFAULT_ONBOARDING_DATA);
  const [draftReady, setDraftReady] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [errors, setErrors] = useState<StepValidationErrors>({});
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [config, setConfig] = useState<CardConfig | undefined>();
  const [flowError, setFlowError] = useState<string | null>(null);
  const [aiPrompt, setAiPrompt] = useState("Make it more premium");
  const [editCount, setEditCount] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState(searchPlan ?? formPackages[0]?.id ?? "standard");
  const [publishedUrl, setPublishedUrl] = useState("");
  const [isPublishing, setIsPublishing] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [authMode, setAuthMode] = useState<"signup" | "login">("signup");
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordMessage, setForgotPasswordMessage] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState<{
    orderId: string;
    paymentId: string;
  } | null>(null);

  // ── Slug picker state ─────────────────────────────────────────
  const [slugInput, setSlugInput] = useState("");
  const [slugStatus, setSlugStatus] = useState<
    "idle" | "checking" | "available" | "taken" | "invalid"
  >("idle");
  const [slugStatusMessage, setSlugStatusMessage] = useState("");
  // Guard against stale availability responses when user types fast
  const slugCheckIdRef = useRef(0);
  const slugDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sampleCardsRef = useRef<HTMLElement>(null);

  /**
   * Whether the current browser session has a valid authenticated user.
   * Checked once on mount so the create flow can skip the auth gate for
   * users who are already logged in.
   * null = not yet checked, true = authenticated, false = not authenticated.
   */
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  /**
   * Whether the authenticated user has already paid.
   * Used to skip the payment stage if applicable.
   */
  const [alreadyPaid, setAlreadyPaid] = useState(false);

  useEffect(() => {
    if (initialStage === "landing") {
      try {
        const saved = sessionStorage.getItem(draftStorageKey);
        const draft = saved && draftSchema.safeParse(JSON.parse(saved));
        if (draft && draft.success) {
          setData(draft.data.data as AIOnboardingData);
          setStep(draft.data.step);
          const savedPlan = draft.data.plan && getFormPackage(draft.data.plan);
          if (!searchPlan && savedPlan) setSelectedPlan(savedPlan.id);
          setStage("onboarding");
        }
      } catch {
        // A corrupt draft or unavailable browser storage can be skipped.
      }
    }
    setDraftReady(true);
  }, [initialStage, searchPlan]);

  useEffect(() => {
    if (!draftReady || stage !== "onboarding") return;

    const asset = data.business.primaryAsset;
    const draftData = {
      ...data,
      business: {
        ...data.business,
        primaryAsset: asset?.durableUrl
          ? { ...asset, previewUrl: asset.durableUrl, uploading: false }
          : undefined,
      },
    };
    try {
      sessionStorage.setItem(draftStorageKey, JSON.stringify({ step, data: draftData, plan: selectedPlan }));
      setDraftSaved(true);
    } catch {
      setDraftSaved(false);
    }
  }, [data, draftReady, selectedPlan, stage, step]);

  useEffect(() => {
    // Check session once on mount — don't block UI, just resolve auth state.
    void getCurrentUserFn()
      .then((result) => {
        setIsAuthenticated(result.loggedIn);
        if (result.loggedIn) {
          // Also check payment state so we can route correctly after publish.
          void getPaymentStatusFn().then((ps) => {
            if (ps.loggedIn) setAlreadyPaid(ps.hasPaid);
          });
        }
      })
      .catch(() => setIsAuthenticated(false));
  }, []);

  const showExamples = () => {
    sampleCardsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /**
   * Called when the user has published a card and clicks "Continue".
   *
   * — Unauthenticated user: go to the auth stage (signup/login) as before.
   * — Already authenticated AND already paid: the new card is owned; go
   *   straight to dashboard.
   * — Already authenticated AND not yet paid: go to the payment stage so
   *   the user can complete purchase for the new card without re-logging in.
   *
   * This is the core fix for the "authenticated user redirected to login"
   * bug: previously this button always went to `"auth"` unconditionally.
   */
  const continuePastPublish = async () => {
    if (!isAuthenticated) {
      // Anonymous user — must sign up or log in first.
      setStage("auth");
      return;
    }

    // Authenticated user — re-check payment status server-side so we
    // always route based on the authoritative session, never client state.
    try {
      const ps = await getPaymentStatusFn();
      if (ps.loggedIn && ps.hasPaid) {
        // Already paid — card is owned and published, go to dashboard.
        window.location.href = "/dashboard";
      } else {
        // Authenticated but payment still required for this card.
        setStage("payment");
      }
    } catch {
      // On any error, default to the payment stage (safe fallback).
      setStage("payment");
    }
  };

  const updateBusiness = (patch: Partial<AIOnboardingData["business"]>) =>
    setData((prev) => ({ ...prev, business: { ...prev.business, ...patch } }));
  const updateContact = (patch: Partial<AIOnboardingData["contact"]>) =>
    setData((prev) => ({ ...prev, contact: { ...prev.contact, ...patch } }));
  const updateContent = (patch: Partial<AIOnboardingData["content"]>) =>
    setData((prev) => ({ ...prev, content: { ...prev.content, ...patch } }));
  const updatePreferences = (patch: Partial<AIOnboardingData["preferences"]>) =>
    setData((prev) => ({ ...prev, preferences: { ...prev.preferences, ...patch } }));

  const decidePreference = async (target: "designStyle" | "tone") => {
    try {
      return await decidePreferenceServer({ data: { data: normalizeOnboardingData(data), target } });
    } catch {
      return {
        success: false as const,
        message: "AI recommendation is temporarily unavailable. Please choose an option manually.",
      };
    }
  };

  const currentPlan = useMemo(
    () => formPackages.find((plan) => plan.id === selectedPlan) ?? formPackages[0],
    [selectedPlan],
  );

  const submitAuth = async () => {
    const name = authName.trim();
    if (authMode === "signup" && !name) {
      setAuthError("Enter your name to create an account.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authEmail.trim())) {
      setAuthError("Enter a valid email address.");
      return;
    }
    if (!authPassword) {
      setAuthError("Enter your password.");
      return;
    }
    if (authMode === "signup" && authPassword.length < 8) {
      setAuthError("Password must be at least 8 characters.");
      return;
    }
    setAuthError(null);
    setIsAuthLoading(true);

    // The current card slug for draft preservation (if card has been published)
    const draftSlug = config?.settings?.slug;

    try {
      if (authMode === "signup") {
        const result = await signupFn({
          data: {
            name,
            email: authEmail.trim(),
            password: authPassword,
            draftSlug,
          },
        });

        if (!result.success) {
          setAuthError(result.message);
          return;
        }

        // After signup → go to login to complete the flow
        // Prefill email, never password
        const checkout = `/create?${new URLSearchParams({ stage: "payment", plan: selectedPlan })}`;
        window.location.href = `/login?${new URLSearchParams({ email: result.email, redirect: checkout })}`;
        return;
      }

      // Login path
      const result = await loginFn({
        data: {
          email: authEmail.trim(),
          password: authPassword,
          draftSlug,
        },
      });

      if (!result.success) {
        setAuthError(result.message);
        return;
      }

      // Server-side payment routing — never trust client state
      if (!result.hasPaid) {
        setStage("payment");
      } else {
        // Already paid — skip payment, continue to publish/account flow
        setStage("publish");
      }
    } catch {
      setAuthError("Unable to complete authentication. Please try again.");
    } finally {
      setIsAuthLoading(false);
    }
  };

  const requestPasswordReset = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authEmail.trim())) {
      setForgotPasswordMessage("Enter a valid email address.");
      return;
    }
    setForgotPasswordMessage(null);
    setIsAuthLoading(true);
    try {
      const result = await forgotPasswordFn({ data: { email: authEmail.trim() } });
      if (!result.success) {
        setForgotPasswordMessage(result.message);
        return;
      }
      setForgotPasswordMessage(result.message);
    } catch {
      setForgotPasswordMessage("Unable to process your request. Please try again.");
    } finally {
      setIsAuthLoading(false);
    }
  };

  const startPayment = async () => {
    if (!currentPlan || isPaying) return;
    setPaymentError(null);
    setIsPaying(true);
    try {
      const order = await createPaymentOrder({ data: { plan: currentPlan.id } });
      if (!order.success) {
        setPaymentError(
          order.message.includes("not configured")
            ? order.message
            : "Unable to start payment. Please try again.",
        );
        return;
      }
      await loadRazorpay();
      const payment = await openRazorpay({
        key: order.keyId,
        orderId: order.orderId,
        amount: order.amount,
        currency: order.currency,
        description: currentPlan.name,
        prefill: {
          ...(config?.business.owner ? { name: config.business.owner } : {}),
          ...(config?.business.email ? { email: config.business.email } : {}),
          ...(config?.business.phone ? { contact: config.business.phone } : {}),
        },
      });
      if (!payment.razorpay_signature) throw new Error("Payment was not verified by Razorpay.");
      const verified = await verifyPayment({
        data: {
          orderId: payment.razorpay_order_id,
          paymentId: payment.razorpay_payment_id,
          signature: payment.razorpay_signature,
        },
      });
      if (!verified.success) throw new Error(verified.message);
      setPaymentReceipt({
        orderId: payment.razorpay_order_id,
        paymentId: payment.razorpay_payment_id,
      });
      setStage("payment-success");
    } catch (error) {
      setPaymentError(
        error instanceof Error && error.message === "Payment was cancelled."
          ? "Payment was cancelled. Your card and plan are unchanged."
          : "Unable to start payment. Please try again.",
      );
    } finally {
      setIsPaying(false);
    }
  };

  const livePreviewConfig = useMemo(() => {
    const previewData: AIOnboardingData = {
      ...data,
      business: {
        ...data.business,
        name: data.business.name || "Your Business Name",
        description:
          data.business.description || "A polished digital introduction for your business.",
      },
    };
    return buildCardConfig(previewData, mockAnalyzeBusiness(previewData));
  }, [data]);

  const goNext = async () => {
    const stepErrors = validateStep(step, data);
    if (hasErrors(stepErrors)) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    if (step < TOTAL_STEPS) {
      setStep((step + 1) as 1 | 2 | 3 | 4);
      return;
    }
    await runAnalysis();
  };

  const runAnalysis = async () => {
    setStage("analyzing");
    setFlowError(null);
    try {
      const normalized = normalizeOnboardingData(data);
      const response = await analyzeBusinessServer({ data: normalized });
      if (!response.success) throw new Error(response.message);
      const nextConfig = buildCardConfig(normalized, response.analysis);
      setAnalysis(response.analysis);
      setConfig(nextConfig);
      setStage("summary");
    } catch {
      setFlowError("Something went wrong while generating your card. Please try again.");
      setStage("onboarding");
    }
  };

  const applyAiEdit = () => {
    if (!config || editCount >= 2) return;
    setConfig({
      ...config,
      version: config.version + 1,
      branding: {
        ...config.branding,
        primaryColor: "#f45a57",
        secondaryColor: "#120808",
        accentColor: "#8fd8ef",
      },
      theme: { ...config.theme, style: "premium", tone: "refined" },
      settings: { ...config.settings, status: "draft" },
    });
    setEditCount((count) => count + 1);
    setAiPrompt("");
  };

  const goBack = () => {
    const previous: Partial<Record<Stage, Stage>> = {
      summary: "onboarding",
      editing: "summary",
      plans: "editing",
      preview: "plans",
      "slug-picker": "preview",
      publish: "slug-picker",
      published: "publish",
      auth: "published",
      payment: "auth",
    };
    const nextStage = previous[stage];
    if (nextStage) setStage(nextStage);
  };

  // Navigate to the slug picker stage, pre-populating the slug from the business name
  const goToSlugPicker = () => {
    if (!analysis || !config) {
      setFlowError("Your card configuration is not ready to publish yet.");
      return;
    }
    if (!config.business.name.trim()) {
      setFlowError("Your card needs a business name before it can be published.");
      return;
    }
    setFlowError(null);
    // Pre-populate slug from business name and immediately check availability
    const suggested = suggestSlug(config.business.name);
    setSlugInput(suggested);
    setSlugStatus("idle");
    setSlugStatusMessage("");
    setStage("slug-picker");
    // Auto-check the suggested slug so the user sees status immediately
    // Use a short delay so the stage transition renders first
    setTimeout(() => checkSlugAvailability(suggested), 50);
  };

  // Called by the slug picker's debounced input handler.
  // BUG FIX: stale-response guard — each call gets a unique ID;
  // responses for older calls are discarded if a newer call is in flight.
  const checkSlugAvailability = (raw: string) => {
    if (slugDebounceRef.current) clearTimeout(slugDebounceRef.current);
    const normalized = normalizeSlug(raw);
    if (!normalized) {
      setSlugStatus("idle");
      setSlugStatusMessage("");
      return;
    }
    const localValidation = validateSlug(normalized);
    if (!localValidation.valid) {
      setSlugStatus("invalid");
      setSlugStatusMessage(localValidation.reason);
      return;
    }
    setSlugStatus("checking");
    setSlugStatusMessage("Checking availability…");
    // Capture the check ID at dispatch time; discard result if a newer check supersedes it
    const checkId = ++slugCheckIdRef.current;
    slugDebounceRef.current = setTimeout(() => {
      void checkSlugAvailabilityFn({ data: { slug: normalized } })
        .then((result) => {
          // Discard stale responses
          if (checkId !== slugCheckIdRef.current) return;
          if (result.available) {
            setSlugStatus("available");
            setSlugStatusMessage("Available!");
          } else {
            setSlugStatus("taken");
            setSlugStatusMessage(result.reason);
          }
        })
        .catch(() => {
          if (checkId !== slugCheckIdRef.current) return;
          setSlugStatus("idle");
          setSlugStatusMessage("Could not check availability. Try again.");
        });
    }, 500);
  };

  // Final publish using the user-chosen slug
  const publishLocal = async () => {
    if (!analysis || !config) {
      setFlowError("Your card configuration is not ready to publish yet.");
      return;
    }
    setFlowError(null);
    setIsPublishing(true);
    try {
      const rawResult = await createCardWithSlugFn({
        data: {
          slug: slugInput,
          data: normalizeOnboardingData(data),
          analysis,
          config,
        },
      });
      const result = rawResult as import("@/lib/card.functions").CreateCardWithSlugResult;
      if (!result.success) {
        if (result.code === "slug_taken") {
          setSlugStatus("taken");
          setSlugStatusMessage(result.message);
          setStage("slug-picker");
        } else {
          setFlowError(result.message);
        }
        return;
      }
      setConfig(result.config);
      setPublishedUrl(new URL(result.url, window.location.origin).toString());
      setStage("published");
      try {
        sessionStorage.removeItem(draftStorageKey);
      } catch {
        // The card is already published even if browser storage is unavailable.
      }
    } catch (error) {
      console.error("[Create] publish failed", error);
      setFlowError("Unable to publish this card. Check the required business information and try again.");
    } finally {
      setIsPublishing(false);
    }
  };

  const copyPublishedLink = async () => {
    try {
      await navigator.clipboard.writeText(publishedUrl);
      setLinkCopied(true);
    } catch {
      setFlowError("The link could not be copied. Select and copy it from the preview URL.");
    }
  };

  return (
    <WorkspaceShell stage={stage}>
      {stage === "landing" ? (
        <section className="mx-auto grid min-h-[calc(100vh-120px)] w-full max-w-[1500px] items-center gap-10 py-12 lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              <Sparkles className="size-4" />
              AI card creation
            </span>
            <h1 className="mt-6 font-editorial text-5xl leading-[0.95] md:text-7xl">
              Create your digital identity.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Tell us about your business and we'll turn your information into a polished VynkCard
              experience.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                size="lg"
                className="rounded-full px-8"
                onClick={() => setStage("onboarding")}
              >
                Start Building
                <ArrowRight className="size-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="rounded-full px-8"
                onClick={showExamples}
              >
                See an Example
              </Button>
            </div>
          </div>
          <PreviewPane />
        </section>
      ) : null}

      {stage === "landing" ? (
        <section
          id="sample-cards"
          ref={sampleCardsRef}
          className="scroll-mt-8 border-t border-border py-16 md:py-24"
        >
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              See what you can create
            </p>
            <h2 className="mt-3 font-editorial text-4xl leading-none md:text-6xl">
              A VynkCard for every kind of introduction.
            </h2>
            <p className="mt-4 max-w-2xl text-muted-foreground">
              Explore real VynkCard examples from technology, healthcare, and professional services.
            </p>
          </div>
          <div className="mt-9 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {SAMPLE_CARDS.map((card, index) => (
              <motion.article
                key={card.slug}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.42, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden rounded-[24px] border border-border bg-card/70 shadow-[var(--shadow-glass)]"
              >
                <img
                  src={card.thumbnail}
                  alt={`${card.name} VynkCard preview`}
                  width={1920}
                  height={918}
                  loading="lazy"
                  className="aspect-[16/10] w-full border-b border-border bg-secondary/40 object-contain p-3"
                />
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                    {card.category}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">{card.name}</h3>
                  <Link
                    to="/card/$slug"
                    params={{ slug: card.slug }}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-foreground"
                  >
                    View Card <ArrowRight className="size-4" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      ) : null}

      {stage === "onboarding" ? (
        <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
          <div className="rounded-[28px] border border-border bg-card/70 p-5 shadow-[var(--shadow-glass)] md:p-8">
            <div className="mb-6">
              <div className="flex items-center justify-between gap-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
                  0{step} {STEP_LABELS[step]}
                </p>
                {draftSaved ? (
                  <p className="text-sm text-muted-foreground">Draft saved for this session</p>
                ) : null}
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary transition-all"
                  style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}
                />
              </div>
            </div>

            {step === 1 ? (
              <Step1Business data={data.business} errors={errors} onChange={updateBusiness} />
            ) : null}
            {step === 2 ? (
              <Step2Contact data={data.contact} errors={errors} onChange={updateContact} />
            ) : null}
            {step === 3 ? (
              <Step3Content
                data={data.content}
                errors={errors}
                onChange={updateContent}
                industriesServed={data.business.industriesServed ?? []}
                onIndustriesServedChange={(v) => updateBusiness({ industriesServed: v })}
              />
            ) : null}
            {step === 4 ? (
              <Step4Preferences
                data={data.preferences}
                errors={errors}
                onChange={updatePreferences}
                onAIDecide={decidePreference}
              />
            ) : null}

            {flowError ? (
              <p className="mt-5 text-sm font-medium text-destructive">{flowError}</p>
            ) : null}

            <div className="mt-8 flex items-center justify-between gap-3">
              {step > 1 ? (
                <BackButton onClick={() => setStep((step - 1) as 1 | 2 | 3 | 4)} />
              ) : (
                <span />
              )}
              <Button type="button" className="rounded-full px-7" onClick={() => void goNext()}>
                {step < TOTAL_STEPS ? "Continue" : "Analyse My Business"}
                {step < TOTAL_STEPS ? (
                  <ArrowRight className="size-4" />
                ) : (
                  <Brain className="size-4" />
                )}
              </Button>
            </div>
          </div>
          <PreviewPane config={livePreviewConfig} />
        </section>
      ) : null}

      {stage === "analyzing" ? (
        <section className="grid min-h-[520px] gap-6 lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)] lg:items-center">
          <div>
            <Loader2 className="mx-auto size-10 animate-spin text-primary" />
            <h1 className="mt-5 font-display text-3xl font-semibold">
              Understanding your business...
            </h1>
            <p className="mt-2 text-muted-foreground">
              VynkCard AI is preparing your summary and card configuration.
            </p>
          </div>
          <PreviewPane {...(config ? { config } : {})} isAnalyzing />
        </section>
      ) : null}

      {stage === "summary" && analysis ? (
        <section className="mx-auto mt-8 max-w-3xl rounded-[28px] border border-border bg-card/70 p-5 shadow-[var(--shadow-glass)] md:p-8">
          <BackButton className="mb-5" onClick={goBack} />
          <AISummary
            data={data}
            analysis={analysis}
            onEdit={() => setStage("onboarding")}
            onApprove={() => setStage("editing")}
          />
        </section>
      ) : null}

      {(stage === "preview" || stage === "editing") && config ? (
        <section className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,9fr)_minmax(0,11fr)]">
          <div className="rounded-[28px] border border-border bg-card/70 p-5 shadow-[var(--shadow-glass)] md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {stage === "editing" ? "AI Builder" : "Final Preview"}
            </p>
            <h1 className="mt-3 font-display text-3xl font-semibold">
              {stage === "editing" ? "Refine your VynkCard." : "Review your VynkCard."}
            </h1>
            <p className="mt-2 text-muted-foreground">
              Preview, refine, then approve when you are ready to save it.
            </p>
            {stage === "editing" ? (
              <div className="mt-6 rounded-2xl border border-border bg-background p-4">
                <label htmlFor="ai-edit" className="text-sm font-semibold">
                  Ask AI to edit the card
                </label>
                <textarea
                  id="ai-edit"
                  value={aiPrompt}
                  onChange={(event) => setAiPrompt(event.target.value)}
                  rows={3}
                  placeholder="Example: Make it more premium"
                  className="mt-2 w-full resize-none rounded-2xl border border-border bg-card px-4 py-3 text-sm outline-none focus:border-primary"
                />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    AI edits used: {editCount} / 2 before payment
                  </p>
                  <Button
                    className="rounded-full"
                    disabled={!aiPrompt.trim() || editCount >= 2}
                    onClick={applyAiEdit}
                  >
                    Apply AI Edit
                    <Sparkles className="size-4" />
                  </Button>
                </div>
              </div>
            ) : null}
            <div className="mt-6 flex flex-wrap gap-3">
              <BackButton onClick={goBack} />
              <Button
                className="rounded-full px-7"
                onClick={() => setStage(stage === "editing" ? "plans" : "slug-picker")}
              >
                {stage === "editing" ? "Continue to Select Plan" : "Continue to Publish"}
              </Button>
            </div>
          </div>
          <PreviewPane config={config} />
        </section>
      ) : null}

      {stage === "auth" ? (
        <GateCard
          onBack={goBack}
          backLabel="Back to Published"
          icon={<Lock className="size-5" />}
          title="Save your VynkCard"
          desc="Create an account or log in to continue to payment. Your card remains attached to this creation session."
        >
          {showForgotPassword ? (
            <div className="grid gap-4">
              <div>
                <h2 className="font-display text-xl font-semibold">Forgot your password?</h2>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  Enter the email associated with your VynkCard account.
                </p>
              </div>
              <div className="grid gap-1.5">
                <label htmlFor="forgot-password-email" className="text-sm font-medium">
                  Email
                </label>
                <input
                  id="forgot-password-email"
                  type="email"
                  autoComplete="email"
                  value={authEmail}
                  onChange={(event) => {
                    setAuthEmail(event.target.value);
                    setForgotPasswordMessage(null);
                  }}
                  className="rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                  placeholder="Enter your email"
                />
              </div>
              {forgotPasswordMessage ? (
                <p role="status" className="text-sm text-muted-foreground">
                  {forgotPasswordMessage}
                </p>
              ) : null}
              {/* DEVELOPMENT ONLY — never shown in production */}
              {/*
                <div
                  className="rounded-2xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-700 dark:bg-amber-950/30"
                  role="region"
                  aria-label="Development reset link"
                >
                  <p className="mb-2 text-xs font-bold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                    ⚠ Development Only — Not sent in production
                  </p>
                  <p className="mb-2 text-sm text-amber-900 dark:text-amber-200">
                    Development reset link:
                  </p>
                  <a
                    href={forgotDevUrl}
                    className="break-all text-sm font-medium text-primary hover:underline"
                  >
                    {forgotDevUrl}
                  </a>
                </div>
              */}
              <div className="flex flex-wrap gap-3">
                <Button
                  className="rounded-full"
                  onClick={() => void requestPasswordReset()}
                  disabled={isAuthLoading}
                >
                  {isAuthLoading ? "Please wait..." : "Send reset link"}
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full"
                  onClick={() => {
                    setShowForgotPassword(false);
                    setForgotPasswordMessage(null);
                  }}
                >
                  Back to Log in
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-5 grid grid-cols-2 rounded-xl bg-secondary p-1">
                {(["signup", "login"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setAuthMode(mode);
                      setAuthError(null);
                    }}
                    className={cn(
                      "rounded-lg px-3 py-2 text-sm font-semibold transition-colors",
                      authMode === mode
                        ? "bg-background text-foreground shadow-sm"
                        : "text-muted-foreground",
                    )}
                  >
                    {mode === "signup" ? "Sign up" : "Log in"}
                  </button>
                ))}
              </div>
              <div className="grid gap-3">
                {authMode === "signup" ? (
                  <div className="grid gap-1.5">
                    <label htmlFor="auth-name" className="text-sm font-medium">
                      Name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={authName}
                      onChange={(event) => setAuthName(event.target.value)}
                      className="rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                      placeholder="Enter your name"
                    />
                  </div>
                ) : null}
                <div className="grid gap-1.5">
                  <label htmlFor="auth-email" className="text-sm font-medium">
                    Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    value={authEmail}
                    onChange={(event) => setAuthEmail(event.target.value)}
                    className="rounded-2xl border border-border bg-background px-4 py-3 text-sm outline-none focus:border-primary"
                    placeholder="Enter your email"
                  />
                </div>
                <div className="grid gap-1.5">
                  <label htmlFor="auth-password" className="text-sm font-medium">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={
                        (authMode === "signup" ? showSignupPassword : showLoginPassword)
                          ? "text"
                          : "password"
                      }
                      autoComplete={authMode === "signup" ? "new-password" : "current-password"}
                      value={authPassword}
                      onChange={(event) => setAuthPassword(event.target.value)}
                      className="w-full rounded-2xl border border-border bg-background px-4 py-3 pr-12 text-sm outline-none focus:border-primary"
                      placeholder="Enter your password"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        authMode === "signup"
                          ? setShowSignupPassword((visible) => !visible)
                          : setShowLoginPassword((visible) => !visible)
                      }
                      className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={
                        (authMode === "signup" ? showSignupPassword : showLoginPassword)
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {(authMode === "signup" ? showSignupPassword : showLoginPassword) ? (
                        <EyeOff className="size-4" aria-hidden="true" />
                      ) : (
                        <Eye className="size-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                  {authMode === "login" ? (
                    <button
                      type="button"
                      onClick={() => {
                        setShowForgotPassword(true);
                        setForgotPasswordMessage(null);
                      }}
                      className="w-fit text-sm font-medium text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  ) : null}
                </div>
              </div>
              {authError ? (
                <p role="alert" className="mt-3 text-sm font-medium text-destructive">
                  {authError}
                </p>
              ) : null}
              <Button
                className="mt-5 rounded-full"
                onClick={() => void submitAuth()}
                disabled={isAuthLoading}
              >
                {isAuthLoading
                  ? "Please wait..."
                  : authMode === "signup"
                    ? "Create account and continue"
                    : "Log in and continue"}
              </Button>
            </>
          )}
        </GateCard>
      ) : null}

      {stage === "plans" ? (
        <GateCard
          onBack={goBack}
          icon={<CheckCircle2 className="size-5" />}
          title="Choose your plan"
          desc="Using the same VynkCard packages from the current pricing section."
        >
          <div className="grid gap-4 md:grid-cols-2">
            {formPackages.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => setSelectedPlan(plan.id)}
                className={cn(
                  "rounded-3xl border p-5 text-left",
                  selectedPlan === plan.id
                    ? "border-primary bg-primary/5"
                    : "border-border bg-background",
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-semibold">{plan.name}</h3>
                  {selectedPlan === plan.id ? (
                    <CheckCircle2 className="size-5 shrink-0 text-primary" aria-label="Selected" />
                  ) : null}
                </div>
                <p className="mt-2 text-3xl font-semibold">{plan.price}</p>
                <p className="mt-2 text-sm text-muted-foreground">{plan.description}</p>
              </button>
            ))}
          </div>
          <Button className="mt-5 rounded-full" onClick={() => setStage("preview")}>
            Continue to Preview
          </Button>
        </GateCard>
      ) : null}

      {stage === "payment" ? (
        <section className="mx-auto mt-10 max-w-5xl rounded-[28px] border border-border bg-card/70 p-6 shadow-[var(--shadow-glass)] md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
            <div>
              <div className="flex items-center gap-2 text-primary">
                <Lock className="size-4" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                  Secure checkout
                </span>
              </div>
              <h1 className="mt-3 font-display text-3xl font-semibold">Payment Checkout</h1>
            </div>
            <BackButton onClick={goBack} label="Back to Login / Signup" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.7fr)]">
            <div className="rounded-2xl border border-border bg-background p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Razorpay checkout
              </p>
              <div className="mt-4 flex gap-3 rounded-xl border border-primary/20 bg-primary/5 p-4">
                <CreditCard className="mt-0.5 size-5 shrink-0 text-primary" />
                <div>
                  <p className="text-sm font-semibold">Choose your payment method in Razorpay</p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    The official Razorpay checkout opens next and shows the payment methods
                    available to you, including cards and UPI where supported.
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3" aria-label="Online payment options">
                {[
                  {
                    icon: CreditCard,
                    title: "Credit & debit cards",
                    detail: "Visa, Mastercard, RuPay",
                  },
                  { icon: Smartphone, title: "UPI", detail: "Apps and UPI IDs" },
                  { icon: Landmark, title: "Net banking", detail: "Supported banks" },
                ].map(({ icon: Icon, title, detail }) => (
                  <div key={title} className="rounded-xl border border-border bg-card p-3">
                    <Icon className="size-4 text-primary" aria-hidden="true" />
                    <p className="mt-3 text-sm font-semibold">{title}</p>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</p>
                  </div>
                ))}
              </div>

              <p className="mt-5 text-xs leading-5 text-muted-foreground">
                Payment details are handled by Razorpay. VynkCard does not store card numbers, CVV,
                or UPI credentials.
              </p>
              {paymentError ? (
                <p className="mt-3 text-sm font-medium text-destructive">{paymentError}</p>
              ) : null}
              <Button
                className="mt-6 w-full rounded-full"
                onClick={() => void startPayment()}
                disabled={isPaying}
              >
                {isPaying ? "Opening secure payment..." : `Pay ${currentPlan?.price} securely`}
              </Button>
            </div>

            <aside className="rounded-2xl border border-border bg-secondary/40 p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Order summary
              </p>
              <div className="mt-4 rounded-xl border border-border bg-background p-4">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-primary uppercase">
                  VynkCard
                </p>
                <p className="mt-2 wrap-break-word text-lg font-semibold">
                  {config?.business.name}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{config?.business.industry}</p>
              </div>
              <dl className="mt-5 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Plan</dt>
                  <dd className="text-right font-semibold">{currentPlan?.name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Price</dt>
                  <dd className="font-semibold">{currentPlan?.price}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-border pt-3 text-base">
                  <dt className="font-semibold">Total</dt>
                  <dd className="font-semibold text-primary">{currentPlan?.price}</dd>
                </div>
              </dl>
            </aside>
          </div>
        </section>
      ) : null}

      {stage === "slug-picker" ? (
        <GateCard
          onBack={goBack}
          backLabel="Back to Preview"
          icon={<Globe className="size-5" />}
          title="Choose your card URL"
          desc="Pick a unique web address for your VynkCard. You can customise it below."
        >
          <div className="space-y-4">
            {/* Business name display */}
            <div className="rounded-xl border border-border bg-background px-4 py-3 text-sm">
              <span className="text-muted-foreground">Card name: </span>
              <span className="font-semibold">{config?.business.name}</span>
            </div>

            {/* Slug input */}
            <div>
              <label htmlFor="slug-input" className="mb-1.5 block text-sm font-medium">
                Card URL
              </label>
              <input
                id="slug-input"
                type="text"
                value={slugInput}
                onChange={(e) => {
                  const raw = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
                  setSlugInput(raw);
                  checkSlugAvailability(raw);
                }}
                placeholder="your-business-name"
                maxLength={63}
                className="w-full rounded-2xl border border-border bg-background px-4 py-3 text-sm font-mono outline-none focus:border-primary"
                aria-describedby="slug-status"
                disabled={isPublishing}
                autoFocus
              />
            </div>

            {/* Live URL preview */}
            <div className="rounded-xl border border-border bg-secondary/40 px-4 py-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                Your public URL
              </p>
              <p className="mt-1 break-all font-mono text-sm font-semibold text-primary">
                {slugInput
                  ? `https://${slugInput}.vynkcard.com`
                  : "https://your-url.vynkcard.com"}
              </p>
              <p className="mt-1 text-[11px] text-muted-foreground">
                Subdomain goes live when the domain is configured in production.
                Local URL: <span className="font-mono">/card/{slugInput || "your-url"}</span>
              </p>
            </div>

            {/* Availability status */}
            <p
              id="slug-status"
              role="status"
              className={cn(
                "text-sm font-medium",
                slugStatus === "available" && "text-emerald-600",
                slugStatus === "taken" && "text-destructive",
                slugStatus === "invalid" && "text-destructive",
                slugStatus === "checking" && "text-muted-foreground",
                slugStatus === "idle" && "text-muted-foreground",
              )}
            >
              {slugStatus === "idle" && slugInput ? "Enter your desired URL above." : null}
              {slugStatus === "idle" && !slugInput ? "Start typing to see availability." : null}
              {slugStatus === "checking" ? "Checking availability…" : null}
              {slugStatus === "available" ? "✓ Available" : null}
              {(slugStatus === "taken" || slugStatus === "invalid") ? slugStatusMessage : null}
            </p>

            {flowError ? (
              <p className="text-sm font-medium text-destructive">{flowError}</p>
            ) : null}

            {/* Publish button */}
            <Button
              className="w-full rounded-full"
              onClick={() => void publishLocal()}
              disabled={
                isPublishing ||
                slugStatus !== "available" ||
                !slugInput
              }
            >
              {isPublishing ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Publishing…
                </>
              ) : (
                <>
                  <Rocket className="mr-2 size-4" />
                  Confirm & Publish
                </>
              )}
            </Button>
          </div>
        </GateCard>
      ) : null}

      {stage === "publish" ? (
        <GateCard
          onBack={goBack}
          icon={<Rocket className="size-5" />}
          title="Publish your VynkCard"
          desc="Local publishing validates the generated CardConfig and assigns a local card URL. Production publishing still needs payment/webhook/domain infrastructure."
        >
          <p className="mb-4 rounded-xl border border-border bg-background px-4 py-3 text-sm font-semibold">
            Publishing {currentPlan?.name}{" "}
            <span className="text-primary">{currentPlan?.price}</span>
          </p>
          {flowError ? (
            <p className="mb-4 text-sm font-medium text-destructive">{flowError}</p>
          ) : null}
          <Button className="rounded-full" onClick={goToSlugPicker} disabled={isPublishing}>
            {isPublishing ? "Publishing..." : "Choose Your URL & Publish"}
          </Button>
        </GateCard>
      ) : null}

      {stage === "published" ? (
        <GateCard
          icon={<CheckCircle2 className="size-5" />}
          title="Your local VynkCard is published"
          desc="The preview and published card both use CardRenderer."
        >
          <p className="break-all rounded-xl border border-border bg-background px-4 py-3 text-sm text-primary">
            {publishedUrl}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild className="rounded-full">
              <a href={publishedUrl}>Open Preview</a>
            </Button>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => void copyPublishedLink()}
            >
              <Copy className="size-4" />
              {linkCopied ? "Copied!" : "Copy Link"}
            </Button>
            <BackButton onClick={goBack} label="Edit Card" />
            <Button className="rounded-full" onClick={() => void continuePastPublish()}>
              {isAuthenticated ? "Continue to Dashboard / Payment" : "Continue to Login / Signup"}
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </GateCard>
      ) : null}

      {stage === "payment-success" ? (
        <GateCard
          icon={<CheckCircle2 className="size-5" />}
          title="Payment Successful"
          desc="Your payment was confirmed by the payment provider and your VynkCard is ready."
        >
          <div className="rounded-xl border border-border bg-background px-4 py-3 text-sm">
            <p className="font-semibold">{config?.business.name}</p>
            <p className="mt-1 text-muted-foreground">
              {currentPlan?.name} <span className="text-primary">{currentPlan?.price}</span>
            </p>
            {paymentReceipt ? (
              <dl className="mt-4 space-y-2 border-t border-border pt-4 text-xs">
                <div className="flex items-start justify-between gap-4">
                  <dt className="shrink-0 text-muted-foreground">Payment ID</dt>
                  <dd className="break-all text-right font-medium">{paymentReceipt.paymentId}</dd>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <dt className="shrink-0 text-muted-foreground">Order ID</dt>
                  <dd className="break-all text-right font-medium">{paymentReceipt.orderId}</dd>
                </div>
              </dl>
            ) : null}
          </div>
          <Button asChild className="mt-5 rounded-full">
            <a href={publishedUrl}>View My VynkCard</a>
          </Button>
          <Button asChild variant="outline" className="mt-5 ml-3 rounded-full">
            <a href="/dashboard">Open Dashboard</a>
          </Button>
        </GateCard>
      ) : null}
    </WorkspaceShell>
  );
}

function GateCard({
  icon,
  title,
  desc,
  children,
  onBack,
  backLabel = "Back",
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  children: React.ReactNode;
  onBack?: () => void;
  backLabel?: string;
}) {
  return (
    <section className="mx-auto mt-10 max-w-3xl rounded-[28px] border border-border bg-card/70 p-6 shadow-[var(--shadow-glass)] md:p-8">
      <div className="flex items-center justify-between gap-4">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          {icon}
        </div>
        {onBack ? <BackButton onClick={onBack} label={backLabel} variant="ghost" /> : null}
      </div>
      <h1 className="mt-5 font-display text-3xl font-semibold">{title}</h1>
      <p className="mt-2 text-muted-foreground">{desc}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

function BackButton({
  onClick,
  label = "Back",
  variant = "outline",
  className,
}: {
  onClick: () => void;
  label?: string;
  variant?: "outline" | "ghost";
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant={variant}
      className={cn("rounded-full", className)}
      onClick={onClick}
    >
      <ArrowLeft className="size-4" />
      {label}
    </Button>
  );
}
