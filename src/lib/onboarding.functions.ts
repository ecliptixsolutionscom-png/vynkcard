import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Json } from "@/integrations/supabase/types";

const submissionSchema = z.object({
  fields: z.record(z.string()).default({}),
  services: z
    .array(z.record(z.string()))
    .default([{ title: "", description: "", icon: "" }]),
  products: z
    .array(z.record(z.string()))
    .default([{ name: "", price: "", description: "", buyLink: "" }]),
  projects: z
    .array(z.record(z.string()))
    .default([{ name: "", description: "", link: "" }]),
  gallery: z.array(z.string()).default([]),
  downloads: z.array(z.string()).default([]),
  theme: z.string().default("corporate"),
  features: z.array(z.string()).default([]),
  plan: z.string().default("professional"),
});

export const submitApplication = createServerFn({ method: "POST" })
  .inputValidator((data) => submissionSchema.parse(data))
  .handler(async ({ data }) => {
    // Short, human-friendly reference code: VYNK-XXXXX
    const code =
      "VYNK-" +
      Math.random().toString(36).slice(2, 7).toUpperCase();

    const { createClient } = await import("@supabase/supabase-js");
    type Database = import("@/integrations/supabase/types").Database;

    const supabasePublic = createClient<Database>(
      process.env["SUPABASE_URL"]!,
      process.env["SUPABASE_PUBLISHABLE_KEY"]!,
      {
        auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
      },
    );

    const { error } = await supabasePublic.from("applications").insert({
      application_code: code,
      payload: data as unknown as Json,
      plan: data.plan,
      theme: data.theme,
      features: data.features,
      status: "submitted",
    });

    if (error) {
      console.error("[onboarding] insert failed", error.message);
      throw new Error("Could not submit your application. Please try again.");
    }

    return { applicationCode: code, status: "submitted" as const };
  });
