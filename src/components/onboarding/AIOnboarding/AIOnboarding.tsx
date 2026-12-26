// ============================================================
// VynkCard AI Onboarding — Controller
// Manages: step flow, state, validation, draft persistence,
//          mock AI analysis, summary approval
// ============================================================

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  Loader2,
  AlertCircle,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { cn } from "@/lib/utils";
import { DEFAULT_ONBOARDING_DATA, STEP_LABELS, TOTAL_STEPS } from "./constants";
import {
  loadOnboardingDraft,
  saveOnboardingDraft,
  clearOnboardingDraft,
  normalizeOnboardingData,
} from "./utils";
import { validateStep, hasErrors } from "./validation";
import { analyzeBusinessFn, decidePreferenceFn } from "@/lib/ai.functions";
import { Step1Business } from "./Step1Business";
import { Step2Contact } from "./Step2Contact";
import { Step3Content } from "./Step3Content";
import { Step4Preferences } from "./Step4Preferences";
import { AISummary } from "./AISummary";
import type { AIAnalysis, AIOnboardingData, OnboardingStep, StepValidationErrors } from "./types";

// ─── Progress bar ─────────────────────────────────────────────

function StepProgress({ current, total }: { current: number; total: number }) {
  const pct = Math.round(((current - 1) / total) * 100);

  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={total}
        aria-label={`Step ${current} of ${total}`}
        className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
      >
        <motion.div
          className="absolute inset-y-0 left-0 rounded-full bg-primary"
          initial={false}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.35, ease: "easeInOut" }}
        />
      </div>
      <span className="shrink-0 text-xs font-medium tabular-nums text-muted-foreground">
        {current} / {total}
      </span>
    </div>
  );
}

// ─── Step dots ────────────────────────────────────────────────

function StepDots({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center justify-center gap-2" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => {
        const step = i + 1;
        const done = step < current;
        const active = step === current;
        return (
          <span
            key={step}
            className={cn(
              "rounded-full transition-all duration-300",
              active
                ? "h-2 w-6 bg-primary"
                : done
                  ? "size-2 bg-primary/40"
                  : "size-2 bg-muted-foreground/25",
            )}
          />
        );
      })}
    </div>
  );
}

// ─── Analyzing overlay ───────────────────────────────────────

function AnalyzingOverlay() {
  return (
    <motion.div
      key="analyzing"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex min-h-[320px] flex-col items-center justify-center gap-6 py-12"
    >
      <div className="relative flex size-20 items-center justify-center rounded-full bg-primary/10">
        <Brain className="size-9 text-primary" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute inset-0 animate-ping rounded-full bg-primary/20"
        />
      </div>
      <div className="text-center">
        <p className="font-display text-lg font-semibold text-foreground">
          Analysing your business…
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          VynkCard AI is understanding your business and preparing recommendations.
        </p>
      </div>
      <Loader2 className="size-5 animate-spin text-primary" aria-label="Loading" />
    </motion.div>
  );
}

// ─── Approved screen ─────────────────────────────────────────

function ApprovedScreen({ businessName, cardUrl }: { businessName: string; cardUrl?: string }) {
  return (
    <motion.div
      key="approved"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex min-h-[320px] flex-col items-center justify-center gap-5 py-12 text-center"
    >
      <div className="flex size-16 items-center justify-center rounded-full bg-success/10">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          className="size-8 text-success"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
        </svg>
      </div>
      <div>
        <h2 className="font-display text-xl font-semibold text-foreground">
          Looking great, {businessName || "your business"}!
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your AI analysis is approved and your VynkCard preview is ready.
        </p>
        {cardUrl ? (
          <a
            href={cardUrl}
            target="_blank"
            className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Open Live Card
            <ExternalLink className="size-4" aria-hidden="true" />
          </a>
        ) : null}
      </div>
    </motion.div>
  );
}

// ─── Main AIOnboarding Controller ────────────────────────────

export function AIOnboarding() {
  const [step, setStep] = useState<OnboardingStep>(1);
  const [data, setData] = useState<AIOnboardingData>(DEFAULT_ONBOARDING_DATA);
  const [errors, setErrors] = useState<StepValidationErrors>({});
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [approved, setApproved] = useState(false);
  const [cardUrl, setCardUrl] = useState<string | undefined>();

  const analyzeBusinessServer = useServerFn(analyzeBusinessFn);
  const decidePreferenceServer = useServerFn(decidePreferenceFn);

  // ── Load draft on mount ─────────────────────────────────
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("reset")) {
      clearOnboardingDraft();
      window.history.replaceState({}, "", window.location.pathname);
      return;
    }

    const draft = loadOnboardingDraft();
    if (draft) {
      setData(draft.data);
      setStep(draft.currentStep === "summary" ? 4 : draft.currentStep);
    }
  }, []);

  // ── Persist draft on every change ───────────────────────
  useEffect(() => {
    if (!approved) {
      saveOnboardingDraft(step, data);
    }
  }, [step, data, approved]);

  // ── Update a section of data ─────────────────────────────
  const updateBusiness = useCallback(
    (patch: Partial<AIOnboardingData["business"]>) =>
      setData((prev) => ({ ...prev, business: { ...prev.business, ...patch } })),
    [],
  );

  const updateContact = useCallback(
    (patch: Partial<AIOnboardingData["contact"]>) =>
      setData((prev) => ({ ...prev, contact: { ...prev.contact, ...patch } })),
    [],
  );

  const updateContent = useCallback(
    (patch: Partial<AIOnboardingData["content"]>) =>
      setData((prev) => ({ ...prev, content: { ...prev.content, ...patch } })),
    [],
  );

  const updatePreferences = useCallback(
    (patch: Partial<AIOnboardingData["preferences"]>) =>
      setData((prev) => ({
        ...prev,
        preferences: { ...prev.preferences, ...patch },
      })),
    [],
  );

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

  // ── Navigation ───────────────────────────────────────────

  const goBack = () => {
    setErrors({});
    if (step === "summary") {
      setStep(4);
      return;
    }
    if (typeof step === "number" && step > 1) {
      setStep((step - 1) as OnboardingStep);
    }
  };

  const goNext = async () => {
    if (step === "summary") return;

    const numericStep = step as 1 | 2 | 3 | 4;
    const stepErrors = validateStep(numericStep, data);

    if (hasErrors(stepErrors)) {
      setErrors(stepErrors);
      setTimeout(() => {
        const el = document.querySelector("[role='alert']");
        el?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 50);
      return;
    }

    setErrors({});

    if (numericStep < TOTAL_STEPS) {
      setStep((numericStep + 1) as OnboardingStep);
    } else {
      await runAnalysis();
    }
  };

  // ── Run AI analysis (real server function) ──────────────
  const runAnalysis = async () => {
    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const normalized = normalizeOnboardingData(data);
      const response = await analyzeBusinessServer({ data: normalized });

      if (response.success) {
        setAnalysis(response.analysis);
        setStep("summary");
      } else {
        // Safe error from server — display to user
        setAnalysisError(response.message);
      }
    } catch {
      // Unexpected client-side error (network, etc.)
      setAnalysisError("Something went wrong while analysing your business. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ── Handle summary approval ──────────────────────────────
  const handleApprove = async () => {
    if (!analysis) return;
    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const normalized = normalizeOnboardingData(data);
      const response = await fetch("/api/create-card", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ data: normalized, analysis }),
      });
      const card = (await response.json()) as { success?: boolean; url?: string; message?: string };
      if (!response.ok || !card.success || !card.url) {
        throw new Error(card.message ?? "Card save failed");
      }
      setCardUrl(card.url);
      setApproved(true);
      clearOnboardingDraft();
    } catch (error) {
      console.error("[AIOnboarding] card save failed", error);
      setAnalysisError(
        error instanceof Error
          ? `AI analysis approved, but card preview could not be saved: ${error.message}`
          : "AI analysis approved, but card preview could not be saved. Please retry.",
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ── Handle edit (go back to step 1) ─────────────────────
  const handleEdit = () => {
    setStep(1);
    setErrors({});
  };

  // ── Determine step heading ───────────────────────────────
  const isSummary = step === "summary";
  const isNumericStep = typeof step === "number";
  const numericStep = isNumericStep ? (step as number) : 0;

  // ─────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────

  return (
    <div className="mx-auto w-full max-w-2xl">
      {/* ── Step header (hidden during analysis / approved) ── */}
      {!isAnalyzing && !approved && (
        <div className="mb-6">
          {isNumericStep && (
            <>
              <StepProgress current={numericStep} total={TOTAL_STEPS} />
              <StepDots current={numericStep} total={TOTAL_STEPS} />
              <h2 className="mt-4 font-display text-xl font-semibold text-foreground">
                {STEP_LABELS[numericStep]}
              </h2>
            </>
          )}
          {isSummary && (
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                AI Analysis
              </span>
            </div>
          )}
        </div>
      )}

      {/* ── Main content area ────────────────────────────── */}
      <AnimatePresence mode="wait">
        {approved ? (
          <ApprovedScreen key="approved" businessName={data.business.name} cardUrl={cardUrl} />
        ) : isAnalyzing ? (
          <AnalyzingOverlay key="analyzing" />
        ) : (
          <motion.div
            key={String(step)}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {step === 1 && (
              <Step1Business data={data.business} errors={errors} onChange={updateBusiness} />
            )}
            {step === 2 && (
              <Step2Contact data={data.contact} errors={errors} onChange={updateContact} />
            )}
            {step === 3 && (
              <Step3Content
                data={data.content}
                errors={errors}
                onChange={updateContent}
                industriesServed={data.business.industriesServed ?? []}
                onIndustriesServedChange={(v) => updateBusiness({ industriesServed: v })}
              />
            )}
            {step === 4 && (
              <Step4Preferences
                data={data.preferences}
                errors={errors}
                onChange={updatePreferences}
                onAIDecide={decidePreference}
              />
            )}
            {step === "summary" && analysis && (
              <AISummary
                data={data}
                analysis={analysis}
                onEdit={handleEdit}
                onApprove={() => void handleApprove()}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Analysis error ──────────────────────────── */}
      {analysisError && !isAnalyzing && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-4">
          <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-sm font-medium text-destructive">{analysisError}</p>
          </div>
          <button
            type="button"
            onClick={() => void runAnalysis()}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-xl border border-destructive/30 px-3 py-1.5",
              "text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            )}
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* ── Navigation buttons ──────────────────────────── */}
      {!isAnalyzing && !approved && step !== "summary" && (
        <div className="mt-8 flex items-center justify-between gap-4">
          {/* Back */}
          {numericStep > 1 ? (
            <button
              type="button"
              onClick={goBack}
              className={cn(
                "flex items-center gap-2 rounded-2xl border border-border bg-background px-5 py-3",
                "text-sm font-semibold text-foreground transition-colors hover:bg-muted/50",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              )}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back
            </button>
          ) : (
            <span />
          )}

          {/* Continue / Analyze */}
          <button
            type="button"
            onClick={() => void goNext()}
            disabled={isAnalyzing}
            className={cn(
              "flex items-center gap-2 rounded-2xl bg-primary px-6 py-3",
              "text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              "disabled:pointer-events-none disabled:opacity-60",
              numericStep > 1 ? "flex-1 sm:flex-none justify-center" : "ml-auto",
            )}
          >
            {numericStep < TOTAL_STEPS ? (
              <>
                Continue
                <ArrowRight className="size-4" aria-hidden="true" />
              </>
            ) : (
              <>
                <Brain className="size-4" aria-hidden="true" />
                Analyse My Business
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
