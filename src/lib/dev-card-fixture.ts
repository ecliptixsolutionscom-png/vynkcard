// ============================================================
// VynkCard — Development-only CardConfig Fixture
// FICTIONAL data only. No real business information.
// Used for visual testing of the canonical CardRenderer.
// DO NOT ship real credentials or personal data here.
// ============================================================

import type { CardConfig } from "@/components/vynkcard/types/card-config";

export const DEV_CARD_FIXTURE: CardConfig = {
  version: 1,
  business: {
    name: "Meridian Digital Studio",
    businessType: "Agency / Studio",
    owner: "Arjun Mehta",
    designation: "Founder & Creative Director",
    industry: "Technology & Design",
    description:
      "We are a full-service digital studio helping ambitious businesses craft standout online experiences. From strategy and design to development, automation, and growth marketing — we deliver end-to-end solutions that perform.",
    summary:
      "Full-service digital studio delivering strategy, design, engineering and growth for ambitious brands.",
    yearsInBusiness: "7",
    targetAudience: "SMEs, startups, and growing brands across India and Southeast Asia",
    mission: "Make exceptional digital work accessible to every ambitious business.",
    vision: "Become the most trusted full-stack digital partner in the region.",
    phone: "+91 98000 12345",
    whatsapp: "+919800012345",
    email: "hello@meridianstudio.example",
    website: "https://meridianstudio.example",
    location: {
      address: "Level 4, Skyline Tower, Sindhi Society, Chembur",
      city: "Mumbai",
      state: "Maharashtra",
      country: "India",
      postalCode: "400071",
      mapsUrl: "https://maps.google.com/?q=Chembur,Mumbai,Maharashtra,India",
      workingHours: {
        monday: { closed: false, open: "09:30", close: "19:00" },
        tuesday: { closed: false, open: "09:30", close: "19:00" },
        wednesday: { closed: false, open: "09:30", close: "19:00" },
        thursday: { closed: false, open: "09:30", close: "19:00" },
        friday: { closed: false, open: "09:30", close: "19:00" },
        saturday: { closed: false, open: "10:00", close: "15:00" },
        sunday: { closed: true },
        note: "Remote consultations available globally by appointment.",
      },
    },
    social: {
      instagram: "https://instagram.com/meridianstudio",
      linkedin: "https://linkedin.com/company/meridianstudio",
      youtube: "https://youtube.com/@meridianstudio",
      x: "https://x.com/meridianstudio",
    },
  },

  branding: {
    brandName: "Meridian Digital Studio",
    primaryColor: "#0c4a92",
    secondaryColor: "#0e2040",
    accentColor: "#38bdf8",
  },

  theme: {
    style: "premium",
    tone: "professional",
    colorScheme: "deep-ocean",
    darkMode: false,
  },

  assets: {
    gallery: [
      {
        id: "g1",
        type: "gallery",
        alt: "E-commerce platform project",
        caption: "E-commerce Platform",
        order: 0,
      },
      {
        id: "g2",
        type: "gallery",
        alt: "CRM dashboard project",
        caption: "CRM Dashboard",
        order: 1,
      },
      {
        id: "g3",
        type: "gallery",
        alt: "Mobile app UI project",
        caption: "Mobile App UI",
        order: 2,
      },
      {
        id: "g4",
        type: "gallery",
        alt: "Brand identity project",
        caption: "Brand Identity",
        order: 3,
      },
    ],

    services: [
      {
        id: "s1",
        type: "service",
        title: "Website Development",
        description: "Custom, performance-first websites built for conversion and Google ranking.",
        price: "From ₹35,000",
        order: 0,
      },
      {
        id: "s2",
        type: "service",
        title: "Mobile App Development",
        description: "Native and cross-platform apps for iOS and Android built to scale.",
        price: "From ₹80,000",
        order: 1,
      },
      {
        id: "s3",
        type: "service",
        title: "AI & Automation",
        description: "Agentic workflows and AI integrations that remove repetitive manual work.",
        price: "Custom",
        order: 2,
      },
      {
        id: "s4",
        type: "service",
        title: "Digital Marketing",
        description: "SEO, paid ads, and social campaigns tuned to pipeline and revenue outcomes.",
        price: "From ₹20,000/mo",
        order: 3,
      },
      {
        id: "s5",
        type: "service",
        title: "UI / UX Design",
        description: "Research-led design systems and interfaces that users actually enjoy.",
        price: "From ₹25,000",
        order: 4,
      },
      {
        id: "s6",
        type: "service",
        title: "CRM & ERP Solutions",
        description: "Custom CRM and ERP systems integrated with your existing workflow.",
        price: "From ₹60,000",
        order: 5,
      },
    ],

    products: [],

    portfolio: [
      {
        id: "p1",
        type: "portfolio",
        title: "NovaBazaar — E-commerce Platform",
        description:
          "Multi-vendor marketplace with integrated payments, inventory, and seller dashboards.",
        order: 0,
      },
      {
        id: "p2",
        type: "portfolio",
        title: "LeadFlow CRM",
        description: "Custom CRM with pipeline automation, email sequences, and deal tracking.",
        order: 1,
      },
      {
        id: "p3",
        type: "portfolio",
        title: "GreenPath — Sustainability Brand",
        description: "Complete brand identity, website, and growth marketing for a D2C brand.",
        order: 2,
      },
    ],

    team: [],

    documents: [
      {
        id: "d1",
        type: "document",
        title: "Company Brochure 2024",
        alt: "Meridian Digital Studio Brochure PDF",
        order: 0,
      },
      {
        id: "d2",
        type: "document",
        title: "Service Pricing Guide",
        alt: "Pricing guide PDF",
        order: 1,
      },
    ],

    testimonials: [
      {
        id: "t1",
        customerName: "Priya Nair",
        testimonial:
          "The team delivered our e-commerce platform two weeks ahead of schedule. Sales are up 40% in the first quarter.",
        designation: "Founder, NovaBazaar",
        rating: 5,
        order: 0,
      },
      {
        id: "t2",
        customerName: "Rohan Desai",
        testimonial:
          "Meridian rebuilt our entire CRM workflow. What used to take our team 6 hours a day now runs automatically overnight.",
        designation: "Operations Head, LeadFlow",
        rating: 5,
        order: 1,
      },
      {
        id: "t3",
        customerName: "Anika Sharma",
        testimonial:
          "Professional, fast, and genuinely invested in our outcomes. Not just a vendor — a real partner.",
        designation: "CEO, GreenPath",
        rating: 5,
        order: 2,
      },
    ],
  },

  sections: [
    { id: "hero", enabled: true, order: 0 },
    {
      id: "stats",
      enabled: true,
      order: 1,
      // Reflects the output of buildStatsItems when content.stats is populated.
      // These are FICTIONAL test values — development fixture only.
      data: {
        items: [
          { value: "15+", label: "Years of Experience" },
          { value: "500+", label: "Clients Served" },
          { value: "98%", label: "Client Satisfaction" },
          { value: "12", label: "Countries Served" },
        ],
      },
    },
    { id: "about", enabled: true, order: 2 },
    { id: "services", enabled: true, order: 3 },
    { id: "portfolio", enabled: true, order: 4 },
    { id: "gallery", enabled: true, order: 5 },
    {
      id: "why-choose-us",
      enabled: true,
      order: 6,
      // Reflects buildWhyChooseItems output: feature-derived items first,
      // then user-provided key strengths appended.
      // FICTIONAL test data — development fixture only.
      data: {
        items: [
          // Feature-derived (simulating whatsapp + contactForm + googleMaps enabled):
          {
            title: "WhatsApp for Instant Queries",
            body: "Reach us on WhatsApp for quick questions and real-time responses.",
          },
          {
            title: "Simple Enquiry Form",
            body: "Send your requirements in seconds and we'll get back to you promptly.",
          },
          {
            title: "Easy to Find",
            body: "Locate us on Google Maps with a single tap — directions ready when you are.",
          },
          // User-provided key strengths:
          {
            title: "Fast Response",
            body: "We respond to all enquiries within one business day.",
          },
          {
            title: "Transparent Pricing",
            body: "No hidden fees — clear scope and timelines from day one.",
          },
          {
            title: "Experienced Team",
            body: "Senior practitioners on every project with proven delivery track records.",
          },
        ],
      },
    },
    {
      id: "credentials",
      enabled: true,
      order: 7,
      // Reflects the {title, subtitle} output of buildCredentialsItems.
      // subtitle is assembled as "type · issuer" by the builder.
      // FICTIONAL test data — development fixture only.
      data: {
        items: [
          { title: "ISO 9001:2015", subtitle: "Certification · Example Organization" },
          { title: "Google Partner", subtitle: "Award · Google" },
          { title: "NASSCOM Member", subtitle: "Membership · NASSCOM" },
          {
            title: "AWS Certified Solutions Architect",
            subtitle: "Certification · Amazon Web Services",
          },
        ],
      },
    },
    {
      id: "industries",
      enabled: true,
      order: 8,
      // Reflects industriesServed[] from business — multiple values now supported.
      // FICTIONAL test data — development fixture only.
      data: {
        items: [
          "E-commerce",
          "Healthcare",
          "Real Estate",
          "Education",
          "Manufacturing",
          "Restaurants",
          "Retail",
          "Finance",
          "Fitness",
          "Travel",
          "Corporate",
          "Construction",
        ],
      },
    },
    { id: "testimonials", enabled: true, order: 9 },
    { id: "location", enabled: true, order: 10 },
    { id: "enquiry-form", enabled: true, order: 11 },
    { id: "downloads", enabled: true, order: 12 },
    { id: "qr-share", enabled: true, order: 13 },
    { id: "footer", enabled: true, order: 14 },
  ],

  actions: {
    primaryCTA: { label: "Book a Free Call", type: "call", value: "+919800012345" },
    secondaryCTAs: [
      { label: "WhatsApp Us", type: "whatsapp", value: "+919800012345" },
      { label: "View Website", type: "website", value: "https://meridianstudio.example" },
    ],
    call: { enabled: true, label: "Call Now", value: "+91 98000 12345" },
    whatsapp: { enabled: true, label: "WhatsApp", value: "+919800012345" },
    email: { enabled: true, label: "Email", value: "hello@meridianstudio.example" },
    website: { enabled: true, label: "Website", value: "https://meridianstudio.example" },
    maps: {
      enabled: true,
      label: "Get Directions",
      value: "https://maps.google.com/?q=Chembur,Mumbai,Maharashtra,India",
    },
    saveContact: { enabled: true, label: "Save Contact" },
    share: { enabled: true, label: "Share Card" },
    download: { enabled: false },
    booking: { enabled: false },
    enquiry: { enabled: true, label: "Enquire" },
  },

  features: {
    appointmentBooking: false,
    contactForm: true,
    whatsapp: true,
    googleReviews: false,
    googleMaps: true,
    payments: false,
    leadForm: true,
    booking: false,
  },

  seo: {
    title: "Meridian Digital Studio — Full-Service Digital Agency",
    description:
      "Strategy, design, engineering, automation and growth marketing for ambitious businesses.",
    keywords: ["digital agency", "website development", "CRM", "AI automation", "Mumbai"],
  },

  analytics: { enabled: true },

  settings: {
    slug: "meridian-digital-studio",
    status: "published",
    visibility: "public",
  },
};

// ─── Note ────────────────────────────────────────────────────
// Section data (stats, why-choose-us, credentials, industries) is now
// stored inline in DEV_CARD_FIXTURE.sections[].data.items above.
// This matches the exact contract expected by CardRenderer and produced
// by CardConfigBuilder in production.
