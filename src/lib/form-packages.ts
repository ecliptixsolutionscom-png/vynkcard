// Package selection data for the onboarding wizard only.
// Kept separate from src/lib/plans.ts (landing page) so the public
// pricing section is unaffected by form package changes.

export type FormPackage = {
  id: string;
  name: string;
  price: string;
  amountPaise: number;
  period: string;
  description: string;
  features: string[];
  note?: string;
  highlight?: boolean;
};

export const formPackages: FormPackage[] = [
  {
    id: "standard",
    name: "Standard Theme",
    price: "₹699",
    amountPaise: 69900,
    period: "one-time",
    description:
      "A ready-to-use professional theme selected according to your business profession.",
    features: [
      "Profession-Based Standard Theme",
      "Mobile-Friendly Digital Business E-Card",
      "Contact Information",
      "Business Information",
      "Website Link (if available)",
      "Google Maps Integration",
      "Photo Gallery",
      "WhatsApp Click-to-Chat",
      "Call Button",
      "Social Media Links",
      "Professional Ready-Made Design",
      "1 Revision Included (One-Time Change Only)",
    ],
    note: "Any additional revisions beyond the first revision may be chargeable.",
  },
  {
    id: "customized",
    name: "Fully Customized Theme",
    price: "₹999",
    amountPaise: 99900,
    period: "one-time",
    description: "A fully personalized Digital Business E-Card tailored to your preferences.",
    highlight: true,
    features: [
      "Fully Customized Digital Business E-Card",
      "Your Own Theme",
      "Your Own Colour Choice",
      "Your Own Layout (Applicable only to the Details Section. The logo position and logo area remain fixed.)",
      "Profession-Specific Design",
      "Mobile-Friendly & Responsive",
      "Contact Information",
      "Business Information",
      "Website Link (if available)",
      "Google Maps Integration",
      "Photo Gallery",
      "WhatsApp Click-to-Chat",
      "Call Button",
      "Social Media Links",
      "Premium Design & Styling",
      "Priority Design Support",
    ],
  },
];

export function getFormPackage(planId: string): FormPackage | undefined {
  return formPackages.find((plan) => plan.id === planId);
}
