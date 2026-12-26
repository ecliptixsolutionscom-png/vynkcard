// ============================================================
// /admin — DISABLED
//
// The admin panel has been moved to a non-obvious route.
// Visiting /admin redirects to the homepage so that it does
// not reveal the admin entry point or expose the admin UI.
//
// The actual admin panel is available at the secure route
// configured in src/lib/admin-route-prefix.ts.
// ============================================================

import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/admin")({
  /**
   * Redirect any visitor of /admin to the homepage.
   * Returns no admin UI, no admin redirect, and no hint
   * that an admin panel exists.
   */
  beforeLoad: async () => {
    const { redirect } = await import("@tanstack/react-router");
    throw redirect({ to: "/" });
  },
  component: () => null,
});
