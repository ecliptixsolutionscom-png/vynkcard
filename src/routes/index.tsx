import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Nav } from "@/components/vynk/Nav";
import { Hero } from "@/components/vynk/Hero";
import { TrustedBy } from "@/components/vynk/TrustedBy";
import { HowToCreateIdentity } from "@/components/vynk/HowToCreateIdentity";
import { ReadyMadeCards } from "@/components/vynk/ReadyMadeCards";
import { WhyChoose } from "@/components/vynk/WhyChoose";
import { CoreFeatures } from "@/components/vynk/CoreFeatures";
import { HowItWorks } from "@/components/vynk/HowItWorks";
import { Showcase } from "@/components/vynk/Showcase";
import { Industries } from "@/components/vynk/Industries";
import { Benefits } from "@/components/vynk/Benefits";
import { InAction } from "@/components/vynk/InAction";
import { Testimonials } from "@/components/vynk/Testimonials";
import { HomepageInsights } from "@/components/vynk/HomepageInsights";
import { Pricing } from "@/components/vynk/Pricing";
import { FAQ } from "@/components/vynk/FAQ";
import { Consultation } from "@/components/vynk/Consultation";
import { FinalCTA } from "@/components/vynk/FinalCTA";
import { Footer } from "@/components/vynk/Footer";
import { CardRenderer } from "@/components/vynkcard/CardRenderer";
import { getHostedCardFn } from "@/lib/card.functions";
import { buildCardHeadMeta } from "@/lib/slug";

export const Route = createFileRoute("/")({
  loader: () => getHostedCardFn(),
  component: Index,
  head: ({ loaderData: card }) => {
    // ── Subdomain card: use card-specific SEO ──────────────────
    if (card) {
      return buildCardHeadMeta(card);
    }

    // ── Homepage SEO ───────────────────────────────────────────
    return {
      meta: [
        { title: "VYNKCARD - Digital Identity, Reimagined" },
        {
          name: "description",
          content:
            "Transform your professional identity into one intelligent card with QR sharing, mini website sections, lead tools, analytics and AI-assisted setup.",
        },
        { property: "og:title", content: "VYNKCARD - Digital Identity, Reimagined" },
        {
          property: "og:description",
          content:
            "Your business identity, services, portfolio, products, social links and lead tools in one intelligent digital card.",
        },
        { property: "og:type", content: "website" },
        { property: "og:url", content: "/" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: "/" }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Service",
            name: "VYNKCARD",
            provider: { "@type": "Organization", name: "Ecliptix Solutions" },
            serviceType: "Digital identity platform and smart business card design",
            areaServed: "Worldwide",
          }),
        },
      ],
    };
  },
});

function Index() {
  const card = Route.useLoaderData();
  if (card) {
    return (
      <div>
        <a
          href="https://vynkcard.com"
          className="fixed left-4 top-20 z-[60] inline-flex items-center gap-2 rounded-full border border-border bg-white/95 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur transition-colors hover:bg-white"
        >
          <ArrowLeft className="size-4" />
          VynkCard
        </a>
        <CardRenderer config={card.config} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main>
        <Hero />
        <TrustedBy />
        <HowToCreateIdentity />
        <FinalCTA />
        <ReadyMadeCards />
        <WhyChoose />
        <CoreFeatures />
        <HowItWorks />
        <Showcase />
        <Industries />
        <Benefits />
        <InAction />
        <Testimonials />
        <HomepageInsights />
        <Pricing />
        <FAQ />
        <Consultation />
      </main>
      <Footer />
    </div>
  );
}
