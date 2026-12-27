import { Button, EmptyState } from "@operonstudio/ui";
import { CONSOLE_URLS } from "#/common/consoles";
import type { VisualEditor } from "../hooks";
import * as classes from "../style";

/** The customer's page, framed, or where to start. */
export const EditorCanvas = ({ editor }: { editor: VisualEditor }) => (
  <div {...classes.canvasStyle}>
    {editor.connection === "blocked" ? (
      <div {...classes.overlayStyle}>
        <EmptyState
          title="This address is not one of the project's allowed sites"
          description={
            <>
              Add it in{" "}
              <a
                href={`${CONSOLE_URLS.compose}/projects/${editor.projectId}/settings`}
              >
                Project settings
              </a>
              . Localhost only works in Development.
            </>
          }
        />
      </div>
    ) : editor.url ? (
      <iframe
        key={editor.attempt}
        ref={editor.frameRef}
        src={editor.url}
        title="Page being edited"
        {...classes.frameStyle}
        onLoad={editor.onFrameLoad}
      />
    ) : (
      <div {...classes.overlayStyle}>
        <EmptyState
          title="Open a page to start"
          description="Enter the address of a site that runs the Operon SDK. Everything on it that can be counted is listed beside it."
          action={
            editor.starts.length > 0 && (
              <div {...classes.startsStyle}>
                {editor.starts.map((address, index) => (
                  <Button
                    key={address}
                    variant={index === 0 ? "primary" : "outline"}
                    title={address}
                    onClick={() => editor.load(address)}
                  >
                    <span {...classes.startStyle}>
                      Open {address.replace(/^https?:\/\/|\/$/g, "")}
                    </span>
                  </Button>
                ))}
              </div>
            )
          }
        />
      </div>
    )}
  </div>
);
