import { createFileRoute, notFound } from "@tanstack/react-router";
import { DashboardScreen, type DashboardSection } from "@/components/dashboard/DashboardScreen";
const sections = new Set<DashboardSection>([
  "ai-builder",
  "publish",
  "leads",
  "appointments",
  "analytics",
  "share",
  "assets",
  "billing",
  "settings",
]);
export const Route = createFileRoute("/dashboard/$section")({
  loader: ({ params }) => {
    if (!sections.has(params.section as DashboardSection)) throw notFound();
    return params.section as DashboardSection;
  },
  component: DashboardSectionRoute,
});
function DashboardSectionRoute() {
  return <DashboardScreen section={Route.useLoaderData()} />;
}
