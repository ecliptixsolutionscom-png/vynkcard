// ============================================================
// VynkCard AI Onboarding — AI Summary Screen
// ============================================================

import {
  Sparkles,
  Building2,
  LayoutGrid,
  Palette,
  Zap,
  MessageSquare,
  Search,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { AIAnalysis, AIOnboardingData } from "./types";

interface AISummaryProps {
  data: AIOnboardingData;
  analysis: AIAnalysis;
  onEdit: () => void;
  onApprove: () => void;
}

// ─── Section label ────────────────────────────────────────────

function SummarySection({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h3 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground">
        <span aria-hidden="true" className="text-primary">
          {icon}
        </span>
        {title}
      </h3>
      {children}
    </div>
  );
}

// ─── KV row ──────────────────────────────────────────────────

function KVRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-0.5 py-1.5 border-b border-border last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  );
}

// ─── Tag chip ────────────────────────────────────────────────

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
      {children}
    </span>
  );
}

// ─── CTA Badge ───────────────────────────────────────────────

function CTABadge({ label, primary }: { label: string; primary?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-sm font-medium",
        primary
          ? "border-primary/60 bg-primary text-primary-foreground"
          : "border-border bg-background text-foreground",
      )}
    >
      {primary && <Zap className="size-3.5" aria-hidden="true" />}
      {label}
    </span>
  );
}

// ─── Main Component ───────────────────────────────────────────

export function AISummary({ data, analysis, onEdit, onApprove }: AISummaryProps) {
  const { business, contact } = data;

  return (
    <div className="flex flex-col gap-6">
      {/* ── AI header ─────────────────────────────────── */}
      <div className="flex items-start gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15">
          <Sparkles className="size-5 text-primary" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-display text-base font-semibold text-foreground">
            Here's what VynkCard AI understood about your business
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Review the analysis below. If anything looks off, tap <strong>Edit Details</strong> to
            go back and adjust.
          </p>
        </div>
      </div>

      {/* ── Business Summary ──────────────────────────── */}
      <SummarySection title="Business" icon={<Building2 className="size-4" />}>
        <div className="flex flex-col divide-y divide-border">
          <KVRow label="Business Name" value={business.name} />
          <KVRow label="Business Type" value={analysis.businessType} />
          <KVRow label="Industry" value={analysis.industry} />
          <KVRow label="Audience" value={analysis.audience ?? business.targetAudience} />
          {contact.city && (
            <KVRow
              label="Location"
              value={[contact.city, contact.state, contact.country].filter(Boolean).join(", ")}
            />
          )}
        </div>

        {analysis.businessSummary && (
          <div className="mt-4 rounded-xl bg-muted/40 px-4 py-3">
            <p className="text-sm leading-relaxed text-foreground">{analysis.businessSummary}</p>
          </div>
        )}
      </SummarySection>

      {/* ── Card Structure ────────────────────────────── */}
      <SummarySection title="Card Structure" icon={<LayoutGrid className="size-4" />}>
        <div className="flex flex-wrap gap-2">
          {analysis.recommendedSections.map((sec) => (
            <Tag key={sec}>{sec.replace(/-/g, " ")}</Tag>
          ))}
        </div>
      </SummarySection>

      {/* ── Primary Action ────────────────────────────── */}
      <SummarySection title="Primary Action" icon={<Zap className="size-4" />}>
        <div className="flex flex-wrap items-center gap-2">
          <CTABadge label={analysis.primaryCTA} primary />
          {analysis.secondaryCTAs.map((cta) => (
            <CTABadge key={cta} label={cta} />
          ))}
        </div>
      </SummarySection>

      {/* ── Design Direction ──────────────────────────── */}
      <SummarySection title="Design Direction" icon={<Palette className="size-4" />}>
        <div className="flex flex-col divide-y divide-border">
          <KVRow label="Style" value={analysis.designDirection.style} />
          <KVRow label="Tone" value={analysis.designDirection.tone} />
          <KVRow label="Color Direction" value={analysis.designDirection.colorDirection} />
          <KVRow label="Typography" value={analysis.designDirection.typographyDirection} />
        </div>

        {/* User-selected colors */}
        {data.preferences.brandColors.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Your brand colors:</span>
            {data.preferences.brandColors.map((c) => (
              <span
                key={c}
                aria-label={`Brand color ${c}`}
                className="size-6 rounded-lg border border-white/20"
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
        )}
      </SummarySection>

      {/* ── Recommended Features ──────────────────────── */}
      {analysis.recommendedFeatures.length > 0 && (
        <SummarySection title="Recommended Features" icon={<Zap className="size-4" />}>
          <div className="flex flex-wrap gap-2">
            {analysis.recommendedFeatures.map((feat) => (
              <Tag key={feat}>{feat}</Tag>
            ))}
          </div>
        </SummarySection>
      )}

      {/* ── Content Recommendations ───────────────────── */}
      {analysis.contentRecommendations.length > 0 && (
        <SummarySection title="Content Recommendations" icon={<MessageSquare className="size-4" />}>
          <ul className="flex flex-col gap-2" role="list">
            {analysis.contentRecommendations.map((rec) => (
              <li key={rec} className="flex items-start gap-2.5 text-sm text-foreground">
                <ChevronRight
                  className="mt-0.5 size-3.5 shrink-0 text-primary"
                  aria-hidden="true"
                />
                {rec}
              </li>
            ))}
          </ul>
        </SummarySection>
      )}

      {/* ── SEO ───────────────────────────────────────── */}
      {analysis.seoRecommendations && (
        <SummarySection title="SEO Recommendations" icon={<Search className="size-4" />}>
          <div className="flex flex-col divide-y divide-border">
            <KVRow label="Page Title" value={analysis.seoRecommendations.title} />
            <KVRow label="Meta Description" value={analysis.seoRecommendations.description} />
          </div>
          {analysis.seoRecommendations.keywords &&
            analysis.seoRecommendations.keywords.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {analysis.seoRecommendations.keywords.map((kw) => (
                  <Tag key={kw}>{kw}</Tag>
                ))}
              </div>
            )}
        </SummarySection>
      )}

      {/* ── Actions ───────────────────────────────────── */}
      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <button
          type="button"
          onClick={onEdit}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-2xl border border-border bg-background px-6 py-3.5",
            "text-sm font-semibold text-foreground transition-colors hover:bg-muted/50",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
          )}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Edit Details
        </button>

        <button
          type="button"
          onClick={onApprove}
          className={cn(
            "flex flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-3.5",
            "text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
          )}
        >
          <CheckCircle2 className="size-4" aria-hidden="true" />
          Approve & Continue
        </button>
      </div>
    </div>
  );
}
