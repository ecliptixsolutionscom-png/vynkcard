import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Facebook,
  Linkedin,
  MessageCircle,
  Search,
  Send,
  Share2,
  Twitter,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  articleText,
  articles,
  categories,
  formatDate,
  getRelated,
  subscribeToNewsletter,
  type Article,
  type ArticleBlock,
} from "@/lib/blog";
import { Logo } from "./Logo";
import { Container, Eyebrow, Magnetic, Reveal } from "./primitives";

const featuredArticle = articles.find((article) => article.slug === "digital-business-card-guide");
const gridArticles = articles.filter((article) => article.slug !== featuredArticle?.slug);

function ArticleMeta({ article, light = false }: { article: Article; light?: boolean }) {
  return (
    <div
      className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs ${
        light ? "text-primary-foreground/80" : "text-muted-foreground"
      }`}
    >
      <span
        className={`text-[11px] font-semibold tracking-[0.16em] uppercase ${
          light ? "text-primary-foreground" : "text-primary"
        }`}
      >
        {article.category}
      </span>
      <span className="size-1 rounded-full bg-current opacity-60" aria-hidden />
      <span className="inline-flex items-center gap-1">
        <Clock className="size-3.5" /> {article.minutes} min read
      </span>
      <span className="size-1 rounded-full bg-current opacity-60" aria-hidden="true" />
      <span className="inline-flex items-center gap-1">
        <CalendarDays className="size-3.5" /> {formatDate(article.date)}
      </span>
    </div>
  );
}

function ArticleImage({ article, eager = false }: { article: Article; eager?: boolean }) {
  return (
    <div className="aspect-[1200/630] shrink-0 overflow-hidden bg-[#0b1120]">
      <img
        src={article.image}
        alt={article.imageAlt ?? `${article.title} — VynkCard insight`}
        width={1200}
        height={630}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={eager ? "high" : "auto"}
        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
      />
    </div>
  );
}

function ArticleCard({ article, eager = false }: { article: Article; eager?: boolean }) {
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: article.slug }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card/40 shadow-[var(--shadow-soft)] transition-all duration-500 hover:-translate-y-1.5 hover:border-primary/35 hover:shadow-[var(--shadow-elevated)]"
    >
      <ArticleImage article={article} eager={eager} />
      <div className="flex flex-1 flex-col p-6">
        <ArticleMeta article={article} />
        <h3 className="mt-3 line-clamp-2 font-display text-lg font-semibold tracking-tight text-balance">
          {article.title}
        </h3>
        <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {article.excerpt}
        </p>
        <span className="mt-5 inline-flex min-h-[1.25rem] items-center gap-1.5 text-sm font-medium text-primary">
          Read Article
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

function FeaturedArticle({ article }: { article: Article }) {
  const a = article;
  return (
    <Link
      to="/blog/$slug"
      params={{ slug: a.slug }}
      className="group grid overflow-hidden rounded-[28px] border border-border bg-card/40 shadow-[var(--shadow-soft)] transition-all duration-500 hover:-translate-y-1 hover:border-primary/35 hover:shadow-[var(--shadow-elevated)] lg:grid-cols-[1.1fr_1fr]"
    >
      <ArticleImage article={a} eager />
      <div className="flex flex-col justify-center gap-4 p-7 md:p-10">
        <ArticleMeta article={a} />
        <h2 className="font-display text-2xl leading-[1.12] font-semibold tracking-tight text-balance md:text-[2rem]">
          {a.title}
        </h2>
        <p className="line-clamp-2 text-base leading-relaxed text-muted-foreground">{a.excerpt}</p>
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
          Read Article
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}

function NewsletterCta() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setStatus("error");
      setError("Please enter a valid email address.");
      return;
    }
    setStatus("submitting");
    try {
      const ok = await subscribeToNewsletter(value);
      if (!ok) throw new Error("subscribe failed");
      setStatus("done");
      setError("");
    } catch {
      setStatus("error");
      setError("Something went wrong. Please try again.");
    }
  }

  return (
    <section className="pb-14 md:pb-20">
      <Container>
        <Reveal>
          <div className="gradient-ring relative overflow-hidden rounded-[32px] border border-border bg-[linear-gradient(150deg,var(--primary),oklch(0.477_0.208_262.2))] px-8 py-12 text-primary-foreground md:px-14 md:py-16">
            <span className="halo pointer-events-none absolute inset-0" />
            <span className="pointer-events-none absolute -top-32 left-1/3 size-[420px] rounded-full bg-accent/25 blur-[140px]" />
            <div className="relative mx-auto max-w-2xl text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary-foreground/10">
                <Send className="size-5" />
              </span>
              <h2 className="mt-5 font-display text-3xl leading-[1.08] font-semibold text-balance md:text-[2.5rem]">
                Stay Ahead of the Digital Networking Curve
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-primary-foreground/75 md:text-lg">
                Get practical insights on digital identity, networking, branding and smarter ways to
                connect.
              </p>
              {status === "done" ? (
                <p className="mx-auto mt-7 inline-flex items-center gap-2 rounded-2xl bg-primary-foreground/10 px-5 py-3 text-sm font-medium">
                  <CheckCircle2 className="size-4" /> You&apos;re on the list — we&apos;ll notify
                  you when our newsletter goes live.
                </p>
              ) : (
                <form
                  onSubmit={onSubmit}
                  className="mx-auto mt-7 flex max-w-md flex-col gap-3 sm:flex-row"
                >
                  <label htmlFor="blog-newsletter-email" className="sr-only">
                    Your email address
                  </label>
                  <Input
                    id="blog-newsletter-email"
                    type="email"
                    required
                    placeholder="Your email address"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (status === "error") {
                        setStatus("idle");
                        setError("");
                      }
                    }}
                    className="h-11 flex-1 rounded-2xl bg-background/95 text-foreground placeholder:text-muted-foreground"
                  />
                  <Button
                    type="submit"
                    disabled={status === "submitting"}
                    className="h-11 rounded-2xl bg-background px-6 text-primary hover:bg-background/90"
                  >
                    {status === "submitting" ? "Subscribing..." : "Subscribe"}
                  </Button>
                </form>
              )}
              {status === "error" ? (
                <p className="mt-3 text-sm font-medium text-red-200">{error}</p>
              ) : null}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

function CreateCardCta() {
  return (
    <section className="pb-14 md:pb-20">
      <Container>
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] border border-border bg-[linear-gradient(160deg,var(--primary),oklch(0.32_0.19_262))] px-8 py-12 text-center text-primary-foreground md:px-14 md:py-16">
            <span className="halo pointer-events-none absolute inset-0" />
            <span className="pointer-events-none absolute -top-24 right-1/4 size-[360px] rounded-full bg-accent/25 blur-[120px]" />
            <div className="relative mx-auto max-w-2xl">
              <h2 className="font-display text-3xl leading-[1.08] font-semibold text-balance md:text-[3rem]">
                Create Your VynkCard
              </h2>
              <p className="mt-4 text-primary-foreground/75 md:text-lg">
                One smart digital identity for your professional world.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <Magnetic>
                  <Button
                    size="lg"
                    asChild
                    className="group rounded-2xl bg-background px-7 text-primary hover:bg-background/90"
                  >
                    <Link to="/onboarding">
                      Create My VynkCard
                      <ArrowRight className="ml-1 size-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </Button>
                </Magnetic>
                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="rounded-2xl border-primary-foreground/35 bg-transparent px-7 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                >
                  <Link to="/">Explore VynkCard</Link>
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

export function BlogPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");

  const q = query.trim().toLowerCase();
  const filtered = articles.filter((a) => {
    if (category !== "All" && a.category !== category) return false;
    if (q && !articleText(a).includes(q)) return false;
    return true;
  });

  const isDefault = category === "All" && !q;
  const visibleGrid = isDefault
    ? gridArticles
    : filtered.filter((a) => a.slug !== featuredArticle?.slug);

  return (
    <div className="min-h-screen bg-background">
      <header className="px-6 pt-6 lg:px-10">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back to VynkCard
          </Link>
          <Logo compact />
        </div>
      </header>

      <section className="relative overflow-hidden pt-14 pb-10 md:pt-20 md:pb-14">
        <div className="mesh-bg pointer-events-none absolute inset-0" />
        <div className="grid-lines pointer-events-none absolute inset-0 [mask-image:radial-gradient(60%_50%_at_50%_0%,black,transparent)]" />
        <Container className="relative">
          <div className="mx-auto max-w-3xl text-center">
            <div className="flex justify-center">
              <Eyebrow>VynkCard Insights</Eyebrow>
            </div>
            <h1 className="mt-6 font-display text-[2.4rem] leading-[1.05] font-semibold tracking-[-0.03em] text-balance sm:text-5xl md:text-[3.5rem]">
              Ideas for{" "}
              <span className="bg-[image:var(--gradient-brand)] bg-clip-text text-transparent">
                Smarter Networking
              </span>{" "}
              &amp; Digital Business Identity
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Practical insights on digital business cards, networking, personal branding, QR
              technology, business growth and building a stronger digital identity.
            </p>
          </div>
        </Container>
      </section>

      <section className="pt-4 pb-8 md:pt-8 md:pb-10">
        <Container>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search insights..."
                aria-label="Search insights"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-11 rounded-2xl border-border bg-card/60 pl-11 shadow-[var(--shadow-soft)]"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    category === c
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card/60 text-muted-foreground hover:border-primary/40 hover:text-foreground"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </Container>
      </section>

      <section className="pt-2 pb-8 md:pb-16">
        <Container>
          {filtered.length === 0 ? (
            <div className="mx-auto max-w-md rounded-3xl border border-border bg-card/40 px-8 py-16 text-center">
              <Search className="mx-auto size-6 text-muted-foreground" />
              <h2 className="mt-4 font-display text-xl font-semibold">No articles found</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                We couldn&apos;t find anything matching your search or filter. Try a different
                keyword or category.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-6 rounded-full"
                onClick={() => {
                  setQuery("");
                  setCategory("All");
                }}
              >
                Reset filters
              </Button>
            </div>
          ) : (
            <>
              {isDefault && featuredArticle ? (
                <div>
                  <FeaturedArticle article={featuredArticle} />
                </div>
              ) : null}
              {visibleGrid.length > 0 ? (
                <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleGrid.map((a, i) => (
                    <Reveal key={a.slug} delay={(i % 3) * 0.06} y={16}>
                      <ArticleCard article={a} />
                    </Reveal>
                  ))}
                </div>
              ) : null}
            </>
          )}
        </Container>
      </section>

      <NewsletterCta />
      <CreateCardCta />
    </div>
  );
}

export function ArticlePage({ article }: { article: Article }) {
  const related = getRelated(article);
  const [copied, setCopied] = useState(false);
  const url = `https://vynkcard.com/blog/${article.slug}`;

  async function handleShare() {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title: article.title, text: article.excerpt, url });
        return;
      } catch {
        // user dismissed the share sheet — fall through to copy
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Link copied!");
    } catch {
      toast.error("Could not copy the link.");
    }
  }

  const waText = encodeURIComponent(`${article.title} — read on VynkCard Insights`);
  const shareLinks = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${waText}%0A${encodeURIComponent(url)}`,
      Icon: MessageCircle,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      Icon: Linkedin,
    },
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      Icon: Facebook,
    },
    {
      label: "X",
      href: `https://twitter.com/intent/tweet?text=${waText}&url=${encodeURIComponent(url)}`,
      Icon: Twitter,
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <header className="px-6 pt-6 lg:px-10">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Back to Blog
          </Link>
          <Logo compact />
        </div>
      </header>

      <article className="mx-auto w-full max-w-4xl px-4 pt-8 pb-10 md:pt-12">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link to="/blog" className="transition-colors hover:text-foreground">
                Insights
              </Link>
            </li>
            <li aria-hidden="true" className="text-muted-foreground/50">
              /
            </li>
            <li className="text-foreground">{article.category}</li>
          </ol>
        </nav>

        <div className="mt-6">
          <ArticleMeta article={article} />
          <h1 className="mt-4 font-display text-3xl leading-[1.08] font-semibold tracking-tight text-balance md:text-5xl">
            {article.title}
          </h1>
        </div>

        <div className="group mt-8 overflow-hidden rounded-[28px] border border-border shadow-[var(--shadow-soft)]">
          <ArticleImage article={article} eager />
        </div>

        <div className="mx-auto mt-10 max-w-3xl">
          <p className="text-lg leading-relaxed text-muted-foreground">{article.excerpt}</p>
          {article.blocks.map((b, i) => (
            <Block key={i} block={b} />
          ))}
        </div>

        <div className="mx-auto mt-12 max-w-3xl border-t border-border pt-6">
          <p className="text-sm font-semibold tracking-[0.18em] text-muted-foreground uppercase">
            Share this article
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2.5">
            <Button
              size="sm"
              variant="outline"
              className="rounded-full"
              onClick={handleShare}
              aria-label="Share article"
            >
              {copied ? <Copy className="size-4" /> : <Share2 className="size-4" />}
              {copied ? "Link copied!" : "Share"}
            </Button>
            {shareLinks.map((l) => (
              <a
                key={l.label}
                href={l.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Share on ${l.label}`}
                className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <l.Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
      </article>

      <section className="border-t border-border py-14 md:py-20">
        <Container>
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-semibold tracking-tight md:text-3xl">
              You May Also Like
            </h2>
            <Link
              to="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              View all insights <ArrowRight className="size-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </Container>
      </section>

      <CreateCardCta />
    </div>
  );
}

function Block({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case "p":
      return <p className="mt-5 text-[17px] leading-[1.85] text-muted-foreground">{block.text}</p>;
    case "h2":
      return (
        <h2 className="mt-10 font-display text-2xl font-semibold tracking-tight md:text-[1.75rem]">
          {block.text}
        </h2>
      );
    case "h3":
      return <h3 className="mt-8 text-lg font-semibold">{block.text}</h3>;
    case "ul":
      return (
        <ul className="mt-5 space-y-3">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3 text-[17px] leading-relaxed text-muted-foreground">
              <span
                className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-primary"
                aria-hidden="true"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="mt-5 space-y-3">
          {block.items.map((item, i) => (
            <li key={i} className="flex gap-3 text-[17px] leading-relaxed text-muted-foreground">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-[image:var(--gradient-brand)] text-xs font-bold text-primary-foreground">
                {i + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      );
    case "tip":
      return (
        <div className="mt-6 rounded-2xl border border-primary/25 bg-primary/5 p-5">
          <p className="text-[11px] font-semibold tracking-[0.2em] text-primary uppercase">
            Pro tip
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-foreground">{block.text}</p>
        </div>
      );
    case "cta":
      return (
        <div className="mt-10 rounded-[24px] border border-border bg-[linear-gradient(150deg,var(--primary),oklch(0.477_0.208_262.2))] p-7 text-primary-foreground md:p-9">
          <h3 className="font-display text-xl font-semibold md:text-2xl">{block.title}</h3>
          {block.desc ? (
            <p className="mt-2.5 text-sm leading-relaxed text-primary-foreground/80">
              {block.desc}
            </p>
          ) : null}
          <Button
            size="lg"
            asChild
            className="group mt-6 rounded-2xl bg-background px-6 text-primary hover:bg-background/90"
          >
            <Link to={block.to}>
              {block.label}
              <ExternalLink className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Button>
        </div>
      );
  }
}
