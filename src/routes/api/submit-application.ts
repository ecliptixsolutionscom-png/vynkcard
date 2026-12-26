import { createFileRoute } from "@tanstack/react-router";

import { saveApplication, submissionSchema } from "@/lib/onboarding-submit.server";

export const Route = createFileRoute("/api/submit-application")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const data = submissionSchema.parse(await request.json());
          const result = await saveApplication(data);

          return Response.json({ success: true, ...result });
        } catch (error) {
          console.error("[onboarding-api] submit failed", error);

          return Response.json(
            {
              success: false,
              message: "Could not submit your application. Please try again.",
            },
            { status: 500 },
          );
        }
      },
    },
  },
});
