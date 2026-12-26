// ============================================================
// VynkCard AI Onboarding — Step 2: Contact & Location
// ============================================================

import { useState, type ChangeEvent } from "react";
import {
  Phone,
  Mail,
  Globe,
  MapPin,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Map,
  Clock,
} from "lucide-react";
import {
  FaInstagram,
  FaFacebook,
  FaLinkedin,
  FaYoutube,
  FaTelegramPlane,
  FaPinterest,
} from "react-icons/fa";
import { FaXTwitter, FaThreads } from "react-icons/fa6";
import { cn } from "@/lib/utils";
import { SOCIAL_FIELDS } from "./constants";
import type {
  AIOnboardingData,
  DayHours,
  SocialMedia,
  StepValidationErrors,
  WorkingHours,
} from "./types";

interface Step2ContactProps {
  data: AIOnboardingData["contact"];
  errors: StepValidationErrors;
  onChange: (updated: Partial<AIOnboardingData["contact"]>) => void;
}

// ─── Social icon map ─────────────────────────────────────────

const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  instagram: <FaInstagram className="size-4" />,
  facebook: <FaFacebook className="size-4" />,
  linkedin: <FaLinkedin className="size-4" />,
  youtube: <FaYoutube className="size-4" />,
  x: <FaXTwitter className="size-4" />,
  pinterest: <FaPinterest className="size-4" />,
  threads: <FaThreads className="size-4" />,
  telegram: <FaTelegramPlane className="size-4" />,
};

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

// ─── Input with icon ─────────────────────────────────────────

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

// ─── Social Media Expandable Panel ───────────────────────────

function SocialPanel({
  social,
  onChange,
}: {
  social: SocialMedia;
  onChange: (updated: SocialMedia) => void;
}) {
  const [open, setOpen] = useState(false);

  // Count how many have values
  const filledCount = SOCIAL_FIELDS.filter(
    (f) => social[f.key] && (social[f.key] as string).trim().length > 0,
  ).length;

  return (
    <div className="rounded-2xl border border-border bg-muted/20">
      {/* Toggle header */}
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="flex w-full items-center justify-between px-4 py-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 rounded-2xl"
        aria-expanded={open}
        aria-controls="social-panel-content"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Globe className="size-4 text-muted-foreground" aria-hidden="true" />
          Social Media Profiles
          {filledCount > 0 && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
              {filledCount} added
            </span>
          )}
        </span>
        {open ? (
          <ChevronUp className="size-4 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
        )}
      </button>

      {/* Panel content */}
      {open && (
        <div
          id="social-panel-content"
          className="grid grid-cols-1 gap-4 border-t border-border px-4 pb-4 pt-4 sm:grid-cols-2"
        >
          {SOCIAL_FIELDS.map((field) => (
            <div key={field.key} className="flex flex-col gap-1.5">
              <label
                htmlFor={`s2-social-${field.key}`}
                className="flex items-center gap-2 text-sm font-medium text-foreground"
              >
                <span className="text-muted-foreground" aria-hidden="true">
                  {SOCIAL_ICONS[field.key]}
                </span>
                {field.label}
              </label>
              <input
                id={`s2-social-${field.key}`}
                type="url"
                value={(social[field.key] as string | undefined) ?? ""}
                onChange={(e) => onChange({ ...social, [field.key]: e.target.value })}
                placeholder={field.placeholder}
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Working Hours Panel ─────────────────────────────────────

const DAYS: { key: keyof Omit<WorkingHours, "note">; label: string }[] = [
  { key: "monday", label: "Mon" },
  { key: "tuesday", label: "Tue" },
  { key: "wednesday", label: "Wed" },
  { key: "thursday", label: "Thu" },
  { key: "friday", label: "Fri" },
  { key: "saturday", label: "Sat" },
  { key: "sunday", label: "Sun" },
];

const DEFAULT_DAY: DayHours = { closed: false, open: "09:00", close: "18:00" };

function WorkingHoursPanel({
  hours,
  onChange,
}: {
  hours?: WorkingHours;
  onChange: (wh: WorkingHours) => void;
}) {
  const [open, setOpen] = useState(false);
  const wh: WorkingHours = hours ?? {};

  const filledCount = DAYS.filter((d) => wh[d.key] !== undefined).length;

  const setDay = (key: keyof Omit<WorkingHours, "note">, val: DayHours | undefined) => {
    onChange({ ...wh, [key]: val });
  };

  const toggleDay = (key: keyof Omit<WorkingHours, "note">) => {
    if (wh[key]) {
      // remove the day entirely — means "not set / inherit default"
      const next = { ...wh };
      delete next[key];
      onChange(next);
    } else {
      setDay(key, { ...DEFAULT_DAY });
    }
  };

  const setClosed = (key: keyof Omit<WorkingHours, "note">, closed: boolean) => {
    const current = wh[key] ?? { ...DEFAULT_DAY };
    setDay(key, { ...current, closed });
  };

  const setTime = (key: keyof Omit<WorkingHours, "note">, field: "open" | "close", val: string) => {
    const current = wh[key] ?? { ...DEFAULT_DAY };
    setDay(key, { ...current, [field]: val });
  };

  return (
    <div className="rounded-2xl border border-border bg-muted/20">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-2xl px-4 py-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-foreground">
          <Clock className="size-4 text-muted-foreground" aria-hidden="true" />
          Working Hours
          {filledCount > 0 && (
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
              {filledCount} days set
            </span>
          )}
        </span>
        {open ? (
          <ChevronUp className="size-4 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div className="border-t border-border px-4 pb-4 pt-4">
          <p className="mb-3 text-xs text-muted-foreground">
            Enable days you are open. Leave a day off to mark it as not specified.
          </p>

          <div className="flex flex-col gap-2">
            {DAYS.map(({ key, label }) => {
              const day = wh[key];
              const isEnabled = day !== undefined;

              return (
                <div
                  key={key}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border px-3 py-2.5 transition-colors",
                    isEnabled ? "border-primary/30 bg-primary/5" : "border-border bg-background",
                  )}
                >
                  {/* Day toggle */}
                  <button
                    type="button"
                    onClick={() => toggleDay(key)}
                    aria-pressed={isEnabled}
                    aria-label={`${isEnabled ? "Disable" : "Enable"} ${label}`}
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold transition-colors",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                      isEnabled
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-muted/80",
                    )}
                  >
                    {label}
                  </button>

                  {isEnabled ? (
                    <>
                      {/* Closed toggle */}
                      <button
                        type="button"
                        onClick={() => setClosed(key, !day!.closed)}
                        aria-pressed={day!.closed}
                        className={cn(
                          "rounded-lg border px-2 py-1 text-xs font-medium transition-colors",
                          "focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
                          day!.closed
                            ? "border-destructive/40 bg-destructive/10 text-destructive"
                            : "border-border bg-background text-muted-foreground hover:border-primary/30",
                        )}
                      >
                        {day!.closed ? "Closed" : "Open"}
                      </button>

                      {/* Time range — hidden when closed */}
                      {!day!.closed && (
                        <>
                          <input
                            type="time"
                            value={day!.open ?? "09:00"}
                            onChange={(e) => setTime(key, "open", e.target.value)}
                            aria-label={`${label} opening time`}
                            className="w-24 rounded-lg border border-border bg-background px-2 py-1 text-xs text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
                          />
                          <span className="text-xs text-muted-foreground">to</span>
                          <input
                            type="time"
                            value={day!.close ?? "18:00"}
                            onChange={(e) => setTime(key, "close", e.target.value)}
                            aria-label={`${label} closing time`}
                            className="w-24 rounded-lg border border-border bg-background px-2 py-1 text-xs text-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
                          />
                        </>
                      )}
                    </>
                  ) : (
                    <span className="text-xs text-muted-foreground/50">Not set</span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Optional note */}
          <div className="mt-3">
            <label
              htmlFor="s2-hours-note"
              className="mb-1.5 block text-xs font-medium text-muted-foreground"
            >
              Additional note{" "}
              <span className="font-normal text-muted-foreground/60">(optional)</span>
            </label>
            <input
              id="s2-hours-note"
              type="text"
              value={wh.note ?? ""}
              onChange={(e) => onChange({ ...wh, note: e.target.value || undefined })}
              placeholder="e.g. Emergency calls available 24/7"
              className="w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────

export function Step2Contact({ data, errors, onChange }: Step2ContactProps) {
  return (
    <div className="flex flex-col gap-8">
      {/* Section: Contact Details */}
      <section aria-labelledby="s2-contact">
        <h3
          id="s2-contact"
          className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <Phone className="size-3.5" aria-hidden="true" />
          Contact Details
        </h3>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field label="Phone Number" htmlFor="s2-phone" error={errors.phone}>
            <StyledInput
              id="s2-phone"
              value={data.phone ?? ""}
              onChange={(v) => onChange({ phone: v })}
              placeholder="+91 98765 43210"
              type="tel"
              hasError={!!errors.phone}
              icon={<Phone className="size-4" aria-hidden="true" />}
            />
          </Field>

          <Field label="WhatsApp Number" htmlFor="s2-whatsapp">
            <StyledInput
              id="s2-whatsapp"
              value={data.whatsapp ?? ""}
              onChange={(v) => onChange({ whatsapp: v })}
              placeholder="+91 98765 43210"
              type="tel"
              icon={<MessageCircle className="size-4" aria-hidden="true" />}
            />
          </Field>

          <Field label="Email Address" htmlFor="s2-email" error={errors.email}>
            <StyledInput
              id="s2-email"
              value={data.email ?? ""}
              onChange={(v) => onChange({ email: v })}
              placeholder="hello@yourbusiness.com"
              type="email"
              hasError={!!errors.email}
              icon={<Mail className="size-4" aria-hidden="true" />}
            />
          </Field>

          <Field label="Website" htmlFor="s2-website">
            <StyledInput
              id="s2-website"
              value={data.website ?? ""}
              onChange={(v) => onChange({ website: v })}
              placeholder="yourbusiness.com"
              type="url"
              icon={<Globe className="size-4" aria-hidden="true" />}
            />
          </Field>
        </div>
      </section>

      {/* Section: Location */}
      <section aria-labelledby="s2-location">
        <h3
          id="s2-location"
          className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <MapPin className="size-3.5" aria-hidden="true" />
          Location{" "}
          <span className="normal-case font-normal tracking-normal text-muted-foreground/60">
            (optional)
          </span>
        </h3>

        <div className="flex flex-col gap-5">
          {/* Address */}
          <Field label="Street Address" htmlFor="s2-address">
            <textarea
              id="s2-address"
              value={data.address ?? ""}
              onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                onChange({ address: e.target.value })
              }
              rows={2}
              placeholder="e.g. 204, Sunrise Complex, Alkapuri"
              className="w-full resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
            />
          </Field>

          {/* City / State / Country / Postal */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Field label="City" htmlFor="s2-city">
              <input
                id="s2-city"
                type="text"
                value={data.city ?? ""}
                onChange={(e) => onChange({ city: e.target.value })}
                placeholder="Vadodara"
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </Field>

            <Field label="State" htmlFor="s2-state">
              <input
                id="s2-state"
                type="text"
                value={data.state ?? ""}
                onChange={(e) => onChange({ state: e.target.value })}
                placeholder="Gujarat"
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </Field>

            <Field label="Country" htmlFor="s2-country">
              <input
                id="s2-country"
                type="text"
                value={data.country ?? ""}
                onChange={(e) => onChange({ country: e.target.value })}
                placeholder="India"
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </Field>

            <Field label="Postal Code" htmlFor="s2-postal">
              <input
                id="s2-postal"
                type="text"
                value={data.postalCode ?? ""}
                onChange={(e) => onChange({ postalCode: e.target.value })}
                placeholder="390007"
                className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </Field>
          </div>

          {/* Google Maps URL */}
          <Field
            label="Google Maps URL"
            htmlFor="s2-maps"
            hint="Paste the link from Google Maps so customers can get directions directly from your card."
          >
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                <Map className="size-4" aria-hidden="true" />
              </span>
              <input
                id="s2-maps"
                type="url"
                value={data.mapsUrl ?? ""}
                onChange={(e) => onChange({ mapsUrl: e.target.value })}
                placeholder="https://maps.google.com/?q=..."
                className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground/60 transition-colors focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>
          </Field>
        </div>
      </section>

      {/* Section: Working Hours (collapsible) */}
      <section aria-labelledby="s2-hours">
        <h3
          id="s2-hours"
          className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <Clock className="size-3.5" aria-hidden="true" />
          Working Hours{" "}
          <span className="normal-case font-normal tracking-normal text-muted-foreground/60">
            (optional)
          </span>
        </h3>
        <WorkingHoursPanel
          hours={data.workingHours}
          onChange={(wh) => onChange({ workingHours: wh })}
        />
      </section>

      {/* Section: Social Media (collapsible) */}
      <section aria-labelledby="s2-social">
        <h3
          id="s2-social"
          className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground"
        >
          <Globe className="size-3.5" aria-hidden="true" />
          Social Media{" "}
          <span className="normal-case font-normal tracking-normal text-muted-foreground/60">
            (optional — only add what you have)
          </span>
        </h3>

        <SocialPanel
          social={data.social}
          onChange={(updatedSocial) => onChange({ social: updatedSocial })}
        />
      </section>
    </div>
  );
}
