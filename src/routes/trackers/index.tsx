import { createFileRoute } from "@tanstack/react-router";
import { TrackersModule } from "#/modules/trackers";

export const Route = createFileRoute("/trackers/")({
  component: TrackersModule,
});
