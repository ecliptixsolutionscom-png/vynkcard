import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { getCardDetailsFn, updateCardDetailsFn } from "@/lib/dashboard.functions";

type Details = {
  slug: string;
  name: string;
  description: string;
  email: string;
  phone: string;
  website: string;
};

export function CardDetailsEditor({ slug, onSaved }: { slug: string; onSaved: (name: string) => void }) {
  const [details, setDetails] = useState<Details | null>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void getCardDetailsFn({ data: { slug } }).then((result) => {
      if (!active) return;
      setDetails(result);
      if (!result) setMessage("Card could not be loaded.");
    }).catch(() => {
      if (active) setMessage("Card could not be loaded. Refresh to try again.");
    });
    return () => { active = false; };
  }, [slug]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!details || saving) return;
    setSaving(true);
    setMessage("");
    try {
      const saved = await updateCardDetailsFn({ data: details });
      if (!saved) throw new Error("Save failed");
      onSaved(details.name);
      setMessage("Card details saved.");
    } catch {
      setMessage("Could not save card details. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  const fields = [
    ["name", "Business name"],
    ["description", "Description"],
    ["email", "Email"],
    ["phone", "Phone"],
    ["website", "Website"],
  ] as const;

  return (
    <section className="rounded-lg border border-border bg-card p-5">
      {details ? (
        <form onSubmit={save} className="grid gap-4">
          {fields.map(([field, label]) => {
            const id = `${slug}-${field}`;
            const props = {
              id,
              value: details[field],
              onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
                setDetails({ ...details, [field]: event.target.value }),
            };
            return (
              <div key={field} className="grid gap-2">
                <Label htmlFor={id}>{label}</Label>
                {field === "description" ? (
                  <Textarea {...props} maxLength={500} />
                ) : (
                  <Input {...props} required={field === "name"} type={field === "email" ? "email" : field === "website" ? "url" : "text"} />
                )}
              </div>
            );
          })}
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
        </form>
      ) : !message ? <p>Loading card details…</p> : null}
      {message ? <p role="status" className="mt-3 text-sm">{message}</p> : null}
    </section>
  );
}
