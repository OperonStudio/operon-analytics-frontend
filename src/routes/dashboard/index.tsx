import { createFileRoute } from "@tanstack/react-router";
import { DashboardModule } from "#/modules/dashboard";

export const Route = createFileRoute("/dashboard/")({
  component: DashboardModule,
});
