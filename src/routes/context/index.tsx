import { createFileRoute } from "@tanstack/react-router";
import { ContextModule } from "#/modules/context";

export const Route = createFileRoute("/context/")({ component: ContextModule });
