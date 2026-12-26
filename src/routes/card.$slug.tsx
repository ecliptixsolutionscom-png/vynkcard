import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { CardRenderer } from "@/components/vynkcard/CardRenderer";
import { getPublicCard } from "@/lib/card.functions";
import { buildCardHeadMeta } from "@/lib/slug";

export const Route = createFileRoute("/card/$slug")({
  loader: async ({ params }) => {
    const card = await getPublicCard(params.slug);
    if (!card) throw notFound();
    return card;
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [] };
    return buildCardHeadMeta(loaderData);
  },
  notFoundComponent: () => (
    <main className="grid min-h-screen place-items-center bg-background p-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold">Card not found</h1>
        <p className="mt-2 text-muted-foreground">
          This VynkCard is unavailable or the link is incorrect.
        </p>
        <Link to="/" className="mt-5 inline-flex text-sm font-semibold text-primary underline">
          Back to site
        </Link>
      </div>
    </main>
  ),
  component: PublicCardPage,
});

function PublicCardPage() {
  const card = Route.useLoaderData();

  return (
    <div>
      <Link
        to="/"
        className="fixed left-4 top-20 z-[60] inline-flex items-center gap-2 rounded-full border border-border bg-white/95 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur transition-colors hover:bg-white"
      >
        <ArrowLeft className="size-4" />
        Back to site
      </Link>
      <CardRenderer config={card.config} />
    </div>
  );
}
