// ============================================================
// VynkCard AI Onboarding — Constants
// Phase 1 Foundation
// ============================================================

import type { AIOnboardingData } from "./types";
import { DEFAULT_CARD_COLOR_THEME } from "@/lib/card-color-themes";

// ─── Draft Storage Key ───────────────────────────────────────

export const AI_ONBOARDING_DRAFT_KEY = "vynkcard:ai-onboarding:draft";
export const AI_ONBOARDING_DRAFT_VERSION = 1;

// ─── Industries ──────────────────────────────────────────────

export const INDUSTRY_OPTIONS = [
  { value: "healthcare", label: "Healthcare" },
  { value: "restaurant", label: "Restaurant & Food" },
  { value: "real-estate", label: "Real Estate" },
  { value: "professional-services", label: "Professional Services" },
  { value: "consultant", label: "Consultant" },
  { value: "freelancer", label: "Freelancer" },
  { value: "agency", label: "Agency" },
  { value: "retail", label: "Retail" },
  { value: "education", label: "Education" },
  { value: "fitness", label: "Fitness & Wellness" },
  { value: "beauty", label: "Beauty & Grooming" },
  { value: "automotive", label: "Automotive" },
  { value: "technology", label: "Technology" },
  { value: "other", label: "Other" },
  { value: "ai-decide", label: "Let AI Decide" },
] as const;

// ─── Available Card Sections ─────────────────────────────────

export const AVAILABLE_SECTIONS = [
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "products", label: "Products" },
  { id: "portfolio", label: "Portfolio" },
  { id: "gallery", label: "Gallery" },
  { id: "testimonials", label: "Testimonials" },
  { id: "faq", label: "FAQ" },
  { id: "industries", label: "Industries Served" },
  { id: "why-choose-us", label: "Why Choose Us" },
  { id: "credentials", label: "Credentials & Awards" },
  { id: "team", label: "Team" },
  { id: "downloads", label: "Downloads" },
  { id: "contact", label: "Contact" },
  { id: "location", label: "Location" },
  { id: "booking", label: "Booking" },
  { id: "enquiry-form", label: "Enquiry Form" },
  { id: "google-reviews", label: "Google Reviews" },
] as const;

export type SectionId = (typeof AVAILABLE_SECTIONS)[number]["id"];

// ─── Available Features ──────────────────────────────────────

export const AVAILABLE_FEATURES = [
  { id: "appointmentBooking", label: "Appointment Booking" },
  { id: "contactForm", label: "Contact Form" },
  { id: "whatsapp", label: "WhatsApp Button" },
  { id: "googleReviews", label: "Google Reviews" },
  { id: "googleMaps", label: "Google Maps" },
  { id: "payments", label: "Payments" },
  { id: "leadForm", label: "Lead Form" },
  { id: "booking", label: "Online Booking" },
] as const;

export type FeatureId = (typeof AVAILABLE_FEATURES)[number]["id"];

// ─── Design Styles ───────────────────────────────────────────

export const DESIGN_STYLES = [
  { value: "premium", label: "Premium" },
  { value: "minimal", label: "Minimal" },
  { value: "professional", label: "Professional" },
  { value: "modern", label: "Modern" },
  { value: "luxury", label: "Luxury" },
  { value: "bold", label: "Bold" },
  { value: "clean", label: "Clean" },
  { value: "creative", label: "Creative" },
  { value: "ai-decide", label: "Let AI Decide" },
] as const;

// ─── Tone Options ────────────────────────────────────────────

export const TONE_OPTIONS = [
  { value: "professional", label: "Professional" },
  { value: "friendly", label: "Friendly" },
  { value: "premium", label: "Premium" },
  { value: "trustworthy", label: "Trustworthy" },
  { value: "modern", label: "Modern" },
  { value: "bold", label: "Bold" },
  { value: "minimal", label: "Minimal" },
  { value: "conversational", label: "Conversational" },
  { value: "ai-decide", label: "Let AI Decide" },
] as const;

// ─── Preset Brand Colors ─────────────────────────────────────

export const PRESET_BRAND_COLORS = [
  "#1a1a2e",
  "#0f3460",
  "#16213e",
  "#533483",
  "#2b2d42",
  "#e63946",
  "#c77dff",
  "#2d6a4f",
  "#184e77",
  "#7b2d8b",
  "#b5179e",
  "#f77f00",
  "#3a0ca3",
  "#023e8a",
  "#1b4332",
  "#6d6875",
];

// ─── Social Media Field Definitions ─────────────────────────

export const SOCIAL_FIELDS = [
  { key: "instagram" as const, label: "Instagram", placeholder: "instagram.com/yourbusiness" },
  { key: "facebook" as const, label: "Facebook", placeholder: "facebook.com/yourbusiness" },
  { key: "linkedin" as const, label: "LinkedIn", placeholder: "linkedin.com/in/yourprofile" },
  { key: "youtube" as const, label: "YouTube", placeholder: "youtube.com/@yourchannel" },
  { key: "x" as const, label: "X (Twitter)", placeholder: "x.com/yourhandle" },
  { key: "pinterest" as const, label: "Pinterest", placeholder: "pinterest.com/yourprofile" },
  { key: "threads" as const, label: "Threads", placeholder: "threads.net/@yourprofile" },
  { key: "telegram" as const, label: "Telegram", placeholder: "t.me/yourusername" },
];

// ─── Step Labels ─────────────────────────────────────────────

export const STEP_LABELS: Record<number, string> = {
  1: "Business",
  2: "Contact & Location",
  3: "Content & Features",
  4: "Preferences",
};

export const TOTAL_STEPS = 4;

// ─── Empty / Default Onboarding Data ─────────────────────────

export const DEFAULT_ONBOARDING_DATA: AIOnboardingData = {
  business: {
    name: "",
    description: "",
  },
  contact: {
    social: {},
  },
  content: {
    selectedSections: [],
    letAIRecommendSections: true,
    services: [],
    products: [],
    portfolio: [],
    gallery: [],
    downloads: [],
    testimonials: [],
    features: {
      appointmentBooking: false,
      contactForm: false,
      whatsapp: false,
      googleReviews: false,
      googleMaps: false,
      payments: false,
      leadForm: false,
      booking: false,
    },
    // Phase 3B-1 rich content — empty by default
    stats: [],
    credentials: [],
    keyStrengths: [],
  },
  preferences: {
    brandColors: [...DEFAULT_CARD_COLOR_THEME.colors],
    colorTheme: DEFAULT_CARD_COLOR_THEME.id,
    referenceUrls: [],
  },
};
