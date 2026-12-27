import { createFileRoute } from "@tanstack/react-router";
import { OverviewModule } from "#/modules/overview";

export const Route = createFileRoute("/overview/")({
  component: OverviewModule,
});
