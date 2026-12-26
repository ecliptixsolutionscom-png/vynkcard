// /admin/settings — DISABLED. Redirects to homepage. Admin panel moved to secure route.
import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/admin/settings")({
  beforeLoad: async () => {
    const { redirect } = await import("@tanstack/react-router");
    throw redirect({ to: "/" });
  },
  component: () => null,
});
