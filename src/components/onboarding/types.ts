export type Repeatable = Record<string, string>;

export type FormData = {
  fields: Record<string, string>;
  services: Repeatable[];
  products: Repeatable[];
  projects: Repeatable[];
  gallery: string[];
  downloads: string[];
  theme: string;
  features: string[];
  plan: string;
};

export const emptyForm: FormData = {
  fields: {},
  services: [{ title: "", description: "", icon: "" }],
  products: [{ name: "", price: "", description: "", buyLink: "" }],
  projects: [{ name: "", description: "", link: "" }],
  gallery: [],
  downloads: [],
  theme: "corporate",
  features: ["WhatsApp Chat", "Contact Form"],
  plan: "customized",
};

export const STORAGE_KEY = "vynk-onboarding-v1";