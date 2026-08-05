import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
  Trash2,
  UploadCloud,
  PartyPopper,
  Save,
  Loader2,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useServerFn } from "@tanstack/react-start";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { formPackages as plans } from "@/lib/form-packages";
import { submitApplication } from "@/lib/onboarding.functions";
import { emptyForm, STORAGE_KEY, type FormData, type Repeatable } from "./types";

const steps = [
  "Personal Details",
  "Business Information",
  "Address",
  "Social Media",
  "Services",
  "Products",
  "Portfolio",
  "Gallery",
  "Downloads",
  "Theme Selection",
  "Features Required",
  "Additional Requirements",
  "Plan Selection",
  "Payment",
  "Submitted",
];

type FieldDef = { key: string; label: string; type?: string; required?: boolean; span?: boolean };

const stepFields: Record<number, FieldDef[]> = {
  0: [
    { key: "fullName", label: "Full Name", required: true },
    { key: "designation", label: "Designation", required: true },
    { key: "company", label: "Company Name", required: true },
    { key: "email", label: "Business Email", type: "email", required: true },
    { key: "phone", label: "Phone Number", required: true },
    { key: "whatsapp", label: "WhatsApp Number" },
    { key: "website", label: "Website", span: true },
  ],
  1: [
    { key: "category", label: "Business Category", required: true },
    { key: "years", label: "Years in Business" },
    { key: "description", label: "Business Description", type: "textarea", span: true },
    { key: "mission", label: "Mission", type: "textarea", span: true },
    { key: "vision", label: "Vision", type: "textarea", span: true },
    { key: "hours", label: "Working Hours" },
    { key: "languages", label: "Languages Spoken" },
  ],
  2: [
    { key: "address", label: "Office Address", type: "textarea", span: true, required: true },
    { key: "city", label: "City", required: true },
    { key: "state", label: "State" },
    { key: "country", label: "Country", required: true },
    { key: "postal", label: "Postal Code" },
    { key: "maps", label: "Google Maps Link", span: true },
  ],
  3: [
    { key: "instagram", label: "Instagram" },
    { key: "facebook", label: "Facebook" },
    { key: "linkedin", label: "LinkedIn" },
    { key: "youtube", label: "YouTube" },
    { key: "x", label: "X" },
    { key: "pinterest", label: "Pinterest" },
    { key: "threads", label: "Threads" },
    { key: "telegram", label: "Telegram" },
  ],
  13: [
    { key: "coupon", label: "Coupon Code" },
    { key: "gst", label: "GST Number" },
    { key: "billing", label: "Billing Address", type: "textarea", span: true },
  ],
};

const themes = [
  "Corporate",
  "Luxury",
  "Minimal",
  "Dark",
  "Glass",
  "Startup",
  "Medical",
  "Restaurant",
  "Lawyer",
  "Developer",
  "Agency",
];

const featureList = [
  "Appointment Booking",
  "Contact Form",
  "WhatsApp Chat",
  "Google Reviews",
  "Google Maps",
  "Payments",
  "Product Catalogue",
  "Portfolio",
  "Downloads",
  "Lead Form",
  "Social Links",
  "Blog",
  "Custom Domain",
  "Multiple Team Members",
];

const uploadGroups: Record<number, string[]> = {
  7: ["Logo", "Profile Photo", "Office Photos", "Team Photos", "Certificates", "Videos"],
  8: ["Company Profile", "Brochure", "Catalogue", "Price List", "Certificates", "Menus"],
};

export function Wizard() {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [applicationCode, setApplicationCode] = useState<string>("");
  const submit = useServerFn(submitApplication);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setData({ ...emptyForm, ...JSON.parse(raw) });
    } catch {
      /* ignore */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, loaded]);

  const progress = useMemo(() => ((step + 1) / steps.length) * 100, [step]);
  const setField = (k: string, v: string) =>
    setData((d) => ({ ...d, fields: { ...d.fields, [k]: v } }));

  const validate = () => {
    const defs = stepFields[step] ?? [];
    const next: Record<string, boolean> = {};
    defs.forEach((f) => {
      if (f.required && !(data.fields[f.key] ?? "").trim()) next[f.key] = true;
    });
    setErrors(next);
    if (Object.keys(next).length) {
      toast.error("Please complete the required fields");
      return false;
    }
    return true;
  };

  const goNext = () => {
    setStep((s) => Math.min(s + 1, steps.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = () => {
    if (!validate()) return;
    goNext();
  };
  const back = () => {
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const payAndSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const result = await submit({ data });
      setApplicationCode(result.applicationCode);
      localStorage.removeItem(STORAGE_KEY);
      setStep(14);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      toast.error(
        err instanceof Error ? err.message : "Submission failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const repeatKey = (["services", "products", "projects"] as const)[step - 4];

  const updateRepeat = (
    key: "services" | "products" | "projects",
    i: number,
    field: string,
    value: string,
  ) =>
    setData((d) => ({
      ...d,
      [key]: d[key].map((row: Repeatable, idx: number) =>
        idx === i ? { ...row, [field]: value } : row,
      ),
    }));

  const applicationId = useMemo(
    () => "VYNK-" + Math.random().toString(36).slice(2, 7).toUpperCase(),
    [],
  );

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="surface-glass sticky top-20 z-20 rounded-2xl px-5 py-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span className="font-medium text-foreground">
            Step {step + 1} of {steps.length} — {steps[step]}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Save className="size-3.5" /> Progress auto-saved
          </span>
        </div>
        <Progress value={progress} className="mt-3 h-1.5" />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 rounded-3xl border border-border bg-card/50 p-6 sm:p-8"
        >
          <h2 className="font-display text-2xl font-semibold">{steps[step]}</h2>

          {stepFields[step] ? (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {stepFields[step].map((f) => (
                <div key={f.key} className={`space-y-2 ${f.span ? "sm:col-span-2" : ""}`}>
                  <Label htmlFor={f.key}>
                    {f.label}
                    {f.required ? <span className="ml-1 text-destructive">*</span> : null}
                  </Label>
                  {f.type === "textarea" ? (
                    <Textarea
                      id={f.key}
                      rows={3}
                      maxLength={1200}
                      value={data.fields[f.key] ?? ""}
                      onChange={(e) => setField(f.key, e.target.value)}
                    />
                  ) : (
                    <Input
                      id={f.key}
                      type={f.type ?? "text"}
                      maxLength={200}
                      value={data.fields[f.key] ?? ""}
                      onChange={(e) => setField(f.key, e.target.value)}
                      className={errors[f.key] ? "border-destructive" : ""}
                    />
                  )}
                  {errors[f.key] ? (
                    <p className="text-xs text-destructive">This field is required.</p>
                  ) : null}
                </div>
              ))}
            </div>
          ) : null}

          {step >= 4 && step <= 6 && repeatKey ? (
            <div className="mt-6 space-y-4">
              {data[repeatKey].map((row, i) => (
                <div key={i} className="rounded-2xl border border-border bg-background/40 p-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">
                      {repeatKey === "services"
                        ? "Service"
                        : repeatKey === "products"
                          ? "Product"
                          : "Project"}{" "}
                      {i + 1}
                    </p>
                    {data[repeatKey].length > 1 ? (
                      <button
                        onClick={() =>
                          setData((d) => ({
                            ...d,
                            [repeatKey]: d[repeatKey].filter((_, idx) => idx !== i),
                          }))
                        }
                        className="text-muted-foreground transition-colors hover:text-destructive"
                        aria-label="Remove"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    ) : null}
                  </div>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {Object.keys(row).map((field) => (
                      <div
                        key={field}
                        className={`space-y-2 ${field === "description" ? "sm:col-span-2" : ""}`}
                      >
                        <Label className="capitalize">{field.replace(/([A-Z])/g, " $1")}</Label>
                        {field === "description" ? (
                          <Textarea
                            rows={2}
                            maxLength={600}
                            value={row[field]}
                            onChange={(e) => updateRepeat(repeatKey, i, field, e.target.value)}
                          />
                        ) : (
                          <Input
                            maxLength={200}
                            value={row[field]}
                            onChange={(e) => updateRepeat(repeatKey, i, field, e.target.value)}
                          />
                        )}
                      </div>
                    ))}
                    {repeatKey !== "services" ? (
                      <div className="sm:col-span-2">
                        <div className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border py-6 text-xs text-muted-foreground hover:border-primary/50 hover:text-primary">
                          <UploadCloud className="size-4" />
                          Upload {repeatKey === "products" ? "product image" : "screenshot"}
                        </div>
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() =>
                  setData((d) => ({
                    ...d,
                    [repeatKey]: [
                      ...d[repeatKey],
                      Object.fromEntries(Object.keys(d[repeatKey][0] ?? {}).map((k) => [k, ""])),
                    ],
                  }))
                }
              >
                <Plus className="mr-1 size-4" /> Add another
              </Button>
            </div>
          ) : null}

          {(step === 7 || step === 8) && (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {(uploadGroups[step] ?? []).map((g) => (
                <label
                  key={g}
                  className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border border-dashed border-border bg-background/40 px-4 py-8 text-center transition-colors hover:border-primary/50"
                >
                  <UploadCloud className="size-5 text-primary" />
                  <span className="text-sm font-medium">{g}</span>
                  <span className="text-xs text-muted-foreground">Drag & drop or browse</span>
                  <input
                    type="file"
                    multiple
                    className="hidden"
                    onChange={() => toast.success(`${g} uploaded`)}
                  />
                </label>
              ))}
            </div>
          )}





          {step === 9 ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {themes.map((t) => (
                <button
                  key={t}
                  onClick={() => setData((d) => ({ ...d, theme: t.toLowerCase() }))}
                  className={`rounded-2xl border p-4 text-left transition-all ${
                    data.theme === t.toLowerCase()
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background/40 hover:border-primary/40"
                  }`}
                >
                  <div className="halo mb-3 h-20 rounded-xl border border-border">
                    <div className="p-3">
                      <div className="h-2 w-8 rounded-full bg-[image:var(--gradient-brand)]" />
                      <div className="mt-2 h-1.5 w-14 rounded-full bg-muted" />
                      <div className="mt-1 h-1.5 w-10 rounded-full bg-muted" />
                    </div>
                  </div>
                  <span className="text-sm font-medium">{t}</span>
                </button>
              ))}
            </div>
          ) : null}

          {step === 10 ? (
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {featureList.map((f) => (
                <label
                  key={f}
                  className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background/40 px-4 py-3 text-sm transition-colors hover:border-primary/40"
                >
                  <Checkbox
                    checked={data.features.includes(f)}
                    onCheckedChange={(c) =>
                      setData((d) => ({
                        ...d,
                        features: c ? [...d.features, f] : d.features.filter((x) => x !== f),
                      }))
                    }
                  />
                  {f}
                </label>
              ))}
            </div>
          ) : null}






          {step === 11 ? (
            <div className="mt-6 space-y-2">
              <Label htmlFor="extra">Anything else you'd like us to include?</Label>
              <Textarea
                id="extra"
                rows={7}
                maxLength={2000}
                placeholder="Brand colours, reference cards you love, specific sections, tone of voice…"
                value={data.fields["extra"] ?? ""}
                onChange={(e) => setField("extra", e.target.value)}
              />
            </div>
          ) : null}



          {step === 12 ? (
            <div className="mt-6 space-y-4">
              <div className="grid items-stretch gap-4 sm:grid-cols-2">
                {plans.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setData((d) => ({ ...d, plan: p.id }))}
                    className={`relative flex h-full flex-col rounded-2xl border p-5 text-left transition-all ${
                      data.plan === p.id
                        ? "border-primary bg-primary/10 shadow-[var(--shadow-soft)]"
                        : "border-border bg-background/40 hover:border-primary/40"
                    }`}
                  >
                    {p.highlight ? (
                      <span className="absolute -top-3 right-4 inline-flex items-center gap-1 rounded-full bg-[image:var(--gradient-brand)] px-2.5 py-1 text-[10px] font-semibold tracking-widest text-primary-foreground uppercase">
                        <Star className="size-3" /> Recommended
                      </span>
                    ) : null}
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-base font-semibold">{p.name}</span>
                      <span className="font-display text-lg font-semibold">{p.price}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-muted-foreground">{p.description}</p>
                    <ul className="mt-4 flex-1 space-y-1.5">
                      {p.features.map((f) => (
                        <li key={f} className="flex gap-2 text-xs text-muted-foreground">
                          <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    {p.note ? (
                      <p className="mt-3 border-t border-border/60 pt-2 text-[11px] italic text-muted-foreground">
                        Note: {p.note}
                      </p>
                    ) : null}
                  </button>
                ))}
              </div>
              <p className="rounded-xl border border-border bg-background/40 px-4 py-3 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Important: </span>
                The “Your Own Layout” customization is applicable only to the content and
                details section of the E-Card. The logo placement, logo size, and logo area
                follow the standard design structure and are not included in the
                customization.
              </p>
            </div>
          ) : null}

          {step === 13 ? (
            <div className="mt-6 rounded-2xl border border-border bg-background/40 p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Selected plan</span>
                <span className="font-medium">
                  {plans.find((p) => p.id === data.plan)?.name} —{" "}
                  {plans.find((p) => p.id === data.plan)?.price}
                </span>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Payments are processed on a secure gateway. You will be redirected after review.
              </p>
            </div>
          ) : null}


          {step === 14 ? (
            <div className="mt-4 text-center">
              <motion.div
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 14 }}
                className="mx-auto grid size-16 place-items-center rounded-2xl bg-[image:var(--gradient-brand)] text-primary-foreground"
              >
                <PartyPopper className="size-7" />
              </motion.div>
              <h3 className="mt-5 font-display text-2xl font-semibold">Application submitted</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Our studio has received your details and started work.
              </p>
              <div className="mt-7 grid gap-3 text-left sm:grid-cols-2">
                {[
                  { k: "Application ID", v: applicationCode || "—" },
                  { k: "Expected delivery", v: "Within 48 hours" },
                  { k: "Assigned team", v: "Ecliptix Studio — Pod 3" },
                  { k: "Support contact", v: "hello@vynkcard.com" },
                ].map((r) => (
                  <div key={r.k} className="rounded-2xl border border-border bg-background/40 p-4">
                    <p className="text-xs text-muted-foreground">{r.k}</p>
                    <p className="mt-1 text-sm font-medium">{r.v}</p>
                  </div>
                ))}
              </div>
              <Button className="mt-7 rounded-xl" size="lg">
                Track Application
              </Button>
            </div>
          ) : null}














          {step !== 14 ? (
            <div className="mt-8 flex items-center justify-between gap-3">
              <Button
                variant="ghost"
                onClick={back}
                disabled={step === 0}
                className="rounded-xl"
              >
                <ArrowLeft className="mr-1 size-4" /> Back
              </Button>
              {step === 13 ? (
                <Button
                  onClick={payAndSubmit}
                  disabled={submitting}
                  className="rounded-xl px-6"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-1 size-4 animate-spin" />
                      Submitting…
                    </>
                  ) : (
                    <>
                      Pay & Submit
                      <ArrowRight className="ml-1 size-4" />
                    </>
                  )}
                </Button>
              ) : (
                <Button onClick={next} className="rounded-xl px-6">
                  Continue
                  <ArrowRight className="ml-1 size-4" />
                </Button>
              )}
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}