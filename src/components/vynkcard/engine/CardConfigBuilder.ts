// ============================================================
// VynkCard Core — CardConfigBuilder
// Phase 2A
//
// Pure function. No API calls, no side effects, no env access.
//
// Pipeline:
//   AIOnboardingData + AIAnalysis → CardConfig
//
// AI decides WHAT (structure, recommendations).
// CardRenderer decides HOW (layout, spacing, animations).
// ============================================================

import type { AIAnalysis, AIOnboardingData } from "@/components/onboarding/AIOnboarding/types";
import type {
  CardActions,
  CardAssets,
  CardBranding,
  CardBusiness,
  CardConfig,
  CardFeatureConfig,
  CardPreferences,
  CardSection,
  CardSectionId,
  CardSEO,
  CardSettings,
  CardTheme,
} from "@/components/vynkcard/types/card-config";

// ─── Section data item types ─────────────────────────────────
// These match the contracts expected by CardRenderer exactly.

export interface StatItem {
  value: string;
  label: string;
}

export interface WhyChooseItem {
  title: string;
  body: string;
}

export interface CredentialItem {
  title: string;
  subtitle?: string;
}

// ─── CTA type resolver ───────────────────────────────────────

function resolveCTAType(label: string): CardActions["primaryCTA"]["type"] {
  const l = label.toLowerCase();
  if (l.includes("book") || l.includes("appointment")) return "booking";
  if (l.includes("whatsapp")) return "whatsapp";
  if (l.includes("call") || l.includes("phone")) return "call";
  if (l.includes("email") || l.includes("mail")) return "email";
  if (l.includes("enquir") || l.includes("quote") || l.includes("request")) return "enquiry";
  if (l.includes("menu") || l.includes("website") || l.includes("view") || l.includes("portfolio"))
    return "website";
  if (l.includes("map") || l.includes("direction")) return "maps";
  return "custom";
}

// ─── Section data builders ───────────────────────────────────

/**
 * Build stats items from user-provided data only.
 *
 * Priority:
 *  1. Explicit custom stats entered by the user (content.stats)
 *  2. yearsInBusiness fallback — only when NO custom stats exist
 *
 * User-provided values are used verbatim — no "+" is appended.
 * NEVER fabricates counts or percentages.
 */
function buildStatsItems(data: AIOnboardingData): StatItem[] {
  // User-provided custom stats take full priority
  const customStats = (data.content.stats ?? []).filter(
    (s) => s.value.trim().length > 0 && s.label.trim().length > 0,
  );
  if (customStats.length > 0) {
    return customStats.map((s) => ({ value: s.value.trim(), label: s.label.trim() }));
  }

  // Fallback: yearsInBusiness only when the user provided it and no custom stats exist
  const years = data.business.yearsInBusiness?.trim();
  if (years) {
    const value = /[+%a-z]/i.test(years) ? years : `${years}+`;
    return [{ value, label: "Years in Business" }];
  }

  return [];
}

/**
 * Build credentials items from user-provided data only.
 *
 * Maps CredentialItem (rich: title + type + issuer + year + description)
 * to the CardRenderer contract: { title, subtitle? }.
 *
 * subtitle is assembled from the most useful available optional fields.
 * AI must NOT invent credentials — only user-supplied data is used.
 */
function buildCredentialsItems(data: AIOnboardingData): CredentialItem[] {
  const creds = (data.content.credentials ?? []).filter((c) => c.title.trim().length > 0);
  return creds.map((c) => {
    // Build subtitle from available metadata — prefer type + issuer, fall back to year / description
    const parts: string[] = [];
    if (c.type?.trim()) parts.push(c.type.trim());
    if (c.issuer?.trim()) parts.push(c.issuer.trim());
    if (c.year?.trim() && parts.length < 2) parts.push(c.year.trim());
    const subtitle = parts.length > 0 ? parts.join(" · ") : c.description?.trim();
    return { title: c.title.trim(), subtitle };
  });
}

/**
 * Build why-choose-us items.
 *
 * Priority and order:
 *  1. Feature-derived items (factual: user enabled these capabilities)
 *  2. User-provided key strengths appended after feature items
 *
 * Deduplication: key strength titles that duplicate a feature-derived
 * title (case-insensitive) are skipped to avoid redundancy.
 * AI must NOT invent strengths.
 */
function buildWhyChooseItems(data: AIOnboardingData): WhyChooseItem[] {
  const features = data.content.features;
  const items: WhyChooseItem[] = [];

  if (features.appointmentBooking || features.booking) {
    items.push({
      title: "Easy Appointment Booking",
      body: "Schedule consultations and sessions directly — no back-and-forth required.",
    });
  }
  if (features.whatsapp) {
    items.push({
      title: "WhatsApp for Instant Queries",
      body: "Reach us on WhatsApp for quick questions and real-time responses.",
    });
  }
  if (features.contactForm || features.leadForm) {
    items.push({
      title: "Simple Enquiry Form",
      body: "Send your requirements in seconds and we'll get back to you promptly.",
    });
  }
  if (features.googleMaps) {
    items.push({
      title: "Easy to Find",
      body: "Locate us on Google Maps with a single tap — directions ready when you are.",
    });
  }
  if (features.googleReviews) {
    items.push({
      title: "Verified Reviews",
      body: "Read what our clients say on Google before making your decision.",
    });
  }
  if (features.payments) {
    items.push({
      title: "Secure Online Payments",
      body: "Pay conveniently and securely online — no cash handling required.",
    });
  }

  // Append user-provided key strengths, skipping any whose title matches
  // an already-included feature-derived item (case-insensitive comparison).
  const existingTitles = new Set(items.map((i) => i.title.toLowerCase()));
  for (const ks of data.content.keyStrengths ?? []) {
    const title = ks.title.trim();
    if (!title || existingTitles.has(title.toLowerCase())) continue;
    items.push({ title, body: ks.body?.trim() ?? "" });
    existingTitles.add(title.toLowerCase());
  }

  return items;
}

/**
 * Build industries list.
 *
 * Priority:
 *  1. industriesServed[] — explicit multi-industry list (Phase 3B-1)
 *  2. customIndustry — single custom text entry
 *  3. industry option value — mapped to display label
 *  4. Empty → no section
 *
 * Does NOT fabricate industries from AI inference.
 */
function buildIndustriesItems(data: AIOnboardingData): string[] {
  // 1. Explicit multi-industry list (Phase 3B-1) — highest priority
  const served = (data.business.industriesServed ?? [])
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  if (served.length > 0) return served;

  // 2. Single custom industry text
  const custom = data.business.customIndustry?.trim();
  if (custom && custom.length > 0) return [custom];

  // 3. Single industry option value mapped to display label
  const industry = data.business.industry?.trim();
  if (!industry || industry === "ai-decide" || industry === "other") return [];

  const industryLabels: Record<string, string> = {
    healthcare: "Healthcare",
    restaurant: "Restaurant & Food",
    "real-estate": "Real Estate",
    "professional-services": "Professional Services",
    consultant: "Consulting",
    freelancer: "Freelancing",
    agency: "Agency / Studio",
    retail: "Retail",
    education: "Education",
    fitness: "Fitness & Wellness",
    beauty: "Beauty & Grooming",
    automotive: "Automotive",
    technology: "Technology",
  };

  return [industryLabels[industry] ?? industry];
}

// ─── Section builder ────────────────────────────────────────

function buildSections(data: AIOnboardingData, recommendedSections: string[]): CardSection[] {
  const sourceSections =
    !data.content.letAIRecommendSections && data.content.selectedSections.length > 0
      ? data.content.selectedSections
      : recommendedSections;

  // Always prepend hero if not already present
  const sectionList = sourceSections.includes("hero")
    ? sourceSections
    : ["hero", ...sourceSections];

  // Always append footer if not present
  const withFooter = sectionList.includes("footer") ? sectionList : [...sectionList, "footer"];

  // Pre-compute section data payloads so each section can be
  // correctly enabled/disabled based on whether data actually exists.
  const statsItems = buildStatsItems(data);
  const whyChooseItems = buildWhyChooseItems(data);
  const industriesItems = buildIndustriesItems(data);
  const credentialsItems = buildCredentialsItems(data);

  return withFooter.map((id, index) => {
    const base = { id: id as CardSectionId, order: index };

    switch (id) {
      case "stats":
        return {
          ...base,
          enabled: statsItems.length > 0,
          data: statsItems.length > 0 ? { items: statsItems } : undefined,
        };

      case "why-choose-us":
        return {
          ...base,
          enabled: whyChooseItems.length > 0,
          data: whyChooseItems.length > 0 ? { items: whyChooseItems } : undefined,
        };

      case "credentials":
        // Enabled when user has actually provided credentials (Phase 3B-1).
        // Disabled when no credentials exist — no fabrication.
        return {
          ...base,
          enabled: credentialsItems.length > 0,
          data: credentialsItems.length > 0 ? { items: credentialsItems } : undefined,
        };

      case "industries":
        return {
          ...base,
          enabled: industriesItems.length > 0,
          data: industriesItems.length > 0 ? { items: industriesItems } : undefined,
        };

      default:
        return { ...base, enabled: true };
    }
  });
}

// ─── Build actions from analysis + contact data ─────────────

function buildActions(analysis: AIAnalysis, contact: AIOnboardingData["contact"]): CardActions {
  const primaryType = resolveCTAType(analysis.primaryCTA);

  // Resolve primary CTA value from contact data where applicable
  const primaryValue = (() => {
    if (primaryType === "call") return contact.phone;
    if (primaryType === "whatsapp") return contact.whatsapp;
    if (primaryType === "email") return contact.email;
    if (primaryType === "website") return contact.website;
    if (primaryType === "maps") return contact.mapsUrl;
    return undefined;
  })();

  const secondaryCTAs = analysis.secondaryCTAs.flatMap((label) => {
    const type = resolveCTAType(label);
    const value = (() => {
      if (type === "call") return contact.phone;
      if (type === "whatsapp") return contact.whatsapp;
      if (type === "email") return contact.email;
      if (type === "website") return contact.website;
      if (type === "maps") return contact.mapsUrl;
      return undefined;
    })();
    if (["call", "whatsapp", "email", "website", "maps"].includes(type) && !value) return [];
    return [{ label, type, value }];
  });

  const primaryCTA =
    ["call", "whatsapp", "email", "website", "maps"].includes(primaryType) && !primaryValue
      ? { label: "Enquire", type: "enquiry" as const }
      : { label: analysis.primaryCTA, type: primaryType, value: primaryValue };

  return {
    primaryCTA,
    secondaryCTAs,
    call: contact.phone
      ? { enabled: true, label: "Call Now", value: contact.phone }
      : { enabled: false },
    whatsapp: contact.whatsapp
      ? { enabled: true, label: "WhatsApp", value: contact.whatsapp }
      : { enabled: false },
    email: contact.email
      ? { enabled: true, label: "Email", value: contact.email }
      : { enabled: false },
    website: contact.website
      ? { enabled: true, label: "Website", value: contact.website }
      : { enabled: false },
    maps: contact.mapsUrl
      ? { enabled: true, label: "Get Directions", value: contact.mapsUrl }
      : { enabled: false },
    saveContact: { enabled: true, label: "Save Contact" },
    share: { enabled: true, label: "Share Card" },
    download: { enabled: false },
    booking: { enabled: false },
    enquiry: { enabled: true, label: "Enquire" },
  };
}

// ─── Build branding from preferences + analysis ─────────────

function buildBranding(data: AIOnboardingData): CardBranding {
  const colors = data.preferences.brandColors;
  const uploadedAsset = data.business.primaryAsset;

  if (!uploadedAsset) {
    return {
      brandName: data.business.name,
      primaryColor: colors[0] ?? undefined,
      secondaryColor: colors[1] ?? undefined,
      accentColor: colors[2] ?? undefined,
    };
  }

  // Priority: durableUrl > previewUrl (blob:)
  // durableUrl is a durable /api/asset/:id URL that survives browser refresh.
  // previewUrl is a temporary blob: URL valid only for the current browser session.
  // When durableUrl is present it is used as the canonical asset URL.
  // When only previewUrl is present the asset is flagged temporary: true so
  // CardRenderer and published-card logic can handle it gracefully.
  const canonicalUrl = uploadedAsset.durableUrl ?? uploadedAsset.previewUrl;
  const isTemporary =
    !uploadedAsset.durableUrl && Boolean(uploadedAsset.previewUrl?.startsWith("blob:"));
  const isPdf = uploadedAsset.fileType === "application/pdf";

  const primaryAsset = canonicalUrl
    ? {
        id: uploadedAsset.assetId,
        type: isPdf ? "document" : "image",
        url: canonicalUrl,
        alt: `${data.business.name} primary asset`,
        fileName: uploadedAsset.fileName,
        fileType: uploadedAsset.fileType,
        fileSize: uploadedAsset.fileSize,
        temporary: isTemporary,
      }
    : undefined;

  return {
    brandName: data.business.name,
    primaryAsset,
    // Only set logo when we have a durable image URL — never a blob: or PDF.
    // This ensures the logo rendered on the published card is always fetchable.
    logo:
      canonicalUrl && !isPdf && !isTemporary
        ? {
            ...primaryAsset,
            type: "logo",
            alt: `${data.business.name} logo`,
          }
        : // Fall back: show logo in preview from blob: URL (temporary flag set),
          // but do not use it as the published canonical logo URL.
          uploadedAsset.previewUrl && !isPdf
          ? {
              id: uploadedAsset.assetId,
              type: "logo",
              url: uploadedAsset.previewUrl,
              alt: `${data.business.name} logo`,
              fileName: uploadedAsset.fileName,
              fileType: uploadedAsset.fileType,
              fileSize: uploadedAsset.fileSize,
              temporary: true,
            }
          : undefined,
    primaryColor: colors[0] ?? undefined,
    secondaryColor: colors[1] ?? undefined,
    accentColor: colors[2] ?? undefined,
  };
}

// ─── Build theme from analysis + preferences ────────────────

function buildTheme(analysis: AIAnalysis, preferences: AIOnboardingData["preferences"]): CardTheme {
  const style =
    preferences.designStyle && preferences.designStyle !== "ai-decide"
      ? preferences.designStyle
      : analysis.designDirection.style;

  const tone =
    preferences.tone && preferences.tone !== "ai-decide"
      ? preferences.tone
      : analysis.designDirection.tone;

  return {
    style,
    tone,
    colorScheme: preferences.colorTheme,
    darkMode: preferences.colorTheme === "midnight-pro",
  };
}

// ─── Build business block ────────────────────────────────────

function buildBusiness(data: AIOnboardingData, analysis: AIAnalysis): CardBusiness {
  const { business, contact } = data;
  const userIndustry =
    business.customIndustry?.trim() ||
    (business.industry && business.industry !== "ai-decide" && business.industry !== "other"
      ? business.industry
      : undefined);
  return {
    name: business.name,
    businessType: analysis.businessType,
    owner: business.owner,
    designation: business.designation,
    industry: userIndustry ?? analysis.industry,
    // User-provided description preserved verbatim — never replaced by AI
    description: business.description,
    // AI-generated summary shown as a card headline
    summary: analysis.businessSummary,
    yearsInBusiness: business.yearsInBusiness,
    targetAudience: business.targetAudience ?? analysis.audience,
    mission: business.mission,
    vision: business.vision,
    phone: contact.phone,
    whatsapp: contact.whatsapp,
    email: contact.email,
    website: contact.website,
    location: {
      address: contact.address,
      city: contact.city,
      state: contact.state,
      country: contact.country,
      postalCode: contact.postalCode,
      mapsUrl: contact.mapsUrl,
      workingHours: contact.workingHours,
    },
    social: {
      instagram: contact.social.instagram,
      facebook: contact.social.facebook,
      linkedin: contact.social.linkedin,
      youtube: contact.social.youtube,
      x: contact.social.x,
      pinterest: contact.social.pinterest,
      threads: contact.social.threads,
      telegram: contact.social.telegram,
    },
  };
}

// ─── Build empty assets scaffold ────────────────────────────

function buildAssets(data: AIOnboardingData): CardAssets {
  return {
    // Map onboarding content items to CardAssetItems
    services: data.content.services.map((s, i) => ({
      id: s.image?.id ?? s.id,
      itemId: s.id,
      type: "service",
      title: s.name,
      description: s.description,
      price: s.price,
      order: s.image?.order ?? i,
      url: s.image?.url,
      alt: s.image?.alt ?? s.name,
    })),
    products: data.content.products.map((p, i) => ({
      id: p.image?.id ?? p.id,
      itemId: p.id,
      type: "product",
      title: p.name,
      description: p.description,
      price: p.price,
      order: p.image?.order ?? i,
      url: p.image?.url,
      alt: p.image?.alt ?? p.name,
    })),
    portfolio: data.content.portfolio.map((p, i) => ({
      id: p.image?.id ?? p.id,
      itemId: p.id,
      type: "portfolio",
      title: p.name,
      description: p.description,
      url: p.image?.url,
      link: p.url,
      order: p.image?.order ?? i,
      alt: p.image?.alt ?? p.name,
    })),
    gallery: data.content.gallery.map((g, i) => ({
      id: g.image.id ?? g.id,
      itemId: g.id,
      type: "gallery",
      url: g.image.url,
      alt: g.image.alt ?? g.caption ?? `Gallery image ${i + 1}`,
      caption: g.caption,
      order: g.image.order ?? i,
    })),
    team: [],
    documents: data.content.downloads.map((d, i) => ({
      id: d.fileRef?.id ?? d.id,
      itemId: d.id,
      type: d.type ?? d.fileRef?.type ?? "document",
      title: d.name,
      url: d.fileRef?.url,
      alt: d.fileRef?.alt ?? d.name,
      order: d.fileRef?.order ?? i,
    })),
    testimonials: data.content.testimonials.map((testimonial, order) => ({
      ...testimonial,
      order,
    })),
  };
}

function buildPreferences(data: AIOnboardingData, analysis: AIAnalysis): CardPreferences {
  return {
    brandColors: [...data.preferences.brandColors],
    colorTheme: data.preferences.colorTheme,
    designStyle: data.preferences.designStyle,
    tone: data.preferences.tone,
    referenceUrls: [...data.preferences.referenceUrls],
    specialRequirements: data.preferences.specialRequirements,
    additionalNotes: data.preferences.additionalNotes,
    selectedSections: [...data.content.selectedSections],
    letAIRecommendSections: data.content.letAIRecommendSections,
    aiRecommendedSections: [...analysis.recommendedSections],
  };
}

// ─── Build feature config ────────────────────────────────────

function buildFeatures(data: AIOnboardingData): CardFeatureConfig {
  return {
    appointmentBooking: data.content.features.appointmentBooking,
    contactForm: data.content.features.contactForm,
    whatsapp: data.content.features.whatsapp,
    googleReviews: data.content.features.googleReviews,
    googleMaps: data.content.features.googleMaps,
    payments: data.content.features.payments,
    leadForm: data.content.features.leadForm,
    booking: data.content.features.booking,
  };
}

// ─── Build SEO ───────────────────────────────────────────────

function buildSEO(analysis: AIAnalysis): CardSEO {
  return {
    title: analysis.seoRecommendations?.title,
    description: analysis.seoRecommendations?.description,
    keywords: analysis.seoRecommendations?.keywords,
  };
}

// ─── Build default settings ──────────────────────────────────

function buildSettings(): CardSettings {
  return {
    status: "draft",
    visibility: "private",
  };
}

// ─── Main Builder ────────────────────────────────────────────

/**
 * Pure function. No side effects.
 * Converts normalized AIOnboardingData + AIAnalysis into a CardConfig.
 *
 * Call this AFTER receiving AIAnalysis from either:
 *   - mockAnalyzeBusiness()  (Phase 1 / development)
 *   - AIService.analyzeBusiness()  (Phase 2 / production)
 */
export function buildCardConfig(data: AIOnboardingData, analysis: AIAnalysis): CardConfig {
  return {
    version: 1,
    business: buildBusiness(data, analysis),
    branding: buildBranding(data),
    theme: buildTheme(analysis, data.preferences),
    assets: buildAssets(data),
    sections: buildSections(data, analysis.recommendedSections),
    actions: buildActions(analysis, data.contact),
    features: buildFeatures(data),
    seo: buildSEO(analysis),
    analytics: { enabled: false },
    settings: buildSettings(),
    preferences: buildPreferences(data, analysis),
  };
}
