import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { getLatestPosts } from "@/lib/blog";
import { ArticleCard } from "./blog";
import { Container, Reveal, Section, SectionHeading } from "./primitives";

const latestPosts = getLatestPosts();

export function HomepageInsights() {
  return (
    <Section id="insights">
      <Container>
        <SectionHeading
          eyebrow="VynkCard Insights"
          title={<>Ideas for Smarter Networking & Digital Business Identity</>}
          subtitle="Practical insights on digital business cards, networking, personal branding, QR technology, business growth and building a stronger digital identity."
        />

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latestPosts.map((article, index) => (
            <Reveal key={article.slug} delay={(index % 3) * 0.06} y={16}>
              <ArticleCard article={article} eager={index === 0} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-10 text-center" y={16}>
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-foreground"
          >
            View All Insights <ArrowRight className="size-4" />
          </Link>
        </Reveal>
      </Container>
    </Section>
  );
}
