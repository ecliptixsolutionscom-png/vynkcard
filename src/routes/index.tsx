import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/vynk/Nav";
import { Hero } from "@/components/vynk/Hero";
import { TrustedBy } from "@/components/vynk/TrustedBy";
import { WhyChoose } from "@/components/vynk/WhyChoose";
import { CoreFeatures } from "@/components/vynk/CoreFeatures";
import { HowItWorks } from "@/components/vynk/HowItWorks";
import { Showcase } from "@/components/vynk/Showcase";
import { Industries } from "@/components/vynk/Industries";
import { Benefits } from "@/components/vynk/Benefits";
import { InAction } from "@/components/vynk/InAction";
import { Testimonials } from "@/components/vynk/Testimonials";
import { Pricing } from "@/components/vynk/Pricing";
import { FAQ } from "@/components/vynk/FAQ";
import { Consultation } from "@/components/vynk/Consultation";
import { FinalCTA } from "@/components/vynk/FinalCTA";
import { Footer } from "@/components/vynk/Footer";


export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Vynk Card — Done-For-You Smart Digital Business Cards" },
      {
        name: "description",
        content:
          "One QR. One smart business identity. Our studio designs and publishes your premium digital card, mini website and lead tools — delivered in 48 hours.",
      },
      { property: "og:title", content: "Vynk Card — Done-For-You Smart Digital Business Cards" },
      {
        property: "og:description",
        content:
          "One QR. One smart business identity. Our studio designs and publishes your premium digital card, mini website and lead tools — delivered in 48 hours.",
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
          name: "Vynk Card",
          provider: { "@type": "Organization", name: "Ecliptix Solutions" },
          serviceType: "Done-for-you smart digital business card design",
          areaServed: "Worldwide",
        }),
      },
    ],
  }),
});

function Index() {
  return (
    <div className="min-h-screen bg-background">
      <Nav />
      <main>
        <Hero />
        <TrustedBy />
        <WhyChoose />

        <CoreFeatures />
        <HowItWorks />
        <Showcase />
        <Industries />
        <Benefits />
        <InAction />
        <Testimonials />

        <Pricing />
        <FAQ />
        <Consultation />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
