import { createFileRoute } from "@tanstack/react-router";
import { Footer } from "@/components/vynk/Footer";
import { BlogPage } from "@/components/vynk/blog";

export const Route = createFileRoute("/blog/")({
  component: BlogIndex,
  head: () => ({
    meta: [
      {
        title: "Insights — Smarter Networking & Digital Business Identity | VynkCard",
      },
      {
        name: "description",
        content:
          "Practical insights on digital business cards, networking, personal branding, QR technology, business growth and building a stronger digital identity.",
      },
      { property: "og:title", content: "VynkCard Insights — Networking & Digital Identity" },
      {
        property: "og:description",
        content:
          "Practical insights on digital business cards, networking, personal branding, QR technology, business growth and building a stronger digital identity.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/blog" },
      { property: "og:image", content: "/vynk-logo-transparent.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "VynkCard Insights — Smarter Networking" },
      {
        name: "twitter:description",
        content:
          "Practical insights on digital business cards, networking, personal branding, QR technology, business growth and building a stronger digital identity.",
      },
      { name: "twitter:image", content: "/vynk-logo-transparent.png" },
    ],
    links: [{ rel: "canonical", href: "/blog" }],
  }),
});

function BlogIndex() {
  return (
    <>
      <BlogPage />
      <Footer />
    </>
  );
}
