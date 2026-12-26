import { Link } from "@tanstack/react-router";
import {
  BarChart3,
  BriefcaseBusiness,
  CreditCard,
  ExternalLink,
  FolderOpen,
  LayoutDashboard,
  Link2,
  Loader2,
  LogOut,
  MessageSquareMore,
  Pencil,
  Plus,
  QrCode,
  Rocket,
  Settings,
  Sparkles,
  Trash2,
  TriangleAlert,
  UserRound,
  UsersRound,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/vynk/Logo";
import {
  getDashboardFn,
  deleteCardFn,
  type DashboardResult,
} from "@/lib/dashboard.functions";
import { logoutFn } from "@/lib/auth.functions";
import { CardDetailsEditor } from "@/components/dashboard/CardDetailsEditor";

// ─── Types ───────────────────────────────────────────────────

export type DashboardSection =
  | "overview"
  | "card"
  | "edit"
  | "ai-builder"
  | "publish"
  | "leads"
  | "appointments"
  | "analytics"
  | "share"
  | "assets"
  | "billing"
  | "settings";

type CardSummary = {
  slug: string;
  title: string;
  status: string;
  publicUrl: string;
  createdAt: string | null;
  updatedAt: string | null;
};

// ─── Sidebar navigation definition ───────────────────────────

const navigation: {
  label: string;
  section: DashboardSection;
  to: string;
  icon: typeof LayoutDashboard;
}[] = [
  { label: "Overview", section: "overview", to: "/dashboard", icon: LayoutDashboard },
  { label: "My Cards", section: "card", to: "/dashboard/card", icon: BriefcaseBusiness },
  { label: "Edit Card", section: "edit", to: "/dashboard/card/edit", icon: Pencil },
  { label: "AI Builder", section: "ai-builder", to: "/dashboard/ai-builder", icon: Sparkles },
  { label: "Publish", section: "publish", to: "/dashboard/publish", icon: Rocket },
  { label: "Leads", section: "leads", to: "/dashboard/leads", icon: UsersRound },
  {
    label: "Appointments",
    section: "appointments",
    to: "/dashboard/appointments",
    icon: MessageSquareMore,
  },
  { label: "Analytics", section: "analytics", to: "/dashboard/analytics", icon: BarChart3 },
  { label: "QR & Sharing", section: "share", to: "/dashboard/share", icon: QrCode },
  { label: "Assets", section: "assets", to: "/dashboard/assets", icon: FolderOpen },
  { label: "Billing & Plan", section: "billing", to: "/dashboard/billing", icon: CreditCard },
  { label: "Settings", section: "settings", to: "/dashboard/settings", icon: Settings },
];

// ─── Helpers ─────────────────────────────────────────────────

function cardStatus(status?: string) {
  if (status === "published") return "Live";
  if (status === "draft") return "Draft";
  if (status === "suspended") return "Suspended";
  return status ? status.replace(/[_-]/g, " ") : "Unknown";
}

function statusColor(status?: string) {
  if (status === "published") return "text-emerald-600";
  if (status === "draft") return "text-amber-600";
  if (status === "suspended") return "text-red-500";
  return "text-muted-foreground";
}

function formatDate(value: string | null) {
  return value
    ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value))
    : "—";
}

// ─── Shared UI components ─────────────────────────────────────

function EmptyState({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-card p-8 text-center">
      <h2 className="font-display text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{detail}</p>
    </div>
  );
}

// ─── Delete confirmation dialog ───────────────────────────────
//
// Self-contained: manages its own open/loading/error state.
// Calls deleteCardFn (server-side, ownership-verified) on confirm.
// On success it calls onDeleted(slug) so the parent removes the card
// from local state without a full page reload.

interface DeleteCardDialogProps {
  card: Pick<CardSummary, "slug" | "title">;
  onDeleted: (slug: string) => void;
}

function DeleteCardDialog({ card, onDeleted }: DeleteCardDialogProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpen = () => {
    setError(null);
    setOpen(true);
  };

  const handleCancel = () => {
    if (loading) return; // prevent closing mid-request
    setOpen(false);
    setError(null);
  };

  const handleConfirm = async () => {
    if (loading) return; // prevent duplicate requests
    setLoading(true);
    setError(null);

    try {
      const result = await deleteCardFn({ data: { slug: card.slug } });
      if (!result.success) {
        setError(result.message ?? "Deletion failed. Please try again.");
        return;
      }
      // Success — close dialog and notify parent to remove card from list
      setOpen(false);
      onDeleted(card.slug);
    } catch {
      setError("Unable to delete the card. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Delete trigger button */}
      <Button
        size="sm"
        variant="outline"
        className="rounded-full border-destructive/40 text-destructive hover:bg-destructive hover:text-destructive-foreground"
        onClick={handleOpen}
        aria-label={`Delete ${card.title}`}
        title={`Delete ${card.title}`}
      >
        <Trash2 className="size-3.5 mr-1" />
        Delete
      </Button>

      {/* Modal backdrop + dialog — rendered via a portal-like overlay */}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={handleCancel}
            aria-hidden="true"
          />

          {/* Dialog panel */}
          <div className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
            {/* Icon + heading */}
            <div className="flex items-start gap-4">
              <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10">
                <TriangleAlert className="size-5 text-destructive" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h2
                  id="delete-dialog-title"
                  className="font-display text-lg font-semibold leading-tight"
                >
                  Delete card?
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  Are you sure you want to permanently delete{" "}
                  <span className="font-semibold text-foreground">{card.title}</span>?
                  <br />
                  This cannot be undone. The public URL will stop working immediately.
                </p>
              </div>
            </div>

            {/* Error message */}
            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-destructive/10 px-3 py-2 text-sm font-medium text-destructive"
              >
                {error}
              </p>
            )}

            {/* Action buttons */}
            <div className="mt-6 flex justify-end gap-3">
              <Button
                variant="outline"
                className="rounded-full"
                onClick={handleCancel}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                className="rounded-full"
                onClick={() => void handleConfirm()}
                disabled={loading}
                aria-busy={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" aria-hidden="true" />
                    Deleting…
                  </>
                ) : (
                  <>
                    <Trash2 className="mr-2 size-4" aria-hidden="true" />
                    Delete Card
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ─── Per-card action row ──────────────────────────────────────
//
// Renders View, Copy, and Delete for every card independently.
// onDelete is called after the server confirms deletion so the
// parent can remove the card from its local list.

interface CardRowActionsProps {
  url: string;
  slug: string;
  title: string;
  onDelete: (slug: string) => void;
}

function CardRowActions({ url, slug, title, onDelete }: CardRowActionsProps) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(new URL(url, window.location.origin).toString());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-wrap gap-2">
      <Button asChild size="sm" className="rounded-full" title={`Open ${slug}`}>
        <a href={url} target="_blank" rel="noreferrer">
          <ExternalLink className="size-3.5 mr-1" />
          View
        </a>
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="rounded-full"
        onClick={() => void copy()}
        title="Copy public link"
      >
        <Link2 className="size-3.5 mr-1" />
        {copied ? "Copied!" : "Copy"}
      </Button>
      <DeleteCardDialog card={{ slug, title }} onDeleted={onDelete} />
    </div>
  );
}

// ─── Single card list item (overview section) ─────────────────

interface CardListItemProps {
  card: CardSummary;
  onDelete: (slug: string) => void;
}

function CardListItem({ card, onDelete }: CardListItemProps) {
  return (
    <article className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-lg font-semibold">{card.title}</h2>
          <span className={`text-xs font-semibold ${statusColor(card.status)}`}>
            ● {cardStatus(card.status)}
          </span>
        </div>
        <a
          href={card.publicUrl}
          target="_blank"
          rel="noreferrer"
          className="mt-1 block truncate text-sm text-primary hover:underline"
        >
          {card.publicUrl}
        </a>
        <p className="mt-1 text-xs text-muted-foreground">
          Created {formatDate(card.createdAt)}
          {card.updatedAt && card.updatedAt !== card.createdAt
            ? ` · Updated ${formatDate(card.updatedAt)}`
            : ""}
        </p>
      </div>
      <CardRowActions
        url={card.publicUrl}
        slug={card.slug}
        title={card.title}
        onDelete={onDelete}
      />
    </article>
  );
}

// ─── Main dashboard component ─────────────────────────────────

export function DashboardScreen({ section }: { section: DashboardSection }) {
  const [dashboard, setDashboard] = useState<DashboardResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // cards is kept in its own state so deletion can remove a single card
  // from the list without reloading the entire dashboard from the server.
  const [cards, setCards] = useState<CardSummary[]>([]);

  useEffect(() => {
    void getDashboardFn()
      .then((result) => {
        if (!result.authenticated) {
          window.location.href = `/login?redirect=${encodeURIComponent(window.location.pathname)}`;
          return;
        }
        setDashboard(result);
        setCards(result.cards);
      })
      .catch(() => setError("Unable to load your dashboard. Please try again."));
  }, []);

  // Called by DeleteCardDialog after the server confirms deletion.
  // Removes the deleted card from local state — no full reload needed.
  const handleCardDeleted = (deletedSlug: string) => {
    setCards((prev) => prev.filter((c) => c.slug !== deletedSlug));
  };

  if (error)
    return (
      <main className="grid min-h-screen place-items-center p-6">
        <p className="text-sm text-destructive">{error}</p>
      </main>
    );
  if (!dashboard)
    return (
      <main className="grid min-h-screen place-items-center p-6 text-sm text-muted-foreground">
        Loading your dashboard...
      </main>
    );
  if (!dashboard.authenticated) return null;

  // Most-recently-updated card — used only for single-card views (share, settings).
  // Never assume this is "the only card".
  const latestCard = cards[0] ?? null;

  const active = navigation.find((item) => item.section === section);

  const logout = async () => {
    await logoutFn();
    window.location.href = "/";
  };

  // ── Section content ───────────────────────────────────────

  let content: React.ReactNode;

  if (section === "overview") {
    content = (
      <>
        {/* ── All Cards ── */}
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
                My VynkCards
              </p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {cards.length === 0
                  ? "You have no cards yet."
                  : cards.length === 1
                    ? "1 card"
                    : `${cards.length} cards`}
              </p>
            </div>
            {/* Create New Card — always visible regardless of existing card count */}
            <Button asChild size="sm" className="rounded-full">
              <Link to="/create">
                <Plus className="mr-1.5 size-4" />
                Create New Card
              </Link>
            </Button>
          </div>

          {cards.length === 0 ? (
            <EmptyState
              title="No VynkCard yet"
              detail="Create and publish your first VynkCard to manage it here."
            />
          ) : (
            <div className="flex flex-col gap-3">
              {/* Render every card independently — ONE USER CAN OWN MANY CARDS */}
              {cards.map((card) => (
                <CardListItem key={card.slug} card={card} onDelete={handleCardDeleted} />
              ))}
            </div>
          )}
        </section>

        {/* ── Metrics ── */}
        <section className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(
            [
              ["Card Views", dashboard.metrics.views],
              ["Leads", dashboard.metrics.leads],
              ["WhatsApp Clicks", dashboard.metrics.whatsapp],
              ["Phone Clicks", dashboard.metrics.phone],
              ["Website Clicks", dashboard.metrics.website],
              ["QR Scans", dashboard.metrics.qr],
            ] as [string, number][]
          ).map(([label, value]) => (
            <div key={label} className="rounded-lg border border-border bg-card p-4">
              <p className="text-sm text-muted-foreground">{label}</p>
              <p className="mt-3 text-2xl font-semibold">{value || "No data yet"}</p>
            </div>
          ))}
        </section>
      </>
    );
  } else if (section === "card" || section === "publish") {
    content =
      cards.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title="No VynkCard yet"
            detail="Your published cards will appear here when linked to this account."
          />
          <div className="text-center">
            <Button asChild className="rounded-full">
              <Link to="/create">
                <Plus className="mr-1.5 size-4" />
                Create Your First Card
              </Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
              {section === "publish" ? "Publishing" : "My VynkCards"}
            </p>
            <Button asChild size="sm" className="rounded-full">
              <Link to="/create">
                <Plus className="mr-1.5 size-4" />
                Create New Card
              </Link>
            </Button>
          </div>
          {cards.map((card) => (
            <section key={card.slug} className="rounded-lg border border-border bg-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-2xl font-semibold">{card.title}</h2>
                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-muted-foreground">Public URL</dt>
                      <dd className="mt-0.5 break-all font-medium">{card.publicUrl}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Status</dt>
                      <dd className={`mt-0.5 font-medium ${statusColor(card.status)}`}>
                        {cardStatus(card.status)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Created</dt>
                      <dd className="mt-0.5 font-medium">{formatDate(card.createdAt)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Last updated</dt>
                      <dd className="mt-0.5 font-medium">{formatDate(card.updatedAt)}</dd>
                    </div>
                    <div>
                      <dt className="text-muted-foreground">Payment</dt>
                      <dd className="mt-0.5 font-medium">
                        {dashboard.billing.paid ? "Paid" : "No completed payment recorded"}
                      </dd>
                    </div>
                  </dl>
                </div>
                <CardRowActions
                  url={card.publicUrl}
                  slug={card.slug}
                  title={card.title}
                  onDelete={handleCardDeleted}
                />
              </div>
            </section>
          ))}
        </div>
      );
  } else if (section === "edit") {
    content = (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-semibold">Your VynkCards</h1>
            <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
              Update your business details for each card below.
            </p>
          </div>
          <Button asChild className="rounded-full">
            <Link to="/create">
              <Plus className="mr-1.5 size-4" />
              Create New Card
            </Link>
          </Button>
        </div>

        {cards.length === 0 ? (
          <EmptyState title="No cards yet" detail="Create your first VynkCard to get started." />
        ) : (
          cards.map((card) => (
            <section key={card.slug} className="space-y-4 rounded-lg border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="font-semibold">{card.title}</h2>
                  <a
                    href={card.publicUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 block truncate text-sm text-primary hover:underline"
                  >
                    {card.publicUrl}
                  </a>
                  <span className={`mt-1 block text-xs font-medium ${statusColor(card.status)}`}>
                    ● {cardStatus(card.status)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline" className="rounded-full">
                    <a href={card.publicUrl} target="_blank" rel="noreferrer">
                      <ExternalLink className="mr-1 size-3.5" />
                      View
                    </a>
                  </Button>
                  <DeleteCardDialog card={{ slug: card.slug, title: card.title }} onDeleted={handleCardDeleted} />
                </div>
              </div>
              <CardDetailsEditor slug={card.slug} onSaved={(name) => {
                setCards((previous) => previous.map((item) => item.slug === card.slug ? { ...item, title: name } : item));
              }} />
            </section>
          ))
        )}
      </div>
    );
  } else if (section === "ai-builder") {
    content = (
      <section className="rounded-lg border border-border bg-card p-6">
        <h1 className="font-display text-2xl font-semibold">AI Builder</h1>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Make structured VynkCard changes through the existing AI Builder, then review before
          publishing.
        </p>
        <Button asChild className="mt-6 rounded-full">
          <Link to="/ai-builder">Open AI Builder</Link>
        </Button>
      </section>
    );
  } else if (section === "billing") {
    content = (
      <section className="rounded-lg border border-border bg-card p-6">
        <h1 className="font-display text-2xl font-semibold">Billing & Plan</h1>
        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground">Payment status</dt>
            <dd className="mt-1 font-semibold">
              {dashboard.billing.paid ? "Paid" : "No completed payment recorded"}
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Purchase date</dt>
            <dd className="mt-1 font-semibold">{formatDate(dashboard.billing.purchasedAt)}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Amount</dt>
            <dd className="mt-1 font-semibold">
              {dashboard.billing.amount
                ? `${dashboard.billing.currency ?? "INR"} ${dashboard.billing.amount / 100}`
                : "—"}
            </dd>
          </div>
        </dl>
      </section>
    );
  } else if (section === "settings") {
    content = (
      <section className="rounded-lg border border-border bg-card p-6">
        <h1 className="font-display text-2xl font-semibold">Settings</h1>
        <dl className="mt-6 grid gap-4 text-sm">
          <div>
            <dt className="text-muted-foreground">Account name</dt>
            <dd className="mt-1 font-semibold">{dashboard.user.name}</dd>
          </div>
          <div>
            <dt className="text-muted-foreground">Email</dt>
            <dd className="mt-1 font-semibold">{dashboard.user.email}</dd>
          </div>
          {cards.length > 0 ? (
            <div>
              <dt className="text-muted-foreground">Cards owned</dt>
              <dd className="mt-1 font-semibold">{cards.length}</dd>
            </div>
          ) : null}
          {latestCard ? (
            <div>
              <dt className="text-muted-foreground">Latest card URL</dt>
              <dd className="mt-1 break-all font-semibold">{latestCard.publicUrl}</dd>
            </div>
          ) : null}
        </dl>
      </section>
    );
  } else if (section === "share") {
    content =
      cards.length > 0 ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl font-semibold">QR & Sharing</h1>
          </div>
          {cards.map((card) => (
            <section key={card.slug} className="rounded-lg border border-border bg-card p-5">
              <p className="font-semibold">{card.title}</p>
              <p className="mt-1 break-all text-sm text-muted-foreground">{card.publicUrl}</p>
              <div className="mt-4">
                <CardRowActions
                  url={card.publicUrl}
                  slug={card.slug}
                  title={card.title}
                  onDelete={handleCardDeleted}
                />
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState title="No public link yet" detail="Publish a VynkCard before sharing it." />
      );
  } else {
    const labels: Record<string, [string, string]> = {
      leads: ["No leads yet", "Enquiries submitted through your public VynkCard will appear here."],
      appointments: [
        "No appointments yet",
        "Appointment requests from your public VynkCard will appear here.",
      ],
      analytics: [
        "No analytics data yet",
        "Views and interaction data will appear here as people use your public VynkCard.",
      ],
      assets: [
        "No assets uploaded yet",
        "Your logo, profile image, and gallery assets will appear here.",
      ],
    };
    const [title, detail] = labels[section] ?? [
      "Coming soon",
      "This dashboard section is not available yet.",
    ];
    content = <EmptyState title={title} detail={detail} />;
  }

  // ── Layout ────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background text-foreground lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="border-b border-border bg-card px-4 py-4 lg:min-h-screen lg:border-r lg:border-b-0">
        <div className="flex items-center justify-between lg:block">
          <Logo compact />
          <p className="hidden pt-6 text-xs font-medium text-muted-foreground lg:block">
            Manage your digital identity
          </p>
        </div>
        <nav className="mt-4 flex gap-1 overflow-x-auto pb-1 lg:flex-col">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.section}
                to={item.to}
                className={`inline-flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors ${
                  item.section === section
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="size-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Button
          variant="ghost"
          className="mt-4 hidden w-full justify-start gap-3 lg:flex"
          onClick={() => void logout()}
        >
          <LogOut className="size-4" />
          Log out
        </Button>
      </aside>

      <main className="min-w-0 p-4 md:p-8">
        <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{active?.label}</p>
            <h1 className="mt-1 font-display text-3xl font-semibold">
              {section === "overview" ? `Welcome back, ${dashboard.user.name}` : active?.label}
            </h1>
            {section === "overview" ? (
              <p className="mt-2 text-sm text-muted-foreground">
                Manage your VynkCards, track performance, and grow your digital presence.
              </p>
            ) : null}
          </div>
          <div className="flex items-center gap-3 rounded-full border border-border bg-card px-3 py-2 text-sm">
            <UserRound className="size-4 text-primary" />
            <span className="max-w-40 truncate">{dashboard.user.name}</span>
          </div>
        </header>
        {content}
      </main>
    </div>
  );
}
