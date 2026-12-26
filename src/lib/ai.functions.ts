// ============================================================
// VynkCard AI Gateway — Server Function Boundary
// Phase 2B
//
// This is the ONLY file that bridges the client to AIService.
// Client components MUST NOT import from src/services/ai/ directly.
//
// Architecture:
//   Client (AIOnboarding.tsx)
//     ↓  useServerFn(analyzeBusinessFn)
//   analyzeBusinessFn()          ← this file
//     ↓  dynamic import (server-only)
//   AIService.analyzeBusiness()
//     ↓
//   GeminiProvider | GroqProvider | OpenRouterProvider
//
// SECURITY:
//   - API keys never leave the server
//   - Client receives only AIAnalysis or a safe error message
//   - Input validated with Zod before reaching AIService
//   - Uses .validator() (not deprecated .inputValidator())
// ============================================================

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import {
  BUSINESS_DESCRIPTION_MAX_LENGTH,
  type AIAnalysis,
} from "@/components/onboarding/AIOnboarding/types";

// ─── Input schema ─────────────────────────────────────────────
// Mirrors the shape of AIOnboardingData — validated server-side.
// Zod strips any extra fields from the client payload.

const dayHoursSchema = z.object({
  closed: z.boolean(),
  open: z.string().optional(),
  close: z.string().optional(),
});

const workingHoursSchema = z
  .object({
    monday: dayHoursSchema.optional(),
    tuesday: dayHoursSchema.optional(),
    wednesday: dayHoursSchema.optional(),
    thursday: dayHoursSchema.optional(),
    friday: dayHoursSchema.optional(),
    saturday: dayHoursSchema.optional(),
    sunday: dayHoursSchema.optional(),
    note: z.string().optional(),
  })
  .optional();

const assetRefSchema = z
  .object({
    id: z.string().optional(),
    type: z.string(),
    url: z.string().optional(),
    alt: z.string().optional(),
    order: z.number().optional(),
  })
  .optional();

const primaryBusinessAssetSchema = z
  .object({
    assetId: z.string(),
    fileName: z.string(),
    fileType: z.enum(["image/png", "image/jpeg", "image/webp", "application/pdf"]),
    fileSize: z.number().nonnegative(),
    previewUrl: z.string().optional(),
    /** Durable /api/asset/:id URL — populated after upload completes */
    durableUrl: z.string().optional(),
    /** Upload-in-progress flag — stripped server-side, not persisted */
    uploading: z.boolean().optional(),
  })
  .optional();

const serviceItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  price: z.string().optional(),
  image: assetRefSchema,
});

const productItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  price: z.string().optional(),
  image: assetRefSchema,
});

const portfolioItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().optional(),
  url: z.string().optional(),
  image: assetRefSchema,
});

const galleryItemSchema = z.object({
  id: z.string(),
  image: z.object({
    id: z.string().optional(),
    type: z.string(),
    url: z.string().optional(),
    alt: z.string().optional(),
    order: z.number().optional(),
  }),
  caption: z.string().optional(),
});

const downloadItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string().optional(),
  fileRef: assetRefSchema,
});

const testimonialItemSchema = z.object({
  id: z.string(),
  customerName: z.string(),
  testimonial: z.string(),
  designation: z.string().optional(),
  rating: z.number().optional(),
});

// Phase 3B-1 rich content schemas
const statItemSchema = z.object({
  id: z.string(),
  value: z.string().max(50),
  label: z.string().max(100),
});

const credentialItemSchema = z.object({
  id: z.string(),
  title: z.string().max(200),
  type: z.string().max(100).optional(),
  issuer: z.string().max(200).optional(),
  year: z.string().max(20).optional(),
  description: z.string().max(300).optional(),
});

const keyStrengthItemSchema = z.object({
  id: z.string(),
  title: z.string().max(150),
  body: z.string().max(300).optional(),
});

export const aiOnboardingSchema = z.object({
  business: z.object({
    name: z.string().min(1),
    owner: z.string().optional(),
    designation: z.string().optional(),
    industry: z.string().optional(),
    customIndustry: z.string().optional(),
    /** Phase 3B-1: multiple industries served */
    industriesServed: z.array(z.string().max(100)).optional(),
    description: z.string().min(1).max(BUSINESS_DESCRIPTION_MAX_LENGTH),
    yearsInBusiness: z.string().optional(),
    mission: z.string().optional(),
    vision: z.string().optional(),
    targetAudience: z.string().optional(),
    primaryAsset: primaryBusinessAssetSchema,
  }),
  contact: z.object({
    phone: z.string().optional(),
    whatsapp: z.string().optional(),
    email: z.string().optional(),
    website: z.string().optional(),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    postalCode: z.string().optional(),
    mapsUrl: z.string().optional(),
    workingHours: workingHoursSchema,
    social: z.object({
      instagram: z.string().optional(),
      facebook: z.string().optional(),
      linkedin: z.string().optional(),
      youtube: z.string().optional(),
      x: z.string().optional(),
      pinterest: z.string().optional(),
      threads: z.string().optional(),
      telegram: z.string().optional(),
    }),
  }),
  content: z.object({
    selectedSections: z.array(z.string()),
    letAIRecommendSections: z.boolean(),
    services: z.array(serviceItemSchema),
    products: z.array(productItemSchema),
    portfolio: z.array(portfolioItemSchema),
    gallery: z.array(galleryItemSchema),
    downloads: z.array(downloadItemSchema),
    testimonials: z.array(testimonialItemSchema),
    features: z.object({
      appointmentBooking: z.boolean(),
      contactForm: z.boolean(),
      whatsapp: z.boolean(),
      googleReviews: z.boolean(),
      googleMaps: z.boolean(),
      payments: z.boolean(),
      leadForm: z.boolean(),
      booking: z.boolean(),
    }),
    // Phase 3B-1 rich content — optional for old CardConfig v1 compatibility
    stats: z.array(statItemSchema).optional(),
    credentials: z.array(credentialItemSchema).optional(),
    keyStrengths: z.array(keyStrengthItemSchema).optional(),
  }),
  preferences: z.object({
    brandColors: z.array(z.string()),
    colorTheme: z.string().optional(),
    designStyle: z.string().optional(),
    tone: z.string().optional(),
    referenceUrls: z.array(z.string()),
    specialRequirements: z.string().optional(),
    additionalNotes: z.string().optional(),
  }),
});

// ─── Response types ───────────────────────────────────────────

export interface AnalyzeBusinessSuccess {
  success: true;
  analysis: AIAnalysis;
  requestId: string;
  provider: string;
  model: string;
}

export interface AnalyzeBusinessFailure {
  success: false;
  requestId: string;
  message: string;
}

export type AnalyzeBusinessResponse = AnalyzeBusinessSuccess | AnalyzeBusinessFailure;

const preferenceDecisionSchema = z.object({
  data: aiOnboardingSchema,
  target: z.enum(["designStyle", "tone"]),
});

const PREFERENCE_OPTIONS = {
  designStyle: [
    "premium",
    "minimal",
    "professional",
    "modern",
    "luxury",
    "bold",
    "clean",
    "creative",
  ],
  tone: [
    "professional",
    "friendly",
    "premium",
    "trustworthy",
    "modern",
    "bold",
    "minimal",
    "conversational",
  ],
} as const;

export type PreferenceDecisionResponse =
  { success: true; decision: string } | { success: false; message: string };

// ─── Server function ──────────────────────────────────────────

export const analyzeBusinessFn = createServerFn({ method: "POST" })
  .validator((raw) => aiOnboardingSchema.parse(raw))
  .handler(async ({ data }): Promise<AnalyzeBusinessResponse> => {
    // Dynamic import keeps AIService and its provider imports
    // completely out of the client bundle.
    const { analyzeBusiness } = await import("@/services/ai/AIService");

    const result = await analyzeBusiness(data);

    if (result.success) {
      return {
        success: true,
        analysis: result.analysis,
        requestId: result.requestId,
        provider: result.provider,
        model: result.model,
      };
    }

    // Keep onboarding usable when external providers are unavailable.
    // Real providers are always attempted first; this fallback never exposes keys or errors.
    const { mockAnalyzeBusiness } = await import("@/components/onboarding/AIOnboarding/utils");

    console.warn(`[AIGateway] ${result.requestId} using local fallback`);

    return {
      success: true,
      analysis: mockAnalyzeBusiness(data),
      requestId: result.requestId,
      provider: "local-fallback",
      model: "deterministic-v1",
    };
  });

export const decidePreferenceFn = createServerFn({ method: "POST" })
  .validator((raw) => preferenceDecisionSchema.parse(raw))
  .handler(async ({ data }): Promise<PreferenceDecisionResponse> => {
    const { analyzeBusiness, getAIProviderStatus } = await import("@/services/ai/AIService");
    const providerStatus = getAIProviderStatus();
    const configuredProviderCount = Object.values(providerStatus).reduce(
      (total, provider) => total + provider.total,
      0,
    );

    if (configuredProviderCount === 0) {
      return {
        success: false,
        message: "AI recommendations are unavailable because no AI provider is configured.",
      };
    }

    const result = await analyzeBusiness(data.data);

    if (!result.success) {
      return {
        success: false,
        message: "AI recommendation is temporarily unavailable. Please choose an option manually.",
      };
    }

    const candidate = result.analysis.designDirection[
      data.target === "designStyle" ? "style" : "tone"
    ]
      .trim()
      .toLowerCase();
    const decision = PREFERENCE_OPTIONS[data.target].find((option) => option === candidate);

    if (!decision) {
      return {
        success: false,
        message: "AI recommendation is temporarily unavailable. Please choose an option manually.",
      };
    }

    return { success: true, decision };
  });
