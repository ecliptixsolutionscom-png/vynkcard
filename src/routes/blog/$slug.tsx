import { createFileRoute, notFound } from "@tanstack/react-router";
import { Footer } from "@/components/vynk/Footer";
import { ArticlePage } from "@/components/vynk/blog";
import { getArticle } from "@/lib/blog";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const article = getArticle(params.slug);
    if (!article) throw notFound();
    return article;
  },
  component: BlogArticle,
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Article — VynkCard" }] };
    }
    const { title, excerpt, slug, date, image } = loaderData;
    const url = `/blog/${slug}`;
    return {
      meta: [
        { title: `${title} | VynkCard Insights` },
        { name: "description", content: excerpt },
        { property: "og:title", content: title },
        { property: "og:description", content: excerpt },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        { property: "og:image", content: image },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: excerpt },
        { name: "twitter:image", content: image },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: title,
            description: excerpt,
            image: [`https://vynkcard.com${image}`],
            datePublished: date,
            dateModified: date,
            author: { "@type": "Organization", name: "VynkCard" },
            publisher: {
              "@type": "Organization",
              name: "VynkCard",
              url: "https://vynkcard.com/",
              logo: {
                "@type": "ImageObject",
                url: "https://vynkcard.com/vynk-logo-transparent.png",
              },
            },
            mainEntityOfPage: `https://vynkcard.com${url}`,
          }),
        },
      ],
    };
  },
});

function BlogArticle() {
  const article = Route.useLoaderData();
  return (
    <>
      <ArticlePage article={article} />
      <Footer />
    </>
  );
}
