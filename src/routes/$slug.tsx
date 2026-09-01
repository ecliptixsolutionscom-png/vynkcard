import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Footer } from "@/components/vynk/Footer";
import { Logo } from "@/components/vynk/Logo";
import { AboutEcliptixPage } from "@/components/vynk/AboutEcliptix";

type PolicySection = {
  heading: string;
  intro?: string;
  paragraphs?: string[];
  bullets?: string[];
};

type PageData = {
  title: string;
  body: string;
  sections?: PolicySection[];
};

const pages: Record<string, PageData> = {
  "about-ecliptix": {
    title: "About Ecliptix",
    body: "Ecliptix Solutions is the studio behind Vynk Card, designing managed smart business identities for modern teams.",
  },
  careers: {
    title: "Careers",
    body: "Career opportunities at Ecliptix will be shared here as new roles open.",
  },
  press: {
    title: "Press",
    body: "Press notes, brand resources and company updates for Vynk Card and Ecliptix Solutions.",
  },
  partners: {
    title: "Partners",
    body: "Partnership information for agencies, consultants and business service providers.",
  },
  blog: {
    title: "Blog",
    body: "Articles on digital business cards, QR-led marketing and better lead capture.",
  },
  "case-studies": {
    title: "Case studies",
    body: "Customer stories and implementation examples from Vynk Card projects.",
  },
  templates: {
    title: "Templates",
    body: "Reusable card structure ideas for different industries and business types.",
  },
  guides: {
    title: "Guides",
    body: "Practical guides for launching, sharing and improving your smart business identity.",
  },
  "help-centre": {
    title: "Help centre",
    body: "Support articles and answers for setup, revisions, QR files and publishing.",
  },
  "track-application": {
    title: "Track application",
    body: "Application tracking for submitted Vynk Card projects.",
  },
  status: {
    title: "Status",
    body: "Service availability and operational updates for Vynk Card.",
  },
  "privacy-policy": {
    title: "Privacy Policy",
    body: "VYNKCard respects your privacy and is committed to protecting your personal information.",
    sections: [
      {
        heading: "1. Information We Collect",
        bullets: [
          "Name, email, phone number, business details, and other information you provide.",
          "Account, profile, and VYNKCard information.",
          "Device, browser, IP address, usage, and technical information.",
          "Information required to provide, secure, and improve our services.",
        ],
      },
      {
        heading: "2. How We Use Your Information",
        bullets: [
          "To create and manage your VYNKCard account.",
          "To provide and personalize our services.",
          "To process requests and communicate with you.",
          "To improve website performance and user experience.",
          "To prevent fraud, abuse, and security threats.",
          "To comply with legal and regulatory requirements.",
        ],
      },
      {
        heading: "3. Information Sharing",
        bullets: [
          "We do not sell your personal information.",
          "Information may be shared with trusted service providers who help operate VYNKCard.",
          "Information may be disclosed when required by law, legal process, or to protect rights and security.",
        ],
      },
      {
        heading: "4. Data Security",
        paragraphs: [
          "We use reasonable technical and organizational safeguards to protect your information. However, no online system can guarantee complete security.",
        ],
      },
      {
        heading: "5. Cookies",
        paragraphs: [
          "We may use cookies and similar technologies to maintain functionality, understand usage, improve performance, and remember preferences.",
        ],
      },
      {
        heading: "6. Your Rights",
        paragraphs: [
          "Depending on applicable law, you may have rights to access, correct, delete, restrict, or object to certain uses of your personal information.",
        ],
      },
      {
        heading: "7. Data Retention",
        paragraphs: [
          "We retain information only for as long as reasonably necessary for service delivery, legitimate business purposes, and legal obligations.",
        ],
      },
      {
        heading: "8. Contact",
        paragraphs: [
          "For privacy-related questions or requests, contact VYNKCard through the official contact details provided on our website.",
        ],
      },
    ],
  },
  "terms-of-service": {
    title: "Terms of Service",
    body: "By accessing or using VYNKCard, you agree to these Terms of Service.",
    sections: [
      {
        heading: "1. Use of VYNKCard",
        bullets: [
          "You must provide accurate and current information.",
          "You are responsible for maintaining the security of your account.",
          "You must use VYNKCard only for lawful purposes.",
        ],
      },
      {
        heading: "2. Prohibited Activities",
        intro: "You must not:",
        bullets: [
          "Use VYNKCard for illegal, fraudulent, or deceptive activities.",
          "Impersonate another person or organization.",
          "Upload harmful, malicious, or unauthorized content.",
          "Attempt to access or disrupt systems without authorization.",
          "Violate another person's intellectual property or privacy rights.",
        ],
      },
      {
        heading: "3. Your Content",
        paragraphs: [
          "You retain ownership of content you submit to VYNKCard. You grant VYNKCard the necessary permission to host, display, and process that content to provide the service.",
        ],
      },
      {
        heading: "4. Payments",
        intro: "Where paid services apply:",
        bullets: [
          "Prices and applicable taxes will be shown before purchase.",
          "Payments must be made using accepted payment methods.",
          "Additional subscription or billing terms may apply.",
        ],
      },
      {
        heading: "5. Suspension or Termination",
        paragraphs: [
          "VYNKCard may suspend or terminate accounts that violate these Terms, create security risks, or are involved in unlawful activity.",
        ],
      },
      {
        heading: "6. Intellectual Property",
        paragraphs: [
          "VYNKCard's branding, software, designs, content, and other materials remain the property of VYNKCard or its licensors unless otherwise stated.",
        ],
      },
      {
        heading: "7. Availability",
        paragraphs: [
          "We aim to provide reliable service but do not guarantee uninterrupted, error-free, or permanently available access.",
        ],
      },
      {
        heading: "8. Limitation of Liability",
        paragraphs: [
          "To the maximum extent permitted by applicable law, VYNKCard will not be responsible for indirect, incidental, or consequential losses arising from use of the service.",
        ],
      },
      {
        heading: "9. Changes",
        paragraphs: [
          "We may update these Terms from time to time. Continued use of VYNKCard after changes means you accept the updated Terms.",
        ],
      },
    ],
  },
  "refund-policy": {
    title: "Refund Policy",
    body: "We aim to provide a clear and fair purchasing experience.",
    sections: [
      {
        heading: "1. Eligibility",
        bullets: [
          "Refund eligibility depends on the product or service purchased and the applicable terms shown at checkout.",
          "Requests must be submitted through the official VYNKCard support/contact channel.",
          "Proof of purchase may be required.",
        ],
      },
      {
        heading: "2. Digital Services",
        paragraphs: [
          "For digital products or services that have already been activated, delivered, or substantially used, refunds may be limited or unavailable except where required by applicable law.",
        ],
      },
      {
        heading: "3. Duplicate or Incorrect Charges",
        paragraphs: [
          "If you believe you were charged twice or incorrectly, contact us promptly so we can investigate and, where appropriate, correct the charge.",
        ],
      },
      {
        heading: "4. Failed Transactions",
        paragraphs: [
          "If payment is deducted but the service is not successfully activated, contact support with the transaction details for verification and resolution.",
        ],
      },
      {
        heading: "5. Approved Refunds",
        bullets: [
          "Approved refunds will generally be processed back to the original payment method.",
          "Processing times may depend on the payment provider or financial institution.",
        ],
      },
      {
        heading: "6. Non-Refundable Items",
        paragraphs: [
          "Certain services, fees, customized products, or completed services may be non-refundable where permitted by law.",
        ],
      },
      {
        heading: "7. Cancellation",
        paragraphs: [
          "Where subscriptions or recurring services are offered, cancellation will apply according to the applicable subscription terms. Cancellation does not automatically guarantee a refund for amounts already charged.",
        ],
      },
      {
        heading: "8. Contact",
        paragraphs: [
          "For refund requests, contact VYNKCard support with your registered email and transaction/order details.",
        ],
      },
    ],
  },
  gdpr: {
    title: "GDPR & Data Protection Policy",
    body: "VYNKCard is committed to handling personal data responsibly and respecting applicable data-protection requirements, including the GDPR where it applies.",
    sections: [
      {
        heading: "1. Personal Data We Process",
        bullets: [
          "Identity and contact information.",
          "Account and profile information.",
          "Transaction and service information.",
          "Technical, device, and usage information.",
          "Communications and support information.",
        ],
      },
      {
        heading: "2. Why We Process Data",
        intro: "We may process personal data to:",
        bullets: [
          "Provide and manage VYNKCard services.",
          "Fulfil contractual obligations.",
          "Meet legal and regulatory requirements.",
          "Maintain security and prevent fraud.",
          "Improve services and user experience.",
          "Send communications where legally permitted and, where required, with consent.",
        ],
      },
      {
        heading: "3. Legal Bases",
        intro: "Where GDPR applies, processing may rely on:",
        bullets: [
          "Contractual necessity.",
          "Legal obligations.",
          "Legitimate interests.",
          "Consent, where applicable.",
        ],
      },
      {
        heading: "4. Your GDPR Rights",
        intro: "Subject to applicable law, you may have the right to:",
        bullets: [
          "Access your personal data.",
          "Correct inaccurate information.",
          "Request deletion.",
          "Restrict processing.",
          "Object to certain processing.",
          "Request data portability.",
          "Withdraw consent where processing is based on consent.",
          "Lodge a complaint with a relevant data-protection authority.",
        ],
      },
      {
        heading: "5. Data Transfers",
        paragraphs: [
          "Personal data may be processed or stored in countries outside your country of residence. Where required, appropriate legal safeguards will be used for international transfers.",
        ],
      },
      {
        heading: "6. Data Security",
        paragraphs: [
          "We implement reasonable technical and organizational measures to protect personal data against unauthorized access, loss, misuse, or disclosure.",
        ],
      },
      {
        heading: "7. Data Retention",
        paragraphs: [
          "Personal data is retained only for as long as necessary for the purposes for which it was collected, including legal, accounting, security, and regulatory requirements.",
        ],
      },
      {
        heading: "8. Children's Data",
        paragraphs: [
          "VYNKCard services are not intended for individuals who are not legally permitted to use the service. We do not knowingly collect children's personal data in violation of applicable law.",
        ],
      },
      {
        heading: "9. Privacy Requests",
        paragraphs: [
          "For GDPR or data-protection requests, contact VYNKCard through the official contact information on our website.",
        ],
      },
    ],
  },
};

export const Route = createFileRoute("/$slug")({
  loader: ({ params }) => {
    const page = pages[params.slug as keyof typeof pages];
    if (!page) throw notFound();
    return { ...page, slug: params.slug };
  },
  component: ContentPage,
  head: ({ loaderData }) => {
    if (loaderData?.slug === "about-ecliptix") {
      const seoTitle = "About Ecliptix Solutions | Digital Growth & Technology Partner";
      const seoDescription =
        "Ecliptix Solutions helps businesses build, automate, market and scale with custom software, websites, eCommerce, CRM, AI automation, digital marketing, branding and technology solutions.";
      return {
        meta: [
          { title: seoTitle },
          { name: "description", content: seoDescription },
          { property: "og:title", content: seoTitle },
          { property: "og:description", content: seoDescription },
          { property: "og:type", content: "website" },
          { property: "og:url", content: "/about-ecliptix" },
          { property: "og:image", content: "/vynk-logo-transparent.png" },
          { name: "twitter:card", content: "summary_large_image" },
          { name: "twitter:title", content: seoTitle },
          { name: "twitter:description", content: seoDescription },
          { name: "twitter:image", content: "/vynk-logo-transparent.png" },
        ],
        links: [{ rel: "canonical", href: "/about-ecliptix" }],
      };
    }
    return {
      meta: [
        { title: `${loaderData?.title ? `${loaderData.title} - Vynk Card` : "Vynk Card"}` },
        { name: "description", content: loaderData?.body ?? "" },
      ],
    };
  },
});

function ContentPage() {
  const page = Route.useLoaderData();

  if (page.slug === "about-ecliptix") {
    return (
      <div className="min-h-screen bg-background">
        <AboutEcliptixPage />
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="px-4 pt-8 pb-16">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" /> Back to site
            </Link>
            <Logo compact />
          </div>

          <section className="py-24">
            <p className="text-[11px] font-semibold tracking-[0.2em] text-primary uppercase">
              Vynk Card
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              {page.title}
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground">{page.body}</p>

            {page.sections?.length ? (
              <div className="mt-10 space-y-10">
                {page.sections.map((section, i) => (
                  <div key={i}>
                    <h2 className="font-display text-xl font-semibold tracking-tight">
                      {section.heading}
                    </h2>
                    {section.intro ? (
                      <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                        {section.intro}
                      </p>
                    ) : null}
                    {section.paragraphs?.map((paragraph, j) => (
                      <p key={j} className="mt-3 text-base leading-relaxed text-muted-foreground">
                        {paragraph}
                      </p>
                    ))}
                    {section.bullets?.length ? (
                      <ul className="mt-4 space-y-2.5">
                        {section.bullets.map((bullet, k) => (
                          <li
                            key={k}
                            className="flex gap-2.5 text-base leading-relaxed text-muted-foreground"
                          >
                            <span className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-primary" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
