import type { CardConfig } from "@/components/vynkcard/types/card-config";

type SampleCardInput = {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  primaryColor: string;
  thumbnail: string;
};

export type SampleCard = SampleCardInput & { config: CardConfig };

function createSampleCard(input: SampleCardInput): SampleCard {
  const config: CardConfig = {
    version: 1,
    business: {
      name: input.name,
      businessType: input.category,
      summary: input.summary,
      description: input.description,
    },
    branding: {
      brandName: input.name,
      primaryColor: input.primaryColor,
      secondaryColor: "#1f2937",
      accentColor: "#d9ecf4",
    },
    theme: { style: "premium", tone: "professional", darkMode: false },
    assets: { gallery: [], services: [], products: [], portfolio: [], team: [], documents: [] },
    sections: [
      { id: "hero", enabled: true, order: 0 },
      { id: "about", enabled: true, order: 1 },
      { id: "contact", enabled: true, order: 2 },
      { id: "footer", enabled: true, order: 3 },
    ],
    actions: {
      primaryCTA: { label: "Enquire now", type: "enquiry" },
      secondaryCTAs: [],
      call: { enabled: false },
      whatsapp: { enabled: false },
      email: { enabled: false },
      website: { enabled: false },
      maps: { enabled: false },
      saveContact: { enabled: true, label: "Save Contact" },
      share: { enabled: true, label: "Share Card" },
      download: { enabled: false },
      booking: { enabled: false },
      enquiry: { enabled: true, label: "Enquire now" },
    },
    features: { contactForm: true, leadForm: true },
    seo: { title: input.name, description: input.summary },
    analytics: { enabled: true },
    settings: { slug: input.slug, status: "published", visibility: "public" },
  };

  return { ...input, config };
}

export const DEFAULT_PREVIEW_CARD = createSampleCard({
  slug: "your-business-name",
  name: "Your Business Name",
  category: "Professional Digital Identity",
  summary: "A polished, shareable introduction for the way you do business today.",
  description:
    "Bring your business, services, and contact details together in one clear digital card.",
  primaryColor: "#ef5a4f",
  thumbnail: "/projects/ecliptix-solutions.png",
});

export const SAMPLE_CARDS = [
  createSampleCard({
    slug: "ecliptix-solutions",
    name: "Ecliptix Solutions",
    category: "Technology services",
    summary: "Technology and digital services for businesses ready to grow.",
    description: "A connected digital identity for technology, design, and growth services.",
    primaryColor: "#0c83ac",
    thumbnail: "/projects/ecliptix-solutions.png",
  }),
  createSampleCard({
    slug: "lifeline-engisurg",
    name: "Lifeline Engisurg Pvt. Ltd.",
    category: "Healthcare equipment",
    summary: "Reliable healthcare equipment and solutions for modern care teams.",
    description:
      "A focused digital card for healthcare products, enquiries, and professional contact.",
    primaryColor: "#08795a",
    thumbnail: "/projects/lifeline-engisurg.png",
  }),
  createSampleCard({
    slug: "dr-alpesh-kavad",
    name: "Dr. Alpesh Kavad",
    category: "Medical professional",
    summary: "Professional medical care with quick access to essential contact details.",
    description:
      "A simple digital identity for medical practice information and patient enquiries.",
    primaryColor: "#007ca7",
    thumbnail: "/projects/dr-alpesh-kavad.png",
  }),
] as const;

export const ROUTE_SEED_CARDS = [
  ...SAMPLE_CARDS,
  createSampleCard({
    slug: "vedant-villas-2",
    name: "Vedant Villas",
    category: "Real Estate",
    summary: "Thoughtfully designed villas and residences for modern living.",
    description:
      "A considered collection of homes created for comfort, connection, and everyday ease.",
    primaryColor: "#ef5a4f",
    thumbnail: "/projects/ecliptix-solutions.png",
  }),
] as const;
