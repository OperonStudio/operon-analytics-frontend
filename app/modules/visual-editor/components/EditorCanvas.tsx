import { EmptyState } from "@operonstudio/ui";
import type { VisualEditor } from "../hooks";
import * as classes from "../style";

/** The customer's page, framed, and why it is blank when it is. */
export const EditorCanvas = ({ editor }: { editor: VisualEditor }) => (
  <div {...classes.canvasStyle}>
    {editor.url ? (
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
              title="The page loaded, but the SDK did not answer"
              description={
                <>
                  Either the SDK is not installed on this page, or the site
                  refuses to be shown inside another one. Check that{" "}
                  <code>init()</code> runs here, and that the response has no{" "}
                  <code>X-Frame-Options</code> or strict{" "}
                  <code>frame-ancestors</code>.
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
