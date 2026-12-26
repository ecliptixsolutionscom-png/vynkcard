import { createFileRoute } from "@tanstack/react-router";
import { createCardSchema, createPublishedCard } from "@/lib/card.functions";

export const Route = createFileRoute("/api/create-card")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const payload = createCardSchema.parse(await request.json());

          // Resolve the authenticated user from the session cookie.
          // The userId in the incoming payload is ignored — we always
          // derive ownership from the server session to prevent spoofing.
          let userId: string | undefined;
          const cookieHeader = request.headers.get("cookie");
          if (cookieHeader) {
            const { getSessionUser } = await import("@/lib/auth.server");
            const user = await getSessionUser(cookieHeader);
            if (user) userId = user.id;
          }

          return Response.json(await createPublishedCard({ ...payload, userId }));
        } catch (error) {
          console.error("[api/create-card] failed", error);
          const message = error instanceof Error ? error.message : "Card save failed";
          return Response.json({ success: false, message }, { status: 400 });
        }
      },
    },
  },
});
