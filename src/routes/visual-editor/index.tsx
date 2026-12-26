import { createFileRoute } from "@tanstack/react-router";
import { VisualEditorModule } from "#/modules/visual-editor";

export const Route = createFileRoute("/visual-editor/")({
  component: VisualEditorModule,
});
