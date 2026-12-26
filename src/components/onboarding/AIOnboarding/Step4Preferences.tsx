// ============================================================
// VynkCard AI Onboarding — Step 4: Preferences & Requirements
// ============================================================

import { useState } from "react";
import {
  Check,
  Palette,
  Type,
  LinkIcon,
  Plus,
  Trash2,
  Sparkles,
  MessageSquare,
  Loader2,
} from "lucide-react";
import { CARD_COLOR_THEMES } from "@/lib/card-color-themes";
import { cn } from "@/lib/utils";
import { DESIGN_STYLES, TONE_OPTIONS, PRESET_BRAND_COLORS } from "./constants";
import type { AIOnboardingData, StepValidationErrors } from "./types";

interface Step4PreferencesProps {
  data: AIOnboardingData["preferences"];
  errors: StepValidationErrors;
  onChange: (updated: Partial<AIOnboardingData["preferences"]>) => void;
  onAIDecide?: (
    target: "designStyle" | "tone",
  ) => Promise<{ success: true; decision: string } | { success: false; message: string }>;
}

// ─── Choice chip ─────────────────────────────────────────────

function ChoiceChip({
  label,
  value,
  selected,
  onSelect,
  isAI,
}: {
  label: string;
  value: string;
  selected: boolean;
  onSelect: () => void;
  isAI?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "rounded-xl border px-4 py-2.5 text-sm font-medium transition-all",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        selected
          ? "border-primary/60 bg-primary/10 text-primary shadow-sm"
          : isAI
            ? "border-dashed border-primary/30 bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
            : "border-border bg-background text-foreground hover:border-primary/30 hover:bg-muted/40",
      )}
    >
      {isAI ? (
        <span className="flex items-center gap-1.5">
          <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          {label}
        </span>
      ) : (
        label
      )}
    </button>
  );
}

// ─── Color swatch ────────────────────────────────────────────

function ColorSwatch({
  color,
  selected,
  onToggle,
}: {
  color: string;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={selected}
      aria-label={`Color ${color}${selected ? " (selected)" : ""}`}
      className={cn(
        "size-9 rounded-xl border-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        selected
          ? "scale-110 border-primary shadow-md ring-2 ring-primary/30"
          : "border-border hover:scale-105 hover:border-primary/40",
      )}
      style={{ backgroundColor: color }}
    />
  );
}

// ─── Custom color input ───────────────────────────────────────

function CustomColorInput({ onAdd }: { onAdd: (color: string) => void }) {
  const [val, setVal] = useState("#");

  const submit = () => {
    const trimmed = val.trim();
    if (trimmed.length >= 4) {
      onAdd(trimmed);
      setVal("#");
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div
        aria-hidden="true"
        className="size-9 shrink-0 rounded-xl border border-border"
        style={{ backgroundColor: val.length >= 4 ? val : "transparent" }}
      />
      <input
        type="text"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        placeholder="#1a1a2e or rgb(…)"
        maxLength={25}
        className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm placeholder:text-muted-foreground/60 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
        aria-label="Custom brand color"
        onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), submit())}
      />
      <button
        type="button"
        onClick={submit}
        className="shrink-0 rounded-xl border border-dashed border-primary/40 px-3 py-2 text-sm font-medium text-primary hover:bg-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        Add
      </button>
    </div>
  );
}

// ─── Reference URL list ───────────────────────────────────────

function ReferenceUrlList({ urls, onChange }: { urls: string[]; onChange: (v: string[]) => void }) {
  const add = () => onChange([...urls, ""]);
  const remove = (idx: number) => onChange(urls.filter((_, i) => i !== idx));
  const update = (idx: number, val: string) => onChange(urls.map((u, i) => (i === idx ? val : u)));

  return (
    <div className="flex flex-col gap-2.5">
      {urls.map((url, idx) => (
        <div key={idx} className="flex items-center gap-2">
          <span className="text-muted-foreground" aria-hidden="true">
            <LinkIcon className="size-4" />
          </span>
          <input
            type="url"
            value={url}
            onChange={(e) => update(idx, e.target.value)}
            placeholder="https://example.com"
            aria-label={`Reference URL ${idx + 1}`}
            className="flex-1 rounded-xl border border-border bg-background px-3 py-2.5 text-sm placeholder:text-muted-foreground/60 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
          <button
            type="button"
            onClick={() => remove(idx)}
            aria-label={`Remove reference URL ${idx + 1}`}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:text-destructive focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={add}
        className="flex items-center gap-2 self-start rounded-xl border border-dashed border-primary/40 px-4 py-2 text-sm font-medium text-primary hover:bg-primary/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <Plus className="size-4" aria-hidden="true" />
        Add reference
      </button>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────

export function Step4Preferences({
  data,
  errors: _errors,
  onChange,
  onAIDecide,
}: Step4PreferencesProps) {
  const [aiTarget, setAiTarget] = useState<"designStyle" | "tone" | null>(null);
  const [aiSelected, setAiSelected] = useState<"designStyle" | "tone" | null>(null);
  const [aiError, setAiError] = useState<string | null>(null);

  const decideWithAI = async (target: "designStyle" | "tone") => {
    if (!onAIDecide || aiTarget) return;
    setAiTarget(target);
    setAiError(null);
    const result = await onAIDecide(target);
    setAiTarget(null);

    if (!result.success) {
      setAiError(result.message);
      return;
    }

    onChange({ [target]: result.decision });
    setAiSelected(target);
  };
  const toggleColor = (color: string) => {
    const current = data.brandColors;
    const next = current.includes(color) ? current.filter((c) => c !== color) : [...current, color];
    onChange({ brandColors: next, colorTheme: undefined });
  };

  const addCustomColor = (color: string) => {
    if (!data.brandColors.includes(color)) {
      onChange({ brandColors: [...data.brandColors, color], colorTheme: undefined });
    }
  };

  return (
    <div className="flex flex-col gap-8">
      {/* ── AI reassurance ─────────────────────────────── */}
      <div className="flex items-start gap-3 rounded-2xl border border-dashed border-primary/30 bg-primary/5 px-4 py-4">
        <Sparkles className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">Not sure what design you want?</span> No
          problem. VynkCard AI can recommend the design, sections and experience for you — just
          select <span className="font-medium text-primary">Let AI Decide</span> below or leave any
          preference blank.
        </p>
      </div>

      {/* ── Brand Colors ──────────────────────────────── */}
      <section aria-labelledby="s4-themes">
        <h3
          id="s4-themes"
          className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <Palette className="size-3.5" aria-hidden="true" />
          Default Themes
        </h3>
        <p className="mb-4 text-xs text-muted-foreground">
          Choose a ready-made color system for your card.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {CARD_COLOR_THEMES.map((theme) => {
            const selected = data.colorTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onChange({ colorTheme: theme.id, brandColors: [...theme.colors] })}
                aria-pressed={selected}
                className={cn(
                  "relative rounded-xl border p-3 text-left transition focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                  selected
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border hover:border-primary/40",
                )}
                style={{
                  backgroundColor: theme.background,
                  color: theme.text,
                  borderColor: selected ? theme.colors[0] : theme.border,
                }}
              >
                {selected ? (
                  <Check
                    className="absolute right-3 top-3 size-4"
                    style={{ color: theme.colors[0] }}
                  />
                ) : null}
                <span className="block text-sm font-semibold">{theme.name}</span>
                <span className="mt-3 flex gap-1.5" aria-hidden="true">
                  {[theme.background, ...theme.colors].map((color) => (
                    <span
                      key={color}
                      className="size-5 rounded-full border border-black/10"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="s4-colors">
        <h3
          id="s4-colors"
          className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <Palette className="size-3.5" aria-hidden="true" />
          Custom Brand Colors{" "}
          <span className="normal-case font-normal tracking-normal text-muted-foreground/60">
            (optional)
          </span>
        </h3>
        <p className="mb-4 text-xs text-muted-foreground">
          Pick your brand colors or leave blank and let AI choose.
        </p>

        {/* Presets */}
        <div className="mb-3 flex flex-wrap gap-2">
          {PRESET_BRAND_COLORS.map((color) => (
            <ColorSwatch
              key={color}
              color={color}
              selected={data.brandColors.includes(color)}
              onToggle={() => toggleColor(color)}
            />
          ))}
        </div>

        {/* Custom */}
        <CustomColorInput onAdd={addCustomColor} />

        {/* Selected colors summary */}
        {data.brandColors.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground">Selected:</span>
            {data.brandColors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => toggleColor(c)}
                aria-label={`Remove color ${c}`}
                className="flex items-center gap-1.5 rounded-full border border-border bg-background px-2.5 py-1 text-xs font-medium text-foreground hover:border-destructive/50 hover:text-destructive"
              >
                <span
                  aria-hidden="true"
                  className="size-3 rounded-full border border-white/20"
                  style={{ backgroundColor: c }}
                />
                {c}
                <span aria-hidden="true" className="text-muted-foreground">
                  ×
                </span>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* ── Design Style ──────────────────────────────── */}
      <section aria-labelledby="s4-style">
        <h3
          id="s4-style"
          className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <Type className="size-3.5" aria-hidden="true" />
          Design Style{" "}
          <span className="normal-case font-normal tracking-normal text-muted-foreground/60">
            (optional)
          </span>
        </h3>
        <p className="mb-4 text-xs text-muted-foreground">What should your card feel like?</p>

        <div className="flex flex-wrap gap-2">
          {DESIGN_STYLES.filter((style) => style.value !== "ai-decide").map((style) => (
            <ChoiceChip
              key={style.value}
              label={style.label}
              value={style.value}
              selected={data.designStyle === style.value}
              onSelect={() => {
                setAiSelected(null);
                onChange({
                  designStyle: data.designStyle === style.value ? undefined : style.value,
                });
              }}
            />
          ))}
        </div>
        <div className="my-3 border-t border-dashed border-primary/25" />
        <button
          type="button"
          onClick={() => void decideWithAI("designStyle")}
          disabled={aiTarget !== null}
          aria-label="Let AI decide the design style"
          className="inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary shadow-sm transition hover:bg-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {aiTarget === "designStyle" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          {aiTarget === "designStyle" ? "AI is deciding..." : "Let AI Decide"}
        </button>
        {aiSelected === "designStyle" && data.designStyle ? (
          <p className="mt-2 text-xs font-medium text-primary">AI selected {data.designStyle}.</p>
        ) : null}
      </section>

      {/* ── Tone of Voice ─────────────────────────────── */}
      <section aria-labelledby="s4-tone">
        <h3
          id="s4-tone"
          className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <MessageSquare className="size-3.5" aria-hidden="true" />
          Tone of Voice{" "}
          <span className="normal-case font-normal tracking-normal text-muted-foreground/60">
            (optional)
          </span>
        </h3>
        <p className="mb-4 text-xs text-muted-foreground">
          How should your card communicate with visitors?
        </p>

        <div className="flex flex-wrap gap-2">
          {TONE_OPTIONS.filter((tone) => tone.value !== "ai-decide").map((tone) => (
            <ChoiceChip
              key={tone.value}
              label={tone.label}
              value={tone.value}
              selected={data.tone === tone.value}
              onSelect={() => {
                setAiSelected(null);
                onChange({ tone: data.tone === tone.value ? undefined : tone.value });
              }}
            />
          ))}
        </div>
        <div className="my-3 border-t border-dashed border-primary/25" />
        <button
          type="button"
          onClick={() => void decideWithAI("tone")}
          disabled={aiTarget !== null}
          aria-label="Let AI decide the tone of voice"
          className="inline-flex items-center gap-2 rounded-xl border border-primary/40 bg-primary/5 px-4 py-2.5 text-sm font-semibold text-primary shadow-sm transition hover:bg-primary/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {aiTarget === "tone" ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          {aiTarget === "tone" ? "AI is deciding..." : "Let AI Decide"}
        </button>
        {aiSelected === "tone" && data.tone ? (
          <p className="mt-2 text-xs font-medium text-primary">AI selected {data.tone}.</p>
        ) : null}
        {aiError ? <p className="mt-3 text-sm text-destructive">{aiError}</p> : null}
      </section>

      {/* ── Reference Cards / Websites ────────────────── */}
      <section aria-labelledby="s4-refs">
        <h3
          id="s4-refs"
          className="mb-1 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <LinkIcon className="size-3.5" aria-hidden="true" />
          Reference Cards / Websites{" "}
          <span className="normal-case font-normal tracking-normal text-muted-foreground/60">
            (optional)
          </span>
        </h3>
        <p className="mb-4 text-xs text-muted-foreground">
          Share links to cards, sites, or designs you like — as inspiration or competitor
          references.
        </p>

        <ReferenceUrlList
          urls={data.referenceUrls}
          onChange={(v) => onChange({ referenceUrls: v })}
        />
      </section>

      {/* ── Special Requirements ──────────────────────── */}
      <section aria-labelledby="s4-requirements">
        <h3
          id="s4-requirements"
          className="mb-1 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          Special Requirements{" "}
          <span className="normal-case font-normal tracking-normal text-muted-foreground/60">
            (optional)
          </span>
        </h3>
        <p className="mb-3 text-xs text-muted-foreground">
          Anything specific you want on your card.
        </p>

        <textarea
          id="s4-requirements"
          value={data.specialRequirements ?? ""}
          onChange={(e) => onChange({ specialRequirements: e.target.value })}
          rows={4}
          placeholder="Tell us anything specific you want on your card — brand colours, sections you need, buttons you want, design preferences, or anything else."
          className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
          aria-label="Special requirements"
        />
      </section>

      {/* ── Additional Notes ──────────────────────────── */}
      <section aria-labelledby="s4-notes">
        <h3
          id="s4-notes"
          className="mb-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          Additional Notes{" "}
          <span className="normal-case font-normal tracking-normal text-muted-foreground/60">
            (optional)
          </span>
        </h3>

        <textarea
          id="s4-notes"
          value={data.additionalNotes ?? ""}
          onChange={(e) => onChange({ additionalNotes: e.target.value })}
          rows={3}
          placeholder="Anything else you'd like us to know…"
          className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
          aria-label="Additional notes"
        />
      </section>
    </div>
  );
}
