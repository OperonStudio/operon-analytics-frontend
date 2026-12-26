import { createFileRoute } from "@tanstack/react-router";
import { SetupModule } from "#/modules/setup";

export const Route = createFileRoute("/setup/")({ component: SetupModule });
