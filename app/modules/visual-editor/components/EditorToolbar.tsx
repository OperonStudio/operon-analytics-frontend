import { Button, Input } from "@operonstudio/ui";
import type { FormEvent } from "react";
import type { VisualEditor } from "../hooks";
import * as classes from "../style";

export const EditorToolbar = ({ editor }: { editor: VisualEditor }) => {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    editor.load(editor.draftUrl);
  };
  const isMac = /Mac|iPhone|iPad/.test(navigator.userAgent);

  return (
    <div {...classes.toolbarStyle}>
      <form onSubmit={submit} {...classes.urlBarStyle}>
        <Input
          aria-label="Address of the page"
          value={editor.draftUrl}
          onChange={(event) => editor.setDraftUrl(event.target.value)}
          placeholder="example.com/pricing"
          fullWidth
        />
        <Button
          type="submit"
          variant="outline"
          size="sm"
          disabled={!editor.draftUrl.trim()}
        >
          {editor.url ? "Reload" : "Open"}
        </Button>
      </form>
      <Button
        size="sm"
        variant={editor.isInspecting ? "primary" : "outline"}
        onClick={editor.toggleInspecting}
        aria-pressed={editor.isInspecting}
        disabled={editor.connection !== "connected"}
      >
        {editor.isInspecting ? "Picking" : "Pick on the page"}
        <kbd {...classes.kbdStyle}>{isMac ? "⌘ I" : "Ctrl I"}</kbd>
      </Button>
    </div>
  );
};
