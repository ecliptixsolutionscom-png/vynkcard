// ============================================================
// VynkCard Core — CardConfig Type System
// Phase 2A Foundation
//
// Architecture:
//   AIOnboardingData → AIService → AIAnalysis
//     → CardConfigBuilder → CardConfig
//     → CardRenderer → Live VynkCard
//
// AI generates WHAT (structure, recommendations, content).
// CardRenderer controls HOW (layout, spacing, animations,
//   responsiveness, mobile actions, accessibility, performance).
// ============================================================

// ─── Primitives ──────────────────────────────────────────────

/**
 * A resolved asset reference — URL is populated when the asset
 * has been uploaded. Before upload only id/type/alt are present.
 */
export interface CardAssetRef {
  id?: string;
  /** e.g. "logo" | "profile" | "gallery" | "service" | "product" | "portfolio" | "team" | "document" */
  type: string;
  url?: string;
  alt?: string;
  /** Render order within its collection. */
  order?: number;
  /** Original upload metadata, retained until durable asset storage is available. */
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  /** True when url is a browser-only preview URL and cannot survive publishing. */
  temporary?: boolean;
}

// ─── Working Hours ───────────────────────────────────────────

export interface DayHours {
  /** If true, open/close are ignored and "Closed" is displayed. */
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
  /** Optional freeform note, e.g. "Emergency calls 24/7" */
  note?: string;
}

// ─── Location ────────────────────────────────────────────────

export interface CardLocation {
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  /** Single Google Maps URL provided by the user. No geocoding required. */
  mapsUrl?: string;
  workingHours?: WorkingHours;
}

// ─── Social Media ────────────────────────────────────────────

export interface CardSocialMedia {
  instagram?: string;
  facebook?: string;
  linkedin?: string;
  youtube?: string;
  x?: string;
  pinterest?: string;
  threads?: string;
  telegram?: string;
}

// ─── Business ────────────────────────────────────────────────

export interface CardBusiness {
  name: string;
  /** AI-inferred type e.g. "Healthcare Professional", "Agency / Studio" */
  businessType?: string;
  owner?: string;
  designation?: string;
  industry?: string;
  /** User-provided description — never AI-fabricated */
  description?: string;
  /** AI-generated one-sentence summary of the business */
  summary?: string;
  yearsInBusiness?: string;
  targetAudience?: string;
  mission?: string;
  vision?: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
  location?: CardLocation;
  social?: CardSocialMedia;
}

// ─── Branding ────────────────────────────────────────────────

/**
 * Logo is a first-class asset — never treated as a gallery image.
 * profilePhoto is the person/team hero image, separate from logo.
 */
export interface CardBranding {
  brandName?: string;
  /** Logo asset — separate bucket/slot from gallery */
  logo?: CardAssetRef;
  /** Primary profile/hero image */
  profilePhoto?: CardAssetRef;
  /** Original upload, including files that cannot be rendered as a logo. */
  primaryAsset?: CardAssetRef;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  /** Font family key from controlled VynkCard font list */
  font?: string;
}

// ─── Theme ────────────────────────────────────────────────────

/**
 * AI recommends style/tone from controlled option lists.
 * AI must NOT generate arbitrary CSS or style objects.
 * The CardRenderer maps these to curated VynkCard theme presets.
 */
export interface CardTheme {
  /** From controlled list: "premium" | "minimal" | "professional" | "modern" | "luxury" | "bold" | "clean" | "creative" */
  style?: string;
  /** From controlled list: "professional" | "friendly" | "premium" | "trustworthy" | "modern" | "bold" | "conversational" */
  tone?: string;
  colorScheme?: string;
  darkMode?: boolean;
}

// ─── Assets ──────────────────────────────────────────────────

export interface CardAssetItem extends CardAssetRef {
  /** Content item ID when it differs from the underlying asset ID. */
  itemId?: string;
  title?: string;
  caption?: string;
  description?: string;
  price?: string;
  /** External destination, for example a portfolio project URL. */
  link?: string;
  url?: string; // for portfolio items — external project URL
}

export interface CardAssets {
  gallery: CardAssetItem[];
  services: CardAssetItem[];
  products: CardAssetItem[];
  portfolio: CardAssetItem[];
  team: CardAssetItem[];
  documents: CardAssetItem[];
  /** Optional for compatibility with saved v1 cards. */
  testimonials?: CardTestimonial[];
}

export interface CardTestimonial {
  id: string;
  customerName: string;
  testimonial: string;
  designation?: string;
  rating?: number;
  order: number;
}

/** Original user choices retained separately from AI recommendations. */
export interface CardPreferences {
  brandColors?: string[];
  colorTheme?: string;
  designStyle?: string;
  tone?: string;
  referenceUrls?: string[];
  specialRequirements?: string;
  additionalNotes?: string;
  selectedSections?: string[];
  letAIRecommendSections?: boolean;
  aiRecommendedSections?: string[];
}

// ─── Sections ────────────────────────────────────────────────

/**
 * Section IDs match the AVAILABLE_SECTIONS constants from Phase 1
 * plus the VynkCard Core section set.
 */
export type CardSectionId =
  | "hero"
  | "about"
  | "stats"
  | "services"
  | "products"
  | "portfolio"
  | "gallery"
  | "testimonials"
  | "why-choose-us"
  | "credentials"
  | "team"
  | "industries"
  | "faq"
  | "booking"
  | "location"
  | "enquiry"
  | "enquiry-form"
  | "qr-share"
  | "google-reviews"
  | "contact"
  | "footer";

export interface CardSection {
  id: CardSectionId | string; // string allows future custom sections
  enabled: boolean;
  order: number;
  /** Section-specific display config — controlled by CardRenderer, not AI */
  layout?: string;
  /** Raw section data supplied from onboarding or content editing */
  data?: Record<string, unknown>;
}

// ─── Actions ─────────────────────────────────────────────────

/**
 * Actions are the interactive capabilities of the card.
 * AI recommends which are enabled and the primary CTA label.
 * CardRenderer controls how they are rendered (sticky bar, buttons, etc.)
 */
export interface CardAction {
  enabled: boolean;
  label?: string;
  value?: string; // phone number, email address, URL, etc.
}

export interface CardActions {
  /** The primary call-to-action — shown most prominently */
  primaryCTA: {
    label: string;
    type: "call" | "whatsapp" | "email" | "website" | "booking" | "enquiry" | "maps" | "custom";
    value?: string;
  };
  /** Secondary CTAs shown in action bar / buttons */
  secondaryCTAs: Array<{
    label: string;
    type: CardActions["primaryCTA"]["type"];
    value?: string;
  }>;
  call?: CardAction;
  whatsapp?: CardAction;
  email?: CardAction;
  website?: CardAction;
  maps?: CardAction;
  saveContact?: CardAction;
  share?: CardAction;
  download?: CardAction;
  booking?: CardAction;
  enquiry?: CardAction;
}

// ─── SEO ─────────────────────────────────────────────────────

export interface CardSEO {
  title?: string;
  description?: string;
  keywords?: string[];
  /** Asset ref for OG image */
  ogImage?: CardAssetRef;
}

// ─── Analytics ───────────────────────────────────────────────

/** Phase 3+ — placeholder kept in shape for future analytics tracking */
export interface CardAnalytics {
  /** Future: GA4, Plausible, or VynkCard internal tracking ID */
  trackingId?: string;
  /** Whether analytics collection is enabled */
  enabled?: boolean;
}

// ─── Settings ────────────────────────────────────────────────

export type CardStatus = "draft" | "pending" | "published" | "archived";

export interface CardSettings {
  /** URL-friendly slug e.g. "dr-alpesh-kavad" */
  slug?: string;
  /** Full subdomain e.g. "dr-alpesh-kavad.vynkcard.com" — Phase 3+ */
  domain?: string;
  visibility?: "public" | "unlisted" | "private";
  status?: CardStatus;
  publishedAt?: string; // ISO 8601
  /** Internal DB record ID — populated after save */
  id?: string;
  /** User account ID that owns this card — populated after auth */
  userId?: string;
}

// ─── Features ────────────────────────────────────────────────

export interface CardFeatureConfig {
  appointmentBooking?: boolean;
  contactForm?: boolean;
  whatsapp?: boolean;
  googleReviews?: boolean;
  googleMaps?: boolean;
  payments?: boolean;
  leadForm?: boolean;
  booking?: boolean;
}

// ─── Root CardConfig ─────────────────────────────────────────

/**
 * CardConfig is the single source of truth for a VynkCard.
 *
 * AI populates:   business (summary), branding (colors/style hints),
 *                 theme (style/tone), sections (recommended + ordered),
 *                 actions (primaryCTA + secondaryCTAs), seo
 *
 * User populates: business (actual data), branding (logo/photo),
 *                 assets (gallery/services/etc.)
 *
 * CardRenderer reads this config and renders the card.
 * AI never generates React, HTML, or CSS directly.
 */
export interface CardConfig {
  /** Schema version — increment when breaking changes are made */
  version: number;
  business: CardBusiness;
  branding: CardBranding;
  theme: CardTheme;
  assets: CardAssets;
  sections: CardSection[];
  actions: CardActions;
  features: CardFeatureConfig;
  seo: CardSEO;
  analytics: CardAnalytics;
  settings: CardSettings;
  /** Optional so previously published v1 configs continue to load unchanged. */
  preferences?: CardPreferences;
}
