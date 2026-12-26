// /admin/customers — DISABLED. Redirects to homepage. Admin panel moved to secure route.
import { createFileRoute } from "@tanstack/react-router";
export const Route = createFileRoute("/admin/customers")({
  beforeLoad: async () => {
    const { redirect } = await import("@tanstack/react-router");
    throw redirect({ to: "/" });
  },
  component: () => null,
});
