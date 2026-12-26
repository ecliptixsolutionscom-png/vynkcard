// ============================================================
// VynkCard AI Onboarding — Type Definitions
// Phase 1 Foundation
// ============================================================

// ─── Asset Reference ────────────────────────────────────────

export interface AssetReference {
  id?: string;
  type: string;
  url?: string;
  alt?: string;
  order?: number;
}

export interface PrimaryBusinessAsset {
  assetId: string;
  fileName: string;
  fileType: "image/png" | "image/jpeg" | "image/webp" | "application/pdf";
  fileSize: number;
  /** Temporary browser-only blob: URL for instant local preview. Never persisted to CardConfig. */
  previewUrl?: string;
  /**
   * Durable server URL returned after a successful upload (e.g. /api/asset/42).
   * This is the canonical URL stored in CardConfig — survives browser refresh and tab close.
   * Populated asynchronously after upload completes; undefined until then.
   */
  durableUrl?: string;
  /** True while the upload is in flight, so the UI can show a progress indicator. */
  uploading?: boolean;
}

// ─── Content Item Types ─────────────────────────────────────

export interface ServiceItem {
  id: string;
  name: string;
  description?: string;
  price?: string;
  image?: AssetReference;
}

export interface ProductItem {
  id: string;
  name: string;
  description?: string;
  price?: string;
  image?: AssetReference;
}

export interface PortfolioItem {
  id: string;
  name: string;
  description?: string;
  url?: string;
  image?: AssetReference;
}

export interface GalleryItem {
  id: string;
  image: AssetReference;
  caption?: string;
}

export interface DownloadItem {
  id: string;
  name: string;
  type?: string; // e.g. "PDF", "Brochure", "Catalogue"
  fileRef?: AssetReference;
}

export interface TestimonialItem {
  id: string;
  customerName: string;
  testimonial: string;
  designation?: string;
  rating?: number;
}

// ─── Phase 3B-1 Rich Content Types ───────────────────────────

/**
 * A user-provided statistic displayed in the Stats section.
 * Value is a display string — the user controls it exactly.
 * Examples: "15+", "500+", "98%", "₹10 Cr", "4.9/5"
 * NEVER auto-append "+" or modify the value.
 */
export interface StatItem {
  id: string;
  value: string; // display string — no auto-formatting
  label: string;
}

/**
 * A user-provided credential: certification, award, membership, accreditation, etc.
 * All fields except `id` and `title` are optional.
 * AI must NOT invent these — only user-supplied data is valid.
 */
export interface CredentialItem {
  id: string;
  title: string;
  /** Category hint — e.g. "Certification", "Award", "Membership" */
  type?: string;
  /** Issuing authority — e.g. "ISO", "Google", "NASSCOM" */
  issuer?: string;
  /** Year received / year valid — freeform string e.g. "2024", "Since 2019" */
  year?: string;
  /** Short description shown as subtitle on the card */
  description?: string;
}

/**
 * A user-provided key strength / reason to choose this business.
 * Merged with feature-derived Why Choose Us items in CardConfigBuilder.
 * User-provided items are appended AFTER feature-derived ones to
 * respect the principle: factual feature flags first, then user narrative.
 */
export interface KeyStrengthItem {
  id: string;
  title: string;
  body?: string;
}

// ─── Working Hours ───────────────────────────────────────────

export interface DayHours {
  closed: boolean;
  open?: string; // "09:00"
  close?: string; // "18:00"
}

export interface WorkingHours {
  monday?: DayHours;
  tuesday?: DayHours;
  wednesday?: DayHours;
  thursday?: DayHours;
  friday?: DayHours;
  saturday?: DayHours;
  sunday?: DayHours;
  note?: string;
}

// ─── Social Media ────────────────────────────────────────────

export interface SocialMedia {
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  youtube?: string;
  x?: string;
  pinterest?: string;
  threads?: string;
  telegram?: string;
}

// ─── Features ───────────────────────────────────────────────

export interface CardFeatures {
  appointmentBooking: boolean;
  contactForm: boolean;
  whatsapp: boolean;
  googleReviews: boolean;
  googleMaps: boolean;
  payments: boolean;
  leadForm: boolean;
  booking: boolean;
}

// ─── Main Onboarding Data Model ─────────────────────────────

export interface AIOnboardingData {
  business: {
    name: string;
    owner?: string;
    designation?: string;
    industry?: string;
    customIndustry?: string;
    /**
     * Multiple industries served — Phase 3B-1.
     * Takes priority over `industry` / `customIndustry` when present.
     * Allows values from INDUSTRY_OPTIONS labels or freeform custom strings.
     */
    industriesServed?: string[];
    description: string;
    yearsInBusiness?: string;
    mission?: string;
    vision?: string;
    targetAudience?: string;
    primaryAsset?: PrimaryBusinessAsset;
  };

  contact: {
    phone?: string;
    whatsapp?: string;
    email?: string;
    website?: string;
    address?: string;
    city?: string;
    state?: string;
    country?: string;
    postalCode?: string;
    mapsUrl?: string;
    workingHours?: WorkingHours;
    social: SocialMedia;
  };

  content: {
    selectedSections: string[];
    letAIRecommendSections: boolean;
    services: ServiceItem[];
    products: ProductItem[];
    portfolio: PortfolioItem[];
    gallery: GalleryItem[];
    downloads: DownloadItem[];
    testimonials: TestimonialItem[];
    features: CardFeatures;
    /** User-provided statistics — Phase 3B-1. Empty array = no Stats section. */
    stats: StatItem[];
    /** User-provided credentials/awards/certifications — Phase 3B-1. Empty array = no Credentials section. */
    credentials: CredentialItem[];
    /** User-provided key strengths / why-choose-us — Phase 3B-1. Merged with feature-derived items. */
    keyStrengths: KeyStrengthItem[];
  };

  preferences: {
    brandColors: string[];
    colorTheme?: string;
    designStyle?: string;
    tone?: string;
    referenceUrls: string[];
    specialRequirements?: string;
    additionalNotes?: string;
  };
}

export const BUSINESS_DESCRIPTION_MAX_LENGTH = 500;

// ─── Onboarding Step ─────────────────────────────────────────

export type OnboardingStep = 1 | 2 | 3 | 4 | "summary";

// ─── Validation Errors ───────────────────────────────────────

export type StepValidationErrors = Record<string, string>;

// ─── Draft Persistence ───────────────────────────────────────

export interface OnboardingDraft {
  version: number;
  updatedAt: string;
  currentStep: OnboardingStep;
  data: AIOnboardingData;
}

// ─── AI Analysis Contract ────────────────────────────────────
// Phase 1: mock only. Phase 2+: connect to AIService.analyzeBusiness()

export interface DesignDirection {
  style: string;
  tone: string;
  colorDirection?: string;
  typographyDirection?: string;
}

export interface AIAnalysis {
  businessType: string;
  industry: string;
  audience?: string;
  businessSummary: string;
  recommendedSections: string[];
  primaryCTA: string;
  secondaryCTAs: string[];
  designDirection: DesignDirection;
  recommendedFeatures: string[];
  contentRecommendations: string[];
  seoRecommendations?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
}

// ─── Card Config ─────────────────────────────────────────────
// The concrete CardConfig type lives in:
//   src/components/vynkcard/types/card-config.ts
// Re-exported here for backward compatibility.
export type { CardConfig } from "@/components/vynkcard/types/card-config";
