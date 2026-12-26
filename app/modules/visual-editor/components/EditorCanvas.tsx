import { EmptyState } from "@operonstudio/ui";
import { CONSOLE_URLS, FRAME_HEADER } from "#/common/consoles";
import type { VisualEditor } from "../hooks";
import * as classes from "../style";

/** The customer's page, framed, and why it is blank when it is. */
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
      <>
        <iframe
          ref={editor.frameRef}
          src={editor.url}
          title="Page being edited"
          {...classes.frameStyle}
          onLoad={() =>
            editor.setConnection((state) =>
              state === "connected" ? state : "loading",
            )
          }
        />
        {editor.connection === "no-sdk" && (
          <div {...classes.overlayStyle}>
            <EmptyState
              title="The SDK on this page did not answer"
              description={
                <>
                  Check that <code>init()</code> runs on it, and that no ad
                  blocker stops it. If the frame is empty, the site has to send{" "}
                  <code>{FRAME_HEADER}</code> and no{" "}
                  <code>X-Frame-Options</code>. For a site on your own computer,
                  Chrome also has to be allowed to reach your local network.
                </>
              }
            />
          </div>
        )}
      </>
    ) : (
      <div {...classes.overlayStyle}>
        <EmptyState
          title="Open a page to start"
          description="Enter the address of a site that runs the Operon SDK. Everything on it that can be counted is listed beside it."
        />
      </div>
    )}
  </div>
);
