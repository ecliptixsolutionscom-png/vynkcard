import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { getCurrentUserFn } from "@/lib/auth.functions";

export const Route = createFileRoute("/dashboard")({
  /**
   * Auth guard — runs before any /dashboard/* route renders.
   * Uses the existing getCurrentUserFn RPC bridge (which reads the
   * vynk_session cookie server-side) to avoid importing server-only
   * modules directly into the client bundle.
   */
  beforeLoad: async ({ location }) => {
    const result = await getCurrentUserFn();
    if (!result.loggedIn) {
      throw redirect({
        to: "/login",
        search: { redirect: location.href },
      });
    }
  },
  component: Outlet,
});
