// ============================================================
// VynkCard AI Gateway — AIService
// Phase 2B
//
// Provider-agnostic service. Orchestrates:
//   - key management (rotation, cooldown)
//   - provider fallback chain: Gemini → Groq → OpenRouter
//   - safe retry logic (retryable errors only, bounded)
//   - structured error logging
//   - safe client-facing error responses
//
// SECURITY: SERVER-ONLY.
//   Never import this file from a client component.
//   All access via createServerFn() in src/lib/ai.functions.ts
// ============================================================

import type { AIAnalysis, AIOnboardingData } from "@/components/onboarding/AIOnboarding/types";
import type { AIProvider } from "./AIProvider";
import { AIProviderError } from "./AIProvider";
import {
  loadKeys,
  getNextKey,
  reportSuccess,
  reportFailure,
  hasUsableKey,
  getPoolStatus,
} from "./AIKeyManager";
import {
  logAIRequest,
  generateRequestId,
  getSafeClientMessage,
  type AIRequestLog,
} from "./AIErrorLogger";
import { GeminiProvider } from "./GeminiProvider";
import { GroqProvider } from "./GroqProvider";
import { OpenRouterProvider } from "./OpenRouterProvider";

// ─── Provider registry ───────────────────────────────────────

/** Ordered fallback chain — tried in sequence */
const PROVIDERS: AIProvider[] = [
  new GeminiProvider(),
  new GroqProvider(),
  new OpenRouterProvider(),
];

/** Map provider name → env key names */
const PROVIDER_KEY_ENV: Record<string, string[]> = {
  gemini: ["GEMINI_API_KEY_1", "GEMINI_API_KEY_2", "GEMINI_API_KEY_3"],
  groq: ["GROQ_API_KEY_1", "GROQ_API_KEY_2", "GROQ_API_KEY_3"],
  openrouter: ["OPENROUTER_API_KEY_1", "OPENROUTER_API_KEY_2", "OPENROUTER_API_KEY_3"],
};

// ─── Initialisation ───────────────────────────────────────────

let initialised = false;

function ensureInitialised(): void {
  if (initialised) return;
  for (const [provider, envNames] of Object.entries(PROVIDER_KEY_ENV)) {
    loadKeys(provider, envNames);
  }
  initialised = true;
}

export function getAIProviderStatus() {
  ensureInitialised();
  return Object.fromEntries(
    Object.keys(PROVIDER_KEY_ENV).map((provider) => [provider, getPoolStatus(provider)]),
  );
}

// ─── Retry config ─────────────────────────────────────────────

const MAX_RETRIES_PER_KEY = 1; // Retry once on retryable errors before rotating

// ─── Safe result type ────────────────────────────────────────

export interface AIServiceResult {
  success: true;
  analysis: AIAnalysis;
  requestId: string;
  provider: string;
  model: string;
  latencyMs: number;
}

export interface AIServiceError {
  success: false;
  requestId: string;
  /** Safe message for the client — no internal details */
  message: string;
}

export type AIServiceResponse = AIServiceResult | AIServiceError;

// ─── Main entry point ─────────────────────────────────────────

/**
 * Analyse a business using the AI provider chain.
 *
 * Tries each provider in order (Gemini → Groq → OpenRouter).
 * Within each provider, tries available keys with cooldown/rotation.
 * Returns a safe error if all providers are exhausted.
 *
 * NEVER throws — always returns AIServiceResponse.
 */
export async function analyzeBusiness(data: AIOnboardingData): Promise<AIServiceResponse> {
  ensureInitialised();

  const requestId = generateRequestId();
  const overallStart = Date.now();

  for (const provider of PROVIDERS) {
    // Skip provider entirely if no usable key is available
    if (!hasUsableKey(provider.name)) {
      continue;
    }

    const providerResult = await tryProvider(provider, data, requestId);

    if (providerResult.success) {
      return {
        success: true,
        analysis: providerResult.analysis,
        requestId,
        provider: provider.name,
        model: providerResult.model,
        latencyMs: Date.now() - overallStart,
      };
    }

    // Provider failed — log and try next provider
    // (logging already done inside tryProvider)
  }

  // All providers exhausted
  logAIRequest({
    requestId,
    provider: "all",
    model: "none",
    keyId: "none",
    task: "analyzeBusiness",
    latencyMs: Date.now() - overallStart,
    retryCount: 0,
    fallbackUsed: true,
    success: false,
    errorCategory: "unknown",
    timestamp: new Date().toISOString(),
  });

  return {
    success: false,
    requestId,
    message: getSafeClientMessage("all_failed"),
  };
}

// ─── Single-provider attempt with key rotation ───────────────

interface ProviderAttemptResult {
  success: true;
  analysis: AIAnalysis;
  model: string;
}

interface ProviderAttemptError {
  success: false;
}

async function tryProvider(
  provider: AIProvider,
  data: AIOnboardingData,
  requestId: string,
): Promise<ProviderAttemptResult | ProviderAttemptError> {
  const retryCount = 0;
  let fallbackUsed = false;

  // Keep trying keys for this provider until none are available
  while (true) {
    const keySlot = getNextKey(provider.name);
    if (!keySlot) {
      // No usable key left for this provider
      break;
    }

    const attemptStart = Date.now();
    let lastError: AIProviderError | null = null;

    // Bounded retry loop for the current key (retryable errors only)
    for (let attempt = 0; attempt <= MAX_RETRIES_PER_KEY; attempt++) {
      try {
        const result = await provider.analyzeBusiness(data, keySlot.value);

        // Success
        reportSuccess(provider.name, keySlot.keyId);
        logAIRequest({
          requestId,
          provider: provider.name,
          model: result.model,
          keyId: keySlot.keyId,
          task: "analyzeBusiness",
          latencyMs: result.latencyMs,
          retryCount: attempt,
          fallbackUsed,
          success: true,
          timestamp: new Date().toISOString(),
        } satisfies AIRequestLog);

        return { success: true, analysis: result.analysis, model: result.model };
      } catch (err) {
        if (!(err instanceof AIProviderError)) {
          // Unexpected error type — treat as provider_error
          lastError = new AIProviderError({
            message: String(err),
            category: "provider_error",
            provider: provider.name,
          });
        } else {
          lastError = err;
        }

        const latencyMs = Date.now() - attemptStart;

        // bad_request: don't retry, don't rotate — request is the problem
        if (lastError.category === "bad_request") {
          logAIRequest({
            requestId,
            provider: provider.name,
            model: "unknown",
            keyId: keySlot.keyId,
            task: "analyzeBusiness",
            httpStatus: lastError.httpStatus,
            errorCategory: lastError.category,
            latencyMs,
            retryCount: attempt,
            fallbackUsed,
            success: false,
            timestamp: new Date().toISOString(),
          });
          // bad_request means the data is the problem — no point trying other providers
          return { success: false };
        }

        // parse_error: don't penalise key — response was received
        if (lastError.category === "parse_error") {
          logAIRequest({
            requestId,
            provider: provider.name,
            model: "unknown",
            keyId: keySlot.keyId,
            task: "analyzeBusiness",
            errorCategory: lastError.category,
            latencyMs,
            retryCount: attempt,
            fallbackUsed,
            success: false,
            timestamp: new Date().toISOString(),
          });
          break; // Try next provider — same model will give same parse error
        }

        // For retryable errors, retry once before rotating
        if (lastError.retryable && attempt < MAX_RETRIES_PER_KEY) {
          // Brief pause before retry
          await sleep(500);
          continue;
        }

        // Report failure to key manager (handles cooldown/invalidation)
        reportFailure(provider.name, keySlot.keyId, lastError.category);

        logAIRequest({
          requestId,
          provider: provider.name,
          model: "unknown",
          keyId: keySlot.keyId,
          task: "analyzeBusiness",
          httpStatus: lastError.httpStatus,
          errorCategory: lastError.category,
          latencyMs,
          retryCount: attempt,
          fallbackUsed,
          success: false,
          timestamp: new Date().toISOString(),
        });

        break; // Move to next key
      }
    }

    if (!lastError) break; // Should not happen — safety guard

    // If this provider has more keys, they'll be tried next iteration
    fallbackUsed = true;
  }

  return { success: false };
}

// ─── Sleep utility ────────────────────────────────────────────

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
