// ============================================================
// VynkCard AI Onboarding — Utilities
// Phase 1 Foundation — includes:
//   • Draft persistence (localStorage)
//   • Data normalization
//   • URL normalization
//   • Mock AI analysis (Phase 1 placeholder)
// ============================================================

import {
  AI_ONBOARDING_DRAFT_KEY,
  AI_ONBOARDING_DRAFT_VERSION,
  DEFAULT_ONBOARDING_DATA,
} from "./constants";
import {
  BUSINESS_DESCRIPTION_MAX_LENGTH,
  type AIAnalysis,
  type AIOnboardingData,
  type OnboardingDraft,
  type OnboardingStep,
} from "./types";

// ─── Draft Persistence ───────────────────────────────────────

/**
 * Persist the current onboarding draft to localStorage.
 * Fails silently if storage is unavailable or quota is exceeded.
 */
export function saveOnboardingDraft(currentStep: OnboardingStep, data: AIOnboardingData): void {
  try {
    const draft: OnboardingDraft = {
      version: AI_ONBOARDING_DRAFT_VERSION,
      updatedAt: new Date().toISOString(),
      currentStep,
      data,
    };
    localStorage.setItem(AI_ONBOARDING_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Storage may be unavailable (private browsing, quota exceeded, etc.)
    // Silently ignore — the onboarding still works in-memory
  }
}

/**
 * Load a previously saved draft from localStorage.
 * Returns null if no draft exists, storage is unavailable,
 * or the stored draft is corrupted / outdated.
 */
export function loadOnboardingDraft(): OnboardingDraft | null {
  try {
    const raw = localStorage.getItem(AI_ONBOARDING_DRAFT_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as unknown;

    // Basic structure validation
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      !("version" in parsed) ||
      !("data" in parsed) ||
      !("currentStep" in parsed)
    ) {
      return null;
    }

    const draft = parsed as OnboardingDraft;

    // Version check — discard stale drafts
    if (draft.version !== AI_ONBOARDING_DRAFT_VERSION) {
      clearOnboardingDraft();
      return null;
    }

    // Ensure nested structures are present (safe merge with defaults)
    draft.data = mergeDraftWithDefaults(draft.data);

    return draft;
  } catch {
    // Corrupted JSON or storage error — return null safely
    return null;
  }
}

/**
 * Remove the draft from localStorage.
 * Called after successful approval or explicit discard.
 */
export function clearOnboardingDraft(): void {
  try {
    localStorage.removeItem(AI_ONBOARDING_DRAFT_KEY);
  } catch {
    // Ignore
  }
}

/**
 * Deep-merge a potentially incomplete draft with safe defaults.
 * Ensures all nested objects exist even if draft is partial.
 */
function mergeDraftWithDefaults(data: Partial<AIOnboardingData>): AIOnboardingData {
  const defaults = DEFAULT_ONBOARDING_DATA;

  return {
    business: {
      ...defaults.business,
      ...(data.business ?? {}),
      // Phase 3B-1: preserve industriesServed array safely
      industriesServed: data.business?.industriesServed ?? undefined,
    },
    contact: {
      ...defaults.contact,
      ...(data.contact ?? {}),
      social: {
        ...defaults.contact.social,
        ...(data.contact?.social ?? {}),
      },
    },
    content: {
      ...defaults.content,
      ...(data.content ?? {}),
      features: {
        ...defaults.content.features,
        ...(data.content?.features ?? {}),
      },
      services: data.content?.services ?? [],
      products: data.content?.products ?? [],
      portfolio: data.content?.portfolio ?? [],
      gallery: data.content?.gallery ?? [],
      downloads: data.content?.downloads ?? [],
      testimonials: data.content?.testimonials ?? [],
      selectedSections: data.content?.selectedSections ?? [],
      letAIRecommendSections: data.content?.letAIRecommendSections ?? true,
      // Phase 3B-1 rich content — default to empty arrays for old drafts
      stats: data.content?.stats ?? [],
      credentials: data.content?.credentials ?? [],
      keyStrengths: data.content?.keyStrengths ?? [],
    },
    preferences: {
      ...defaults.preferences,
      ...(data.preferences ?? {}),
      brandColors: data.preferences?.brandColors ?? [],
      referenceUrls: data.preferences?.referenceUrls ?? [],
    },
  };
}

// ─── Data Normalization ───────────────────────────────────────

/**
 * Normalize onboarding data before AI analysis:
 * - Trim all strings
 * - Convert empty strings to undefined
 * - Normalize URLs
 * - Remove empty array items
 */
export function normalizeOnboardingData(data: AIOnboardingData): AIOnboardingData {
  const trimOrUndefined = (v?: string): string | undefined => {
    if (!v) return undefined;
    const t = v.trim();
    return t.length > 0 ? t : undefined;
  };

  return {
    business: {
      name: data.business.name.trim(),
      description: data.business.description.trim().slice(0, BUSINESS_DESCRIPTION_MAX_LENGTH),
      owner: trimOrUndefined(data.business.owner),
      designation: trimOrUndefined(data.business.designation),
      industry: trimOrUndefined(data.business.industry),
      customIndustry: trimOrUndefined(data.business.customIndustry),
      // Phase 3B-1: strip empty strings from industriesServed
      industriesServed: (data.business.industriesServed ?? [])
        .map((s) => s.trim())
        .filter((s) => s.length > 0),
      yearsInBusiness: trimOrUndefined(data.business.yearsInBusiness),
      mission: trimOrUndefined(data.business.mission),
      vision: trimOrUndefined(data.business.vision),
      targetAudience: trimOrUndefined(data.business.targetAudience),
      primaryAsset: data.business.primaryAsset,
    },
    contact: {
      phone: trimOrUndefined(data.contact.phone),
      whatsapp: trimOrUndefined(data.contact.whatsapp),
      email: trimOrUndefined(data.contact.email),
      website: normalizeUrl(data.contact.website),
      address: trimOrUndefined(data.contact.address),
      city: trimOrUndefined(data.contact.city),
      state: trimOrUndefined(data.contact.state),
      country: trimOrUndefined(data.contact.country),
      postalCode: trimOrUndefined(data.contact.postalCode),
      mapsUrl: trimOrUndefined(data.contact.mapsUrl),
      social: {
        instagram: normalizeSocialUrl(data.contact.social.instagram, "instagram.com"),
        facebook: normalizeSocialUrl(data.contact.social.facebook, "facebook.com"),
        linkedin: normalizeSocialUrl(data.contact.social.linkedin, "linkedin.com"),
        youtube: normalizeSocialUrl(data.contact.social.youtube, "youtube.com"),
        x: normalizeSocialUrl(data.contact.social.x, "x.com"),
        pinterest: normalizeSocialUrl(data.contact.social.pinterest, "pinterest.com"),
        threads: normalizeSocialUrl(data.contact.social.threads, "threads.net"),
        telegram: normalizeSocialUrl(data.contact.social.telegram, "t.me"),
      },
    },
    content: {
      ...data.content,
      services: data.content.services.filter((s) => s.name && s.name.trim().length > 0),
      products: data.content.products.filter((p) => p.name && p.name.trim().length > 0),
      portfolio: data.content.portfolio.filter((p) => p.name && p.name.trim().length > 0),
      gallery: data.content.gallery,
      downloads: data.content.downloads.filter((d) => d.name && d.name.trim().length > 0),
      testimonials: data.content.testimonials.filter(
        (t) => t.customerName && t.customerName.trim().length > 0,
      ),
      // Phase 3B-1: filter out incomplete/empty rows before submission
      stats: (data.content.stats ?? []).filter(
        (s) => s.value.trim().length > 0 && s.label.trim().length > 0,
      ),
      credentials: (data.content.credentials ?? []).filter((c) => c.title.trim().length > 0),
      keyStrengths: (data.content.keyStrengths ?? []).filter((k) => k.title.trim().length > 0),
    },
    preferences: {
      brandColors: data.preferences.brandColors.filter((c) => c && c.trim().length > 0),
      colorTheme: trimOrUndefined(data.preferences.colorTheme),
      designStyle: trimOrUndefined(data.preferences.designStyle),
      tone: trimOrUndefined(data.preferences.tone),
      referenceUrls: data.preferences.referenceUrls
        .map((u) => normalizeUrl(u) ?? "")
        .filter((u) => u.length > 0),
      specialRequirements: trimOrUndefined(data.preferences.specialRequirements),
      additionalNotes: trimOrUndefined(data.preferences.additionalNotes),
    },
  };
}

// ─── URL Normalization ────────────────────────────────────────

/**
 * Safely normalize a URL: add https:// if missing a scheme.
 * Does not aggressively rewrite unusual but valid URLs.
 * Returns undefined for empty/null input.
 */
export function normalizeUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (trimmed.length === 0) return undefined;

  // Already has a scheme
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  // Looks like a domain — add https://
  if (trimmed.includes(".")) return `https://${trimmed}`;

  // Unknown pattern — return as-is
  return trimmed;
}

/**
 * Normalize a social media URL or handle.
 * If the user entered just a path like "myprofile", prefix with the platform domain.
 */
function normalizeSocialUrl(value?: string, domain?: string): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (trimmed.length === 0) return undefined;

  // Already has a scheme
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  // Contains a dot — treat as partial URL
  if (trimmed.includes(".")) return `https://${trimmed}`;

  // Bare handle / username — prefix with platform domain
  if (domain) {
    const handle = trimmed.startsWith("@") ? trimmed.slice(1) : trimmed;
    return `https://${domain}/${handle}`;
  }

  return trimmed;
}

// ─── ID Generator ────────────────────────────────────────────

/**
 * Generate a lightweight unique ID for list items.
 * Not cryptographically secure — only used as React list keys.
 */
export function generateId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

// ─── Mock AI Analysis ─────────────────────────────────────────
// Phase 1: deterministic rule-based analysis.
// Phase 2+: replace with AIService.analyzeBusiness(data)

/**
 * Analyze normalized onboarding data and return AI-structured recommendations.
 * This function MUST remain a pure, side-effect-free function.
 * It will be replaced by an async AIService call in Phase 2.
 */
export function mockAnalyzeBusiness(data: AIOnboardingData): AIAnalysis {
  const normalized = normalizeOnboardingData(data);
  const industry = (
    normalized.business.industry ??
    normalized.business.customIndustry ??
    ""
  ).toLowerCase();
  const description = normalized.business.description.toLowerCase();

  // ─── Industry Detection ──────────────────────────────────
  const isHealthcare =
    /healthcare|health|doctor|clinic|hospital|chiropractic|dental|dentist|medical|physio|therapy|therapist|ayurved|homeopath|surgeon/.test(
      industry + " " + description,
    );
  const isRestaurant =
    /restaurant|food|cafe|cafeteria|hotel|catering|bakery|kitchen|dining|bistro|eatery|pizza|burger|dhaba|tiffin/.test(
      industry + " " + description,
    );
  const isRealEstate =
    /real.?estate|property|properties|builder|developer|realty|homes|flat|apartment|plot|land/.test(
      industry + " " + description,
    );
  const isFreelancer =
    /freelancer|freelance|independent|self.?employed|solopreneur|designer|developer|photographer|videographer|writer|editor/.test(
      industry + " " + description,
    );
  const isConsultant =
    /consultant|consulting|advisory|advisor|coach|coaching|mentor|strategy|management|hr|finance|legal|law|chartered/.test(
      industry + " " + description,
    );
  const isAgency =
    /agency|studio|firm|company|solutions|services|marketing|digital|branding|creative|advertising/.test(
      industry + " " + description,
    );
  const isFitness =
    /fitness|gym|trainer|yoga|pilates|wellness|sports|nutrition|dietitian|physiotherapist/.test(
      industry + " " + description,
    );
  const isBeauty =
    /beauty|salon|spa|makeup|cosmetics|grooming|hair|nail|skin|aesthetics|parlour/.test(
      industry + " " + description,
    );
  const isEducation =
    /education|school|college|tutor|tutoring|teaching|coaching class|institute|academy|training/.test(
      industry + " " + description,
    );
  const isRetail =
    /retail|shop|store|showroom|boutique|clothing|fashion|accessories|electronics|appliances/.test(
      industry + " " + description,
    );

  // ─── Determine Type & Recommendations ───────────────────

  let businessType = "Business";
  let recommendedSections: string[] = [];
  let primaryCTA = "Contact Us";
  let secondaryCTAs: string[] = ["WhatsApp", "Get Directions"];
  let colorDirection = "Deep blue and white — professional and trustworthy";
  let typographyDirection = "Clean, modern sans-serif";

  if (isHealthcare) {
    businessType = "Healthcare Professional";
    recommendedSections = [
      "about",
      "services",
      "credentials",
      "gallery",
      "testimonials",
      "booking",
      "location",
      "contact",
    ];
    primaryCTA = "Book Appointment";
    secondaryCTAs = ["Call Now", "WhatsApp", "Get Directions"];
    colorDirection = "Calming teal or blue — trust and healing";
    typographyDirection = "Clean, readable sans-serif";
  } else if (isRestaurant) {
    businessType = "Restaurant / Food Business";
    recommendedSections = [
      "about",
      "products",
      "gallery",
      "testimonials",
      "booking",
      "location",
      "contact",
    ];
    primaryCTA = "View Menu";
    secondaryCTAs = ["Reserve a Table", "Call Now", "Get Directions"];
    colorDirection = "Warm earthy tones or bold food colors";
    typographyDirection = "Expressive display font with clean body text";
  } else if (isRealEstate) {
    businessType = "Real Estate Professional";
    recommendedSections = [
      "about",
      "services",
      "products",
      "gallery",
      "testimonials",
      "location",
      "enquiry-form",
      "contact",
    ];
    primaryCTA = "Request a Callback";
    secondaryCTAs = ["View Properties", "WhatsApp", "Get Directions"];
    colorDirection = "Premium gold and deep navy — luxury and trust";
    typographyDirection = "Elegant serif or premium sans-serif";
  } else if (isFreelancer) {
    businessType = "Freelancer / Independent Professional";
    recommendedSections = ["about", "services", "portfolio", "testimonials", "contact"];
    primaryCTA = "Hire Me";
    secondaryCTAs = ["View Portfolio", "WhatsApp", "Email Me"];
    colorDirection = "Creative and modern — brand-led colors";
    typographyDirection = "Modern, expressive typography";
  } else if (isConsultant) {
    businessType = "Consultant / Advisor";
    recommendedSections = [
      "about",
      "services",
      "why-choose-us",
      "credentials",
      "testimonials",
      "booking",
      "contact",
    ];
    primaryCTA = "Book a Consultation";
    secondaryCTAs = ["Call Now", "WhatsApp", "Learn More"];
    colorDirection = "Deep navy or charcoal — authority and expertise";
    typographyDirection = "Premium, authoritative sans-serif";
  } else if (isAgency) {
    businessType = "Agency / Studio";
    recommendedSections = [
      "about",
      "services",
      "portfolio",
      "why-choose-us",
      "team",
      "testimonials",
      "contact",
      "enquiry-form",
    ];
    primaryCTA = "Get a Quote";
    secondaryCTAs = ["View Our Work", "WhatsApp", "Contact"];
    colorDirection = "Bold brand-forward colors — creative and dynamic";
    typographyDirection = "Modern, expressive typography";
  } else if (isFitness) {
    businessType = "Fitness & Wellness";
    recommendedSections = [
      "about",
      "services",
      "gallery",
      "testimonials",
      "booking",
      "location",
      "contact",
    ];
    primaryCTA = "Book a Session";
    secondaryCTAs = ["Call Now", "WhatsApp", "Get Directions"];
    colorDirection = "Energetic — dark with vibrant accent";
    typographyDirection = "Strong, bold modern typography";
  } else if (isBeauty) {
    businessType = "Beauty & Grooming";
    recommendedSections = [
      "about",
      "services",
      "gallery",
      "testimonials",
      "booking",
      "location",
      "contact",
    ];
    primaryCTA = "Book Appointment";
    secondaryCTAs = ["Call Now", "WhatsApp", "View Gallery"];
    colorDirection = "Elegant pastels or luxe gold and black";
    typographyDirection = "Elegant, premium typography";
  } else if (isEducation) {
    businessType = "Education / Training";
    recommendedSections = [
      "about",
      "services",
      "why-choose-us",
      "credentials",
      "testimonials",
      "enquiry-form",
      "contact",
      "location",
    ];
    primaryCTA = "Enquire Now";
    secondaryCTAs = ["Call Now", "WhatsApp", "Get Directions"];
    colorDirection = "Trustworthy blue or academic tones";
    typographyDirection = "Clear, legible and academic";
  } else if (isRetail) {
    businessType = "Retail / Shop";
    recommendedSections = ["about", "products", "gallery", "location", "contact", "enquiry-form"];
    primaryCTA = "Shop Now";
    secondaryCTAs = ["Call Now", "WhatsApp", "Get Directions"];
    colorDirection = "Vibrant retail colors — inviting and energetic";
    typographyDirection = "Bold product-forward typography";
  } else {
    // Generic / fallback
    businessType = "Professional / Business";
    recommendedSections = [
      "about",
      "services",
      "why-choose-us",
      "testimonials",
      "contact",
      "location",
    ];
    primaryCTA = "Contact Us";
    secondaryCTAs = ["Call Now", "WhatsApp"];
    colorDirection = "Professional blues and neutrals";
    typographyDirection = "Clean, modern sans-serif";
  }

  // ─── Design direction overrides from user preferences ────
  const designStyle =
    data.preferences.designStyle && data.preferences.designStyle !== "ai-decide"
      ? data.preferences.designStyle
      : "modern";

  const tone =
    data.preferences.tone && data.preferences.tone !== "ai-decide"
      ? data.preferences.tone
      : "professional";

  // ─── Recommended features ────────────────────────────────
  const recommendedFeatures: string[] = [];
  if (isHealthcare || isFitness || isBeauty || isConsultant)
    recommendedFeatures.push("Appointment Booking");
  if (isRestaurant || isRetail) recommendedFeatures.push("Online Booking");
  recommendedFeatures.push("WhatsApp Button");
  recommendedFeatures.push("Contact Form");
  if (isHealthcare || isRestaurant || isRetail || isConsultant || isAgency)
    recommendedFeatures.push("Google Reviews");
  if (isHealthcare || isRestaurant || isRealEstate || isRetail || isFitness || isBeauty)
    recommendedFeatures.push("Google Maps");

  // ─── Content recommendations ─────────────────────────────
  const contentRecommendations: string[] = [
    "Add a professional profile photo to build trust.",
    "Include a clear, concise business description.",
    "List your key services with brief descriptions.",
  ];
  if (!data.contact.phone && !data.contact.whatsapp) {
    contentRecommendations.push("Add your phone number so customers can reach you easily.");
  }
  if (!data.contact.social.instagram && !data.contact.social.facebook) {
    contentRecommendations.push(
      "Consider adding your social media profiles for better engagement.",
    );
  }
  if (data.content.testimonials.length === 0) {
    contentRecommendations.push(
      "Testimonials can significantly increase your credibility — add a few.",
    );
  }

  // ─── SEO Recommendations ─────────────────────────────────
  const city = normalized.contact.city ?? "";
  const businessName = normalized.business.name;
  const seoTitle = city ? `${businessName} — ${city}` : businessName;
  const seoDescription = normalized.business.description.slice(0, 160);

  // ─── Business Summary ────────────────────────────────────
  const audienceText = normalized.business.targetAudience
    ? `, serving ${normalized.business.targetAudience}`
    : "";
  const cityText = city ? ` based in ${city}` : "";
  const businessSummary = `${businessName} is a ${businessType.toLowerCase()}${cityText}${audienceText}. ${normalized.business.description.slice(0, 200)}`;

  return {
    businessType,
    industry: industry || "General Business",
    audience: normalized.business.targetAudience,
    businessSummary,
    recommendedSections,
    primaryCTA,
    secondaryCTAs,
    designDirection: {
      style: designStyle,
      tone,
      colorDirection,
      typographyDirection,
    },
    recommendedFeatures,
    contentRecommendations,
    seoRecommendations: {
      title: seoTitle,
      description: seoDescription,
      keywords: [businessType.toLowerCase(), city, industry].filter(Boolean),
    },
  };
}
