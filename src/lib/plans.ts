export type Plan = {
  id: string;
  name: string;
  price: string;
  period: string;
  tagline: string;
  features: string[];
  highlight?: boolean;
};

export const plans: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    price: "₹2,999",
    period: "one-time setup",
    tagline: "For solo professionals launching their first smart identity.",
    features: [
      "Done-for-you card design",
      "1 theme • 5 services",
      "QR code + short link",
      "WhatsApp & call actions",
      "48-hour delivery",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    price: "₹5,999",
    period: "one-time setup",
    tagline: "Our most chosen plan for growing businesses.",
    highlight: true,
    features: [
      "Everything in Starter",
      "Mini website + portfolio",
      "Lead capture form + CRM inbox",
      "Product catalogue (20 items)",
      "Google Reviews & Maps",
      "2 revision rounds",
    ],
  },
  {
    id: "business",
    name: "Business",
    price: "₹11,999",
    period: "one-time setup",
    tagline: "For teams that need bookings, payments and downloads.",
    features: [
      "Everything in Professional",
      "Appointment booking engine",
      "Payments & invoices",
      "Downloads centre (brochures, menus)",
      "5 team member cards",
      "Priority designer",
    ],
  },
  {
    id: "agency",
    name: "Agency",
    price: "₹24,999",
    period: "one-time setup",
    tagline: "Multi-brand rollouts with white-label control.",
    features: [
      "Everything in Business",
      "25 team member cards",
      "White-label branding",
      "Custom domain + SSL",
      "Analytics dashboard",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    period: "annual contract",
    tagline: "Corporate identity systems at scale.",
    features: [
      "Unlimited team cards",
      "SSO & role permissions",
      "API + CRM integrations",
      "Dedicated account team",
      "SLA-backed support",
    ],
  },
];
