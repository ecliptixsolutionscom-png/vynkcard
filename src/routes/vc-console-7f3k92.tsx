// ============================================================
// /vc-console-7f3k92  — Master Admin Layout Route
//
// This file is a PURE LAYOUT route. Its only jobs are:
//   1. Run the admin auth guard (beforeLoad).
//   2. Render <Outlet /> so child routes display their content.
//
// The Overview page content lives in vc-console-7f3k92.index.tsx.
// All sub-pages (customers, cards, payments, etc.) live in their
// own vc-console-7f3k92.*.tsx files and render independently.
//
// Authorization: checkAdminAccessFn() runs here for the whole
// subtree. Every admin server function also independently enforces
// requireAdminSession() + isAdminUser() — defense in depth.
// ============================================================

import { createFileRoute, Outlet } from "@tanstack/react-router";
import { checkAdminAccessFn } from "@/lib/admin-master.functions";

export const Route = createFileRoute("/vc-console-7f3k92")({
  beforeLoad: async ({ location }) => {
    const result = await checkAdminAccessFn();
    if (!result.ok) {
      const { redirect } = await import("@tanstack/react-router");
      throw redirect({ to: "/admin-login", search: { redirect: location.href } });
    }
  },
  // Render the matched child route. Each child wraps itself in <AdminShell>.
  component: () => <Outlet />,
});
