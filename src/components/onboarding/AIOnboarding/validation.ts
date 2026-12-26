// ============================================================
// VynkCard AI Onboarding — Validation
// Phase 1 Foundation
// ============================================================

import {
  BUSINESS_DESCRIPTION_MAX_LENGTH,
  type AIOnboardingData,
  type StepValidationErrors,
} from "./types";

// ─── Step 1 Validation ───────────────────────────────────────

export function validateStep1(business: AIOnboardingData["business"]): StepValidationErrors {
  const errors: StepValidationErrors = {};

  if (!business.name || business.name.trim().length === 0) {
    errors.name = "Please enter your business or brand name.";
  } else if (business.name.trim().length < 2) {
    errors.name = "Business name should be at least 2 characters.";
  }

  if (!business.description || business.description.trim().length === 0) {
    errors.description = "Tell us a little about your business so VynkCard AI can understand it.";
  } else if (business.description.trim().length < 20) {
    errors.description =
      "Please describe your business in a bit more detail (at least 20 characters).";
  } else if (business.description.length > BUSINESS_DESCRIPTION_MAX_LENGTH) {
    errors.description = `Please keep your business description within ${BUSINESS_DESCRIPTION_MAX_LENGTH} characters.`;
  }

  return errors;
}

// ─── Step 2 Validation ───────────────────────────────────────

export function validateStep2(contact: AIOnboardingData["contact"]): StepValidationErrors {
  const errors: StepValidationErrors = {};

  // Email format check — only if entered
  if (contact.email && contact.email.trim().length > 0) {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(contact.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
  }

  // Phone — only basic check if entered
  if (contact.phone && contact.phone.trim().length > 0) {
    const phoneClean = contact.phone.replace(/[\s\-()+]/g, "");
    if (phoneClean.length > 0 && phoneClean.length < 7) {
      errors.phone = "Please enter a valid phone number.";
    }
  }

  return errors;
}

// ─── Step 3 Validation ───────────────────────────────────────

export function validateStep3(content: AIOnboardingData["content"]): StepValidationErrors {
  const errors: StepValidationErrors = {};

  // Valid if AI is recommending sections OR at least one is selected
  if (!content.letAIRecommendSections && content.selectedSections.length === 0) {
    errors.selectedSections =
      "Please select at least one section, or let VynkCard AI recommend sections for you.";
  }

  // Stats: each row must have both value and label (ignore completely empty rows)
  content.stats.forEach((stat, i) => {
    const hasValue = stat.value.trim().length > 0;
    const hasLabel = stat.label.trim().length > 0;
    if (hasValue && !hasLabel) {
      errors[`stat_${i}_label`] = `Stat ${i + 1}: please add a label (e.g. "Years of Experience").`;
    }
    if (!hasValue && hasLabel) {
      errors[`stat_${i}_value`] = `Stat ${i + 1}: please add a value (e.g. "15+").`;
    }
  });

  // Credentials: title is required when any credential field is non-empty
  content.credentials.forEach((cred, i) => {
    const anyField =
      (cred.type ?? "").trim() ||
      (cred.issuer ?? "").trim() ||
      (cred.year ?? "").trim() ||
      (cred.description ?? "").trim();
    if (anyField && !cred.title.trim()) {
      errors[`credential_${i}_title`] =
        `Credential ${i + 1}: please add a title (e.g. "ISO 9001:2015").`;
    }
  });

  // Key strengths: title is required
  content.keyStrengths.forEach((ks, i) => {
    if (!ks.title.trim()) {
      errors[`strength_${i}_title`] = `Strength ${i + 1}: please add a title.`;
    }
  });

  return errors;
}

// ─── Step 4 Validation ───────────────────────────────────────

export function validateStep4(_preferences: AIOnboardingData["preferences"]): StepValidationErrors {
  // No mandatory fields in step 4 — all preferences are optional
  return {};
}

// ─── Run Validation by Step ──────────────────────────────────

export function validateStep(step: 1 | 2 | 3 | 4, data: AIOnboardingData): StepValidationErrors {
  switch (step) {
    case 1:
      return validateStep1(data.business);
    case 2:
      return validateStep2(data.contact);
    case 3:
      return validateStep3(data.content);
    case 4:
      return validateStep4(data.preferences);
  }
}

// ─── Check if step has any errors ───────────────────────────

export function hasErrors(errors: StepValidationErrors): boolean {
  return Object.keys(errors).length > 0;
}
