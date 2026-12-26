// ============================================================
// VynkCard AI Onboarding — Step 3: Content & Features
// ============================================================

import { useState } from "react";
import {
  Award,
  BarChart2,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Download,
  FolderOpen,
  LayoutGrid,
  LayoutList,
  Plus,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AVAILABLE_SECTIONS, AVAILABLE_FEATURES, INDUSTRY_OPTIONS } from "./constants";
import { generateId } from "./utils";
import type {
  AIOnboardingData,
  CredentialItem,
  KeyStrengthItem,
  PortfolioItem,
  ProductItem,
  ServiceItem,
  StatItem,
  DownloadItem,
  TestimonialItem,
  StepValidationErrors,
} from "./types";

interface Step3ContentProps {
  data: AIOnboardingData["content"];
  errors: StepValidationErrors;
  onChange: (updated: Partial<AIOnboardingData["content"]>) => void;
  /** industriesServed lives on business, so it is passed separately */
  industriesServed?: string[];
  onIndustriesServedChange?: (v: string[]) => void;
}

// ─── Section Chip ─────────────────────────────────────────────

function SectionChip({
  label,
  selected,
  onToggle,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      className={cn(
        "rounded-xl border px-3.5 py-2 text-sm font-medium transition-all",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        selected
          ? "border-primary/60 bg-primary/10 text-primary shadow-sm"
          : "border-border bg-background text-foreground hover:border-primary/30 hover:bg-muted/40",
      )}
    >
      {label}
    </button>
  );
}

// ─── Feature Card ─────────────────────────────────────────────

function FeatureCard({
  label,
  active,
  onToggle,
}: {
  label: string;
  active: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={active}
      className={cn(
        "flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        active
          ? "border-primary/60 bg-primary/10 text-primary shadow-sm"
          : "border-border bg-background text-foreground hover:border-primary/30 hover:bg-muted/40",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
          active ? "border-primary bg-primary" : "border-muted-foreground/40 bg-transparent",
        )}
      >
        {active && <span className="block size-1.5 rounded-full bg-primary-foreground" />}
      </span>
      {label}
    </button>
  );
}

// ─── Collapsible Editor ───────────────────────────────────────

function CollapsibleEditor({
  title,
  icon,
  count,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  count: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl border border-border bg-muted/20">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-2xl px-4 py-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-foreground">
          <span aria-hidden="true" className="text-muted-foreground">
            {icon}
          </span>
          {title}
          {count > 0 && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
              {count} added
            </span>
          )}
        </span>
        {open ? (
          <ChevronUp className="size-4 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
        )}
      </button>

      {open && <div className="border-t border-border px-4 pb-4 pt-4">{children}</div>}
    </div>
  );
}

// ─── Shared item input row ────────────────────────────────────

function ItemRow({
  index,
  onRemove,
  children,
}: {
  index: number;
  onRemove: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-background p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          Item {index + 1}
        </span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove item ${index + 1}`}
          className="rounded-lg p-1 text-muted-foreground transition-colors hover:text-destructive focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
      {children}
    </div>
  );
}

function FieldInput({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={label}
      className="w-full rounded-xl border border-border bg-muted/30 px-3 py-2 text-sm placeholder:text-muted-foreground/60 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
    />
  );
}

function FieldTextarea({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  label: string;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={label}
      rows={2}
      className="w-full resize-none rounded-xl border border-border bg-muted/30 px-3 py-2 text-sm placeholder:text-muted-foreground/60 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
    />
  );
}

// ─── Services editor ─────────────────────────────────────────

function ServicesEditor({
  items,
  onChange,
}: {
  items: ServiceItem[];
  onChange: (v: ServiceItem[]) => void;
}) {
  const add = () =>
    onChange([...items, { id: generateId(), name: "", description: "", price: "" }]);
  const remove = (id: string) => onChange(items.filter((i) => i.id !== id));
  const update = (id: string, patch: Partial<ServiceItem>) =>
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, idx) => (
        <ItemRow key={item.id} index={idx} onRemove={() => remove(item.id)}>
          <FieldInput
            value={item.name}
            onChange={(v) => update(item.id, { name: v })}
            placeholder="Service name"
            label={`Service ${idx + 1} name`}
          />
          <FieldTextarea
            value={item.description ?? ""}
            onChange={(v) => update(item.id, { description: v })}
            placeholder="Short description (optional)"
            label={`Service ${idx + 1} description`}
          />
          <FieldInput
            value={item.price ?? ""}
            onChange={(v) => update(item.id, { price: v })}
            placeholder="Price (optional) — e.g. ₹999, Starting from ₹2,000"
            label={`Service ${idx + 1} price`}
          />
        </ItemRow>
      ))}
      <AddButton onClick={add} label="Add Service" />
    </div>
  );
}

// ─── Products editor ─────────────────────────────────────────

function ProductsEditor({
  items,
  onChange,
}: {
  items: ProductItem[];
  onChange: (v: ProductItem[]) => void;
}) {
  const add = () =>
    onChange([...items, { id: generateId(), name: "", description: "", price: "" }]);
  const remove = (id: string) => onChange(items.filter((i) => i.id !== id));
  const update = (id: string, patch: Partial<ProductItem>) =>
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, idx) => (
        <ItemRow key={item.id} index={idx} onRemove={() => remove(item.id)}>
          <FieldInput
            value={item.name}
            onChange={(v) => update(item.id, { name: v })}
            placeholder="Product name"
            label={`Product ${idx + 1} name`}
          />
          <FieldTextarea
            value={item.description ?? ""}
            onChange={(v) => update(item.id, { description: v })}
            placeholder="Description (optional)"
            label={`Product ${idx + 1} description`}
          />
          <FieldInput
            value={item.price ?? ""}
            onChange={(v) => update(item.id, { price: v })}
            placeholder="Price (optional)"
            label={`Product ${idx + 1} price`}
          />
        </ItemRow>
      ))}
      <AddButton onClick={add} label="Add Product" />
    </div>
  );
}

// ─── Portfolio editor ─────────────────────────────────────────

function PortfolioEditor({
  items,
  onChange,
}: {
  items: PortfolioItem[];
  onChange: (v: PortfolioItem[]) => void;
}) {
  const add = () => onChange([...items, { id: generateId(), name: "", description: "", url: "" }]);
  const remove = (id: string) => onChange(items.filter((i) => i.id !== id));
  const update = (id: string, patch: Partial<PortfolioItem>) =>
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, idx) => (
        <ItemRow key={item.id} index={idx} onRemove={() => remove(item.id)}>
          <FieldInput
            value={item.name}
            onChange={(v) => update(item.id, { name: v })}
            placeholder="Project name"
            label={`Portfolio ${idx + 1} name`}
          />
          <FieldTextarea
            value={item.description ?? ""}
            onChange={(v) => update(item.id, { description: v })}
            placeholder="Brief description"
            label={`Portfolio ${idx + 1} description`}
          />
          <FieldInput
            value={item.url ?? ""}
            onChange={(v) => update(item.id, { url: v })}
            placeholder="Project URL (optional)"
            label={`Portfolio ${idx + 1} URL`}
          />
        </ItemRow>
      ))}
      <AddButton onClick={add} label="Add Project" />
    </div>
  );
}

// ─── Testimonials editor ──────────────────────────────────────

function TestimonialsEditor({
  items,
  onChange,
}: {
  items: TestimonialItem[];
  onChange: (v: TestimonialItem[]) => void;
}) {
  const add = () =>
    onChange([...items, { id: generateId(), customerName: "", testimonial: "", designation: "" }]);
  const remove = (id: string) => onChange(items.filter((i) => i.id !== id));
  const update = (id: string, patch: Partial<TestimonialItem>) =>
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, idx) => (
        <ItemRow key={item.id} index={idx} onRemove={() => remove(item.id)}>
          <FieldInput
            value={item.customerName}
            onChange={(v) => update(item.id, { customerName: v })}
            placeholder="Customer name"
            label={`Testimonial ${idx + 1} customer name`}
          />
          <FieldTextarea
            value={item.testimonial}
            onChange={(v) => update(item.id, { testimonial: v })}
            placeholder="What they said about you…"
            label={`Testimonial ${idx + 1} text`}
          />
          <FieldInput
            value={item.designation ?? ""}
            onChange={(v) => update(item.id, { designation: v })}
            placeholder="Their designation / company (optional)"
            label={`Testimonial ${idx + 1} designation`}
          />
        </ItemRow>
      ))}
      <AddButton onClick={add} label="Add Testimonial" />
    </div>
  );
}

// ─── Downloads editor ─────────────────────────────────────────

function DownloadsEditor({
  items,
  onChange,
}: {
  items: DownloadItem[];
  onChange: (v: DownloadItem[]) => void;
}) {
  const add = () => onChange([...items, { id: generateId(), name: "", type: "" }]);
  const remove = (id: string) => onChange(items.filter((i) => i.id !== id));
  const update = (id: string, patch: Partial<DownloadItem>) =>
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, idx) => (
        <ItemRow key={item.id} index={idx} onRemove={() => remove(item.id)}>
          <FieldInput
            value={item.name}
            onChange={(v) => update(item.id, { name: v })}
            placeholder="Document name — e.g. Company Brochure"
            label={`Download ${idx + 1} name`}
          />
          <FieldInput
            value={item.type ?? ""}
            onChange={(v) => update(item.id, { type: v })}
            placeholder="Type — e.g. PDF, Brochure, Catalogue"
            label={`Download ${idx + 1} type`}
          />
        </ItemRow>
      ))}
      <AddButton onClick={add} label="Add Document" />
    </div>
  );
}

// ─── Stats editor ─────────────────────────────────────────────

function StatsEditor({
  items,
  onChange,
}: {
  items: StatItem[];
  onChange: (v: StatItem[]) => void;
}) {
  const add = () => onChange([...items, { id: generateId(), value: "", label: "" }]);
  const remove = (id: string) => onChange(items.filter((i) => i.id !== id));
  const update = (id: string, patch: Partial<StatItem>) =>
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, idx) => (
        <ItemRow key={item.id} index={idx} onRemove={() => remove(item.id)}>
          <div className="grid grid-cols-2 gap-2">
            <FieldInput
              value={item.value}
              onChange={(v) => update(item.id, { value: v })}
              placeholder="e.g. 15+, 500+, 98%, ₹10 Cr"
              label={`Stat ${idx + 1} value`}
            />
            <FieldInput
              value={item.label}
              onChange={(v) => update(item.id, { label: v })}
              placeholder="e.g. Years of Experience"
              label={`Stat ${idx + 1} label`}
            />
          </div>
        </ItemRow>
      ))}
      <AddButton onClick={add} label="Add Statistic" />
      {items.length === 0 && (
        <p className="text-xs text-muted-foreground">
          Add numbers that represent your business — e.g. &quot;15+ Years of Experience&quot;,
          &quot;500+ Clients Served&quot;.
        </p>
      )}
    </div>
  );
}

// ─── Credentials editor ───────────────────────────────────────

function CredentialsEditor({
  items,
  onChange,
}: {
  items: CredentialItem[];
  onChange: (v: CredentialItem[]) => void;
}) {
  const add = () =>
    onChange([...items, { id: generateId(), title: "", type: "", issuer: "", year: "" }]);
  const remove = (id: string) => onChange(items.filter((i) => i.id !== id));
  const update = (id: string, patch: Partial<CredentialItem>) =>
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, idx) => (
        <ItemRow key={item.id} index={idx} onRemove={() => remove(item.id)}>
          <FieldInput
            value={item.title}
            onChange={(v) => update(item.id, { title: v })}
            placeholder="e.g. ISO 9001:2015, Google Partner, NASSCOM Member"
            label={`Credential ${idx + 1} title`}
          />
          <div className="grid grid-cols-2 gap-2">
            <FieldInput
              value={item.type ?? ""}
              onChange={(v) => update(item.id, { type: v })}
              placeholder="Type — e.g. Certification, Award"
              label={`Credential ${idx + 1} type`}
            />
            <FieldInput
              value={item.year ?? ""}
              onChange={(v) => update(item.id, { year: v })}
              placeholder="Year — e.g. 2024"
              label={`Credential ${idx + 1} year`}
            />
          </div>
          <FieldInput
            value={item.issuer ?? ""}
            onChange={(v) => update(item.id, { issuer: v })}
            placeholder="Issuing body (optional) — e.g. ISO, Google, NASSCOM"
            label={`Credential ${idx + 1} issuer`}
          />
          <FieldInput
            value={item.description ?? ""}
            onChange={(v) => update(item.id, { description: v })}
            placeholder="Brief description (optional)"
            label={`Credential ${idx + 1} description`}
          />
        </ItemRow>
      ))}
      <AddButton onClick={add} label="Add Credential" />
      {items.length === 0 && (
        <p className="text-xs text-muted-foreground">
          Add certifications, awards, memberships, or accreditations that your business holds.
        </p>
      )}
    </div>
  );
}

// ─── Industries served editor ─────────────────────────────────

const INDUSTRIES_LIST = INDUSTRY_OPTIONS.filter(
  (o) => o.value !== "ai-decide" && o.value !== "other",
);

function IndustriesServedEditor({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (v: string[]) => void;
}) {
  const [customValue, setCustomValue] = useState("");

  const toggle = (label: string) => {
    const next = selected.includes(label)
      ? selected.filter((s) => s !== label)
      : [...selected, label];
    onChange(next);
  };

  const addCustom = () => {
    const trimmed = customValue.trim();
    if (!trimmed || selected.includes(trimmed)) return;
    onChange([...selected, trimmed]);
    setCustomValue("");
  };

  const remove = (label: string) => onChange(selected.filter((s) => s !== label));

  return (
    <div className="flex flex-col gap-4">
      {/* Preset chips */}
      <div className="flex flex-wrap gap-2">
        {INDUSTRIES_LIST.map((opt) => {
          const label = opt.label;
          const active = selected.includes(label);
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => toggle(label)}
              aria-pressed={active}
              className={cn(
                "rounded-xl border px-3.5 py-2 text-sm font-medium transition-all",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                active
                  ? "border-primary/60 bg-primary/10 text-primary shadow-sm"
                  : "border-border bg-background text-foreground hover:border-primary/30 hover:bg-muted/40",
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* Custom industry input */}
      <div className="flex gap-2">
        <input
          type="text"
          value={customValue}
          onChange={(e) => setCustomValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addCustom();
            }
          }}
          placeholder="Add a custom industry — e.g. Medical Devices"
          aria-label="Custom industry"
          className="flex-1 rounded-xl border border-border bg-muted/30 px-3 py-2 text-sm placeholder:text-muted-foreground/60 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
        />
        <button
          type="button"
          onClick={addCustom}
          disabled={!customValue.trim()}
          className="flex items-center gap-1.5 rounded-xl border border-dashed border-primary/40 px-3 py-2 text-sm font-medium text-primary hover:bg-primary/5 disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Add
        </button>
      </div>

      {/* Selected pills with remove */}
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selected.map((label) => (
            <span
              key={label}
              className="flex items-center gap-1.5 rounded-xl border border-primary/40 bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary"
            >
              {label}
              <button
                type="button"
                onClick={() => remove(label)}
                aria-label={`Remove ${label}`}
                className="ml-0.5 rounded-sm text-primary/60 hover:text-primary focus:outline-none"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}

      {selected.length === 0 && (
        <p className="text-xs text-muted-foreground">
          Select the industries you serve so your card can show relevant sectors.
        </p>
      )}
    </div>
  );
}

// ─── Key strengths editor ─────────────────────────────────────

function KeyStrengthsEditor({
  items,
  onChange,
}: {
  items: KeyStrengthItem[];
  onChange: (v: KeyStrengthItem[]) => void;
}) {
  const add = () => onChange([...items, { id: generateId(), title: "", body: "" }]);
  const remove = (id: string) => onChange(items.filter((i) => i.id !== id));
  const update = (id: string, patch: Partial<KeyStrengthItem>) =>
    onChange(items.map((i) => (i.id === id ? { ...i, ...patch } : i)));

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, idx) => (
        <ItemRow key={item.id} index={idx} onRemove={() => remove(item.id)}>
          <FieldInput
            value={item.title}
            onChange={(v) => update(item.id, { title: v })}
            placeholder="e.g. Fast Response, Transparent Pricing, 24/7 Support"
            label={`Strength ${idx + 1} title`}
          />
          <FieldTextarea
            value={item.body ?? ""}
            onChange={(v) => update(item.id, { body: v })}
            placeholder="One sentence explanation (optional)"
            label={`Strength ${idx + 1} description`}
          />
        </ItemRow>
      ))}
      <AddButton onClick={add} label="Add Strength" />
      {items.length === 0 && (
        <p className="text-xs text-muted-foreground">
          Tell visitors why they should choose you — these appear in the &quot;Why Choose Us&quot;
          section.
        </p>
      )}
    </div>
  );
}

// ─── Add button ───────────────────────────────────────────────

function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 self-start rounded-xl border border-dashed border-primary/40 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
    >
      <Plus className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}

// ─── Determine which conditional editors to show ─────────────

function needsEditor(selectedSections: string[], sectionId: string): boolean {
  return selectedSections.includes(sectionId);
}

// ─── Main Component ───────────────────────────────────────────

export function Step3Content({
  data,
  errors,
  onChange,
  industriesServed = [],
  onIndustriesServedChange,
}: Step3ContentProps) {
  const { selectedSections, letAIRecommendSections, features } = data;

  const toggleSection = (id: string) => {
    const next = selectedSections.includes(id)
      ? selectedSections.filter((s) => s !== id)
      : [...selectedSections, id];
    onChange({ selectedSections: next });
  };

  const toggleFeature = (key: keyof AIOnboardingData["content"]["features"]) => {
    onChange({ features: { ...features, [key]: !features[key] } });
  };

  return (
    <div className="flex flex-col gap-8">
      {/* ── Sections ─────────────────────────────────────── */}
      <section aria-labelledby="s3-sections">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h3
              id="s3-sections"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
            >
              <LayoutGrid className="size-3.5" aria-hidden="true" />
              Card Sections
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Choose what your card should contain, or let AI recommend.
            </p>
          </div>
        </div>

        {/* Let AI Recommend toggle */}
        <button
          type="button"
          onClick={() => onChange({ letAIRecommendSections: !letAIRecommendSections })}
          aria-pressed={letAIRecommendSections}
          className={cn(
            "mb-4 flex w-full items-center gap-3 rounded-2xl border px-4 py-3.5 text-left text-sm font-medium transition-all",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
            letAIRecommendSections
              ? "border-primary/50 bg-primary/10 text-primary"
              : "border-border bg-background text-foreground hover:border-primary/30",
          )}
        >
          <Sparkles
            className={cn(
              "size-4 shrink-0 transition-colors",
              letAIRecommendSections ? "text-primary" : "text-muted-foreground",
            )}
            aria-hidden="true"
          />
          <span>
            <span className="font-semibold">Let VynkCard AI recommend sections</span>
            <span className="ml-2 text-xs opacity-70">
              {letAIRecommendSections
                ? "Enabled — AI will analyse your business and pick the right sections"
                : "Disabled — you can pick sections manually below"}
            </span>
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "ml-auto flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
              letAIRecommendSections ? "border-primary bg-primary" : "border-muted-foreground/40",
            )}
          >
            {letAIRecommendSections && (
              <span className="block size-2 rounded-full bg-primary-foreground" />
            )}
          </span>
        </button>

        {/* Manual section picker */}
        <div className="flex flex-wrap gap-2">
          {AVAILABLE_SECTIONS.map((sec) => (
            <SectionChip
              key={sec.id}
              label={sec.label}
              selected={selectedSections.includes(sec.id)}
              onToggle={() => toggleSection(sec.id)}
            />
          ))}
        </div>

        {errors.selectedSections && (
          <p role="alert" className="mt-2 text-xs font-medium text-destructive">
            {errors.selectedSections}
          </p>
        )}
      </section>

      {/* ── Conditional Content Editors ─────────────────── */}
      {(needsEditor(selectedSections, "services") ||
        needsEditor(selectedSections, "products") ||
        needsEditor(selectedSections, "portfolio") ||
        needsEditor(selectedSections, "testimonials") ||
        needsEditor(selectedSections, "downloads")) && (
        <section aria-labelledby="s3-content-editors">
          <h3
            id="s3-content-editors"
            className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
          >
            Add Your Content
          </h3>

          <div className="flex flex-col gap-3">
            {needsEditor(selectedSections, "services") && (
              <CollapsibleEditor
                title="Services"
                icon={<Briefcase className="size-4" />}
                count={data.services.length}
              >
                <ServicesEditor items={data.services} onChange={(v) => onChange({ services: v })} />
              </CollapsibleEditor>
            )}

            {needsEditor(selectedSections, "products") && (
              <CollapsibleEditor
                title="Products"
                icon={<ShoppingBag className="size-4" />}
                count={data.products.length}
              >
                <ProductsEditor items={data.products} onChange={(v) => onChange({ products: v })} />
              </CollapsibleEditor>
            )}

            {needsEditor(selectedSections, "portfolio") && (
              <CollapsibleEditor
                title="Portfolio / Projects"
                icon={<FolderOpen className="size-4" />}
                count={data.portfolio.length}
              >
                <PortfolioEditor
                  items={data.portfolio}
                  onChange={(v) => onChange({ portfolio: v })}
                />
              </CollapsibleEditor>
            )}

            {needsEditor(selectedSections, "testimonials") && (
              <CollapsibleEditor
                title="Testimonials"
                icon={<Star className="size-4" />}
                count={data.testimonials.length}
              >
                <TestimonialsEditor
                  items={data.testimonials}
                  onChange={(v) => onChange({ testimonials: v })}
                />
              </CollapsibleEditor>
            )}

            {needsEditor(selectedSections, "downloads") && (
              <CollapsibleEditor
                title="Downloads"
                icon={<Download className="size-4" />}
                count={data.downloads.length}
              >
                <DownloadsEditor
                  items={data.downloads}
                  onChange={(v) => onChange({ downloads: v })}
                />
              </CollapsibleEditor>
            )}
          </div>
        </section>
      )}

      {/* ── Features ──────────────────────────────────────── */}
      <section aria-labelledby="s3-features">
        <h3
          id="s3-features"
          className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <Zap className="size-3.5" aria-hidden="true" />
          Features
        </h3>
        <p className="mb-4 text-xs text-muted-foreground">
          Select the interactive features you want on your card.
        </p>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {AVAILABLE_FEATURES.map((feat) => {
            const key = feat.id as keyof AIOnboardingData["content"]["features"];
            return (
              <FeatureCard
                key={feat.id}
                label={feat.label}
                active={features[key]}
                onToggle={() => toggleFeature(key)}
              />
            );
          })}
        </div>
      </section>

      {/* ── Rich Business Data ─────────────────────────── */}
      <section aria-labelledby="s3-rich-data">
        <h3
          id="s3-rich-data"
          className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <LayoutList className="size-3.5" aria-hidden="true" />
          Business Highlights
        </h3>
        <p className="mb-4 text-xs text-muted-foreground">
          Add facts about your business — these appear as dedicated card sections.
        </p>

        <div className="flex flex-col gap-3">
          {/* Stats */}
          <CollapsibleEditor
            title="Statistics"
            icon={<BarChart2 className="size-4" />}
            count={data.stats.length}
          >
            <StatsEditor items={data.stats} onChange={(v) => onChange({ stats: v })} />
          </CollapsibleEditor>

          {/* Credentials */}
          <CollapsibleEditor
            title="Credentials & Awards"
            icon={<Award className="size-4" />}
            count={data.credentials.length}
          >
            <CredentialsEditor
              items={data.credentials}
              onChange={(v) => onChange({ credentials: v })}
            />
          </CollapsibleEditor>

          {/* Industries Served */}
          <CollapsibleEditor
            title="Industries Served"
            icon={<LayoutGrid className="size-4" />}
            count={industriesServed.length}
          >
            <IndustriesServedEditor
              selected={industriesServed}
              onChange={(v) => onIndustriesServedChange?.(v)}
            />
          </CollapsibleEditor>

          {/* Key Strengths / Why Choose Us */}
          <CollapsibleEditor
            title="Key Strengths"
            icon={<Sparkles className="size-4" />}
            count={data.keyStrengths.length}
          >
            <KeyStrengthsEditor
              items={data.keyStrengths}
              onChange={(v) => onChange({ keyStrengths: v })}
            />
          </CollapsibleEditor>
        </div>
      </section>
    </div>
  );
}
