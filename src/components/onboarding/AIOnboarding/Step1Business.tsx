// ============================================================
// VynkCard AI Onboarding — Step 1: Business
// ============================================================

import { type ChangeEvent, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  Sparkles,
  Building2,
  User,
  Briefcase,
  Clock,
  Target,
  Heart,
  Eye,
  FileText,
  Upload,
  X,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { INDUSTRY_OPTIONS } from "./constants";
import {
  BUSINESS_DESCRIPTION_MAX_LENGTH,
  type AIOnboardingData,
  type StepValidationErrors,
} from "./types";
import { Button } from "@/components/ui/button";
import { uploadAssetFn } from "@/lib/asset.functions";

const PRIMARY_ASSET_MAX_BYTES = 5 * 1024 * 1024;
const PRIMARY_ASSET_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "application/pdf"]);

function formatFileSize(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(bytes >= 1024 * 1024 ? 1 : 2)} MB`;
}

interface Step1BusinessProps {
  data: AIOnboardingData["business"];
  errors: StepValidationErrors;
  onChange: (updated: Partial<AIOnboardingData["business"]>) => void;
}

// ─── Field Wrapper ────────────────────────────────────────────

function Field({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {label}
        {required && (
          <span className="ml-1 text-destructive" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

// ─── Input Primitive ─────────────────────────────────────────

function StyledInput({
  id,
  value,
  onChange,
  placeholder,
  type = "text",
  hasError,
  icon,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  hasError?: boolean;
  icon?: React.ReactNode;
}) {
  return (
    <div className="relative">
      {icon && (
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          {icon}
        </span>
      )}
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full rounded-xl border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60",
          "transition-colors focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-ring",
          icon && "pl-9",
          hasError ? "border-destructive/60 focus:ring-destructive/30" : "border-border",
        )}
        aria-invalid={hasError ? "true" : undefined}
      />
    </div>
  );
}

// ─── Industry Selector ───────────────────────────────────────

function IndustrySelector({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {INDUSTRY_OPTIONS.map((opt) => {
        const selected = value === opt.value;
        const isAI = opt.value === "ai-decide";
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(selected ? "" : opt.value)}
            className={cn(
              "rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-all",
              "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
              selected
                ? isAI
                  ? "border-primary/60 bg-primary/10 text-primary shadow-sm"
                  : "border-primary/60 bg-primary/10 text-primary shadow-sm"
                : "border-border bg-background text-foreground hover:border-primary/30 hover:bg-muted/40",
              isAI && !selected && "border-dashed border-primary/30 text-muted-foreground",
            )}
            aria-pressed={selected}
          >
            {isAI ? (
              <span className="flex items-center gap-1.5">
                <Sparkles className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                {opt.label}
              </span>
            ) : (
              opt.label
            )}
          </button>
        );
      })}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────

export function Step1Business({ data, errors, onChange }: Step1BusinessProps) {
  const showCustomIndustry = data.industry === "other";
  const inputRef = useRef<HTMLInputElement>(null);
  const [assetError, setAssetError] = useState<string | null>(null);
  const [uploadWarning, setUploadWarning] = useState<string | null>(null);

  const doUpload = useServerFn(uploadAssetFn);

  /**
   * Read a File into a base64 data URL.
   * Returns null if the FileReader fails.
   */
  const readAsDataUrl = (file: File): Promise<string | null> =>
    new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : null);
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });

  const selectAsset = async (file?: File) => {
    if (!file) return;
    setAssetError(null);
    setUploadWarning(null);

    // ── Client-side validation ────────────────────────────
    if (!PRIMARY_ASSET_TYPES.has(file.type)) {
      setAssetError("Please upload a PNG, JPG, JPEG, WebP or PDF file.");
      return;
    }
    if (file.size > PRIMARY_ASSET_MAX_BYTES) {
      setAssetError("File size must be 5 MB or less.");
      return;
    }

    if (file.type !== "application/pdf") {
      // Create blob URL for instant preview while upload proceeds
      const imageUrl = URL.createObjectURL(file);
      const image = new Image();
      image.src = imageUrl;
      const imageLoaded = await new Promise<boolean>((resolve) => {
        image.onload = () => resolve(true);
        image.onerror = () => resolve(false);
      });
      if (!imageLoaded) {
        URL.revokeObjectURL(imageUrl);
        setAssetError("Please upload a valid PNG, JPG, JPEG, or WebP image.");
        return;
      }
      if (image.width < 200 || image.height < 200) {
        URL.revokeObjectURL(imageUrl);
        setAssetError("Image should be at least 200 × 200 pixels.");
        return;
      }
      if (image.width > 3000 || image.height > 3000) {
        URL.revokeObjectURL(imageUrl);
        setAssetError("Image dimensions must not exceed 3000 × 3000 pixels.");
        return;
      }

      // Revoke the previous blob URL if one exists
      if (data.primaryAsset?.previewUrl) URL.revokeObjectURL(data.primaryAsset.previewUrl);

      // Set state immediately with the blob preview so the UX feels instant.
      // uploading: true shows a spinner; durableUrl is absent until upload finishes.
      const localId = `local_${Date.now().toString(36)}`;
      onChange({
        primaryAsset: {
          assetId: localId,
          fileName: file.name,
          fileType: file.type as "image/png" | "image/jpeg" | "image/webp",
          fileSize: file.size,
          previewUrl: imageUrl,
          uploading: true,
        },
      });

      // ── Background upload ────────────────────────────────
      // Read the file bytes as base64 before the File reference can become stale.
      const dataUrl = await readAsDataUrl(file);
      if (!dataUrl) {
        // Reading failed — keep blob preview, mark upload done (no durable URL)
        onChange({
          primaryAsset: {
            assetId: localId,
            fileName: file.name,
            fileType: file.type as "image/png" | "image/jpeg" | "image/webp",
            fileSize: file.size,
            previewUrl: imageUrl,
            uploading: false,
          },
        });
        setUploadWarning("Image preview is available but could not be saved durably.");
        return;
      }

      try {
        const result = await doUpload({
          data: {
            dataUrl,
            contentType: file.type as "image/png" | "image/jpeg" | "image/webp",
            fileName: file.name,
            alt: data.name ? `${data.name} logo` : file.name,
            assetType: "logo",
          },
        });

        if (result.success) {
          // Replace the local blob URL in state with the durable server URL.
          // We keep previewUrl for this session's instant rendering;
          // CardConfigBuilder will use durableUrl as the canonical URL.
          onChange({
            primaryAsset: {
              assetId: String(result.assetId),
              fileName: file.name,
              fileType: file.type as "image/png" | "image/jpeg" | "image/webp",
              fileSize: file.size,
              previewUrl: imageUrl, // keep for this session's instant preview
              durableUrl: result.url, // /api/asset/:id — survives refresh
              uploading: false,
            },
          });
        } else {
          // Upload failed — keep blob preview usable for this session
          onChange({
            primaryAsset: {
              assetId: localId,
              fileName: file.name,
              fileType: file.type as "image/png" | "image/jpeg" | "image/webp",
              fileSize: file.size,
              previewUrl: imageUrl,
              uploading: false,
            },
          });
          setUploadWarning(result.message);
        }
      } catch {
        onChange({
          primaryAsset: {
            assetId: localId,
            fileName: file.name,
            fileType: file.type as "image/png" | "image/jpeg" | "image/webp",
            fileSize: file.size,
            previewUrl: imageUrl,
            uploading: false,
          },
        });
        setUploadWarning("Image upload failed. The preview is available for this session only.");
      }

      return;
    }

    // ── PDF handling (no image preview) ──────────────────
    if (data.primaryAsset?.previewUrl) URL.revokeObjectURL(data.primaryAsset.previewUrl);
    onChange({
      primaryAsset: {
        assetId: `local_${Date.now().toString(36)}`,
        fileName: file.name,
        fileType: "application/pdf",
        fileSize: file.size,
      },
    });
  };

  return (
    <div className="flex flex-col gap-8">
      {/* Section: Business Identity */}
      <section aria-labelledby="s1-business-identity">
        <h3
          id="s1-business-identity"
          className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <Building2 className="size-3.5" aria-hidden="true" />
          Business Identity
        </h3>

        <div className="flex flex-col gap-5">
          {/* Business Name */}
          <Field label="Business / Brand Name" htmlFor="s1-name" required error={errors.name}>
            <StyledInput
              id="s1-name"
              value={data.name}
              onChange={(v) => onChange({ name: v })}
              placeholder="e.g. Dr. Alpesh Kavad Chiropractic, Sunrise Café, Spark Agency"
              hasError={!!errors.name}
              icon={<Building2 className="size-4" aria-hidden="true" />}
            />
          </Field>

          {/* Business Description — the hero field */}
          <Field
            label="Describe Your Business"
            htmlFor="s1-description"
            required
            error={errors.description}
            hint="Describe your business naturally. VynkCard AI will understand your business and recommend the right card structure."
          >
            <div className="relative">
              <textarea
                id="s1-description"
                value={data.description}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  onChange({
                    description: e.target.value.slice(0, BUSINESS_DESCRIPTION_MAX_LENGTH),
                  })
                }
                maxLength={BUSINESS_DESCRIPTION_MAX_LENGTH}
                rows={5}
                placeholder={`e.g. "I'm Dr. Alpesh Kavad, a chiropractor in Vadodara. I help people recover from back pain, neck pain and posture-related problems through personalized chiropractic care."`}
                className={cn(
                  "w-full resize-none rounded-xl border bg-background px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60",
                  "transition-colors focus:outline-none focus:ring-2 focus:ring-ring/40 focus:border-ring",
                  errors.description
                    ? "border-destructive/60 focus:ring-destructive/30"
                    : "border-border",
                )}
                aria-invalid={errors.description ? "true" : undefined}
                aria-describedby="s1-description-count"
              />
            </div>
            <p
              id="s1-description-count"
              className={cn(
                "text-right text-xs text-muted-foreground",
                data.description.length === BUSINESS_DESCRIPTION_MAX_LENGTH && "text-primary",
              )}
            >
              {data.description.length} / {BUSINESS_DESCRIPTION_MAX_LENGTH}
            </p>
          </Field>
        </div>
      </section>

      {/* Section: About the Person */}
      <section aria-labelledby="s1-person">
        <h3
          id="s1-person"
          className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <User className="size-3.5" aria-hidden="true" />
          About You{" "}
          <span className="normal-case font-normal tracking-normal text-muted-foreground/60">
            (optional)
          </span>
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Owner / Person Name" htmlFor="s1-owner">
            <StyledInput
              id="s1-owner"
              value={data.owner ?? ""}
              onChange={(v) => onChange({ owner: v })}
              placeholder="e.g. Dr. Alpesh Kavad"
              icon={<User className="size-4" aria-hidden="true" />}
            />
          </Field>

          <Field label="Designation / Role" htmlFor="s1-designation">
            <StyledInput
              id="s1-designation"
              value={data.designation ?? ""}
              onChange={(v) => onChange({ designation: v })}
              placeholder="e.g. Founder & CEO, Lead Chiropractor"
              icon={<Briefcase className="size-4" aria-hidden="true" />}
            />
          </Field>
        </div>
      </section>

      {/* Section: Business Details */}
      <section aria-labelledby="s1-details">
        <h3
          id="s1-details"
          className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <Briefcase className="size-3.5" aria-hidden="true" />
          Business Details{" "}
          <span className="normal-case font-normal tracking-normal text-muted-foreground/60">
            (optional)
          </span>
        </h3>

        <div className="flex flex-col gap-5">
          {/* Industry */}
          <Field
            label="Industry"
            htmlFor="s1-industry"
            hint="Select your industry or let VynkCard AI decide based on your description."
          >
            <IndustrySelector
              value={data.industry ?? ""}
              onChange={(v) => onChange({ industry: v, customIndustry: undefined })}
            />
          </Field>

          {/* Custom industry input */}
          {showCustomIndustry && (
            <Field label="Specify Your Industry" htmlFor="s1-custom-industry">
              <StyledInput
                id="s1-custom-industry"
                value={data.customIndustry ?? ""}
                onChange={(v) => onChange({ customIndustry: v })}
                placeholder="e.g. Ayurvedic Medicine, Interior Design, Event Management"
              />
            </Field>
          )}

          {/* Years in business + Target audience */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field label="Years in Business" htmlFor="s1-years">
              <StyledInput
                id="s1-years"
                value={data.yearsInBusiness ?? ""}
                onChange={(v) => onChange({ yearsInBusiness: v })}
                placeholder="e.g. 5 years, Since 2018"
                icon={<Clock className="size-4" aria-hidden="true" />}
              />
            </Field>

            <Field label="Target Audience" htmlFor="s1-audience">
              <StyledInput
                id="s1-audience"
                value={data.targetAudience ?? ""}
                onChange={(v) => onChange({ targetAudience: v })}
                placeholder="e.g. Working professionals, Families, SMEs"
                icon={<Target className="size-4" aria-hidden="true" />}
              />
            </Field>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="s1-primary-asset" className="text-sm font-medium text-foreground">
              Upload Logo / Business Photo
            </label>
            <p className="text-xs text-muted-foreground">
              PNG, JPG/JPEG, WebP or PDF - Maximum 5 MB
            </p>
            {data.primaryAsset ? (
              <div className="flex items-center gap-3 rounded-xl border border-border bg-background p-3">
                {data.primaryAsset.previewUrl ? (
                  <div className="relative shrink-0">
                    <img
                      src={data.primaryAsset.previewUrl}
                      alt="Selected logo or business photo"
                      className="size-14 rounded-lg border border-border bg-muted object-contain"
                    />
                    {data.primaryAsset.uploading ? (
                      <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-background/70">
                        <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
                      </span>
                    ) : null}
                  </div>
                ) : (
                  <div className="flex size-14 items-center justify-center rounded-lg border border-border bg-muted text-primary">
                    <FileText className="size-5" aria-hidden="true" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{data.primaryAsset.fileName}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatFileSize(data.primaryAsset.fileSize)}
                  </p>
                  {data.primaryAsset.uploading ? (
                    <p className="mt-0.5 text-xs text-primary">Uploading…</p>
                  ) : data.primaryAsset.durableUrl ? (
                    <p className="mt-0.5 text-xs text-green-600 dark:text-green-400">✓ Saved</p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="shrink-0"
                  onClick={() => {
                    if (data.primaryAsset?.previewUrl)
                      URL.revokeObjectURL(data.primaryAsset.previewUrl);
                    onChange({ primaryAsset: undefined });
                    setAssetError(null);
                    setUploadWarning(null);
                  }}
                  aria-label="Remove selected logo or business photo"
                >
                  <X className="size-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="shrink-0 rounded-full"
                  onClick={() => inputRef.current?.click()}
                  disabled={data.primaryAsset.uploading}
                >
                  Replace
                </Button>
              </div>
            ) : (
              <button
                type="button"
                className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-border bg-background px-4 py-6 text-center transition-colors hover:border-primary/50 hover:bg-muted/30 focus-within:ring-2 focus-within:ring-ring/40"
                onClick={() => inputRef.current?.click()}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  void selectAsset(event.dataTransfer.files[0]);
                }}
              >
                <Upload className="size-5 text-primary" aria-hidden="true" />
                <span className="mt-2 text-sm font-medium">Upload file</span>
                <span className="mt-1 text-xs text-muted-foreground">
                  Upload your business logo or primary business image.
                </span>
              </button>
            )}
            <input
              ref={inputRef}
              id="s1-primary-asset"
              type="file"
              accept="image/png,image/jpeg,application/pdf"
              className="sr-only"
              aria-label="Upload logo or business photo"
              onChange={(event) => {
                void selectAsset(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            {assetError ? (
              <p role="alert" className="text-xs font-medium text-destructive">
                {assetError}
              </p>
            ) : null}
            {uploadWarning ? (
              <p role="status" className="text-xs text-amber-600 dark:text-amber-400">
                {uploadWarning}
              </p>
            ) : null}
          </div>

          {/* Mission */}
          <Field label="Mission" htmlFor="s1-mission">
            <textarea
              id="s1-mission"
              value={data.mission ?? ""}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                onChange({ mission: e.target.value })
              }
              rows={2}
              placeholder="e.g. To help every patient live pain-free through expert chiropractic care."
              className="w-full resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </Field>

          {/* Vision */}
          <Field label="Vision" htmlFor="s1-vision">
            <textarea
              id="s1-vision"
              value={data.vision ?? ""}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                onChange({ vision: e.target.value })
              }
              rows={2}
              placeholder="e.g. To be the most trusted wellness destination in Vadodara."
              className="w-full resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </Field>
        </div>
      </section>
    </div>
  );
}
