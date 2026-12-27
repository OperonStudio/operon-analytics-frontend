import { Alert, Button, CopyBlock } from "@operonstudio/ui";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { FRAME_HEADER } from "#/common/consoles";
import type { VisualEditor } from "../hooks";
import * as classes from "../style";

/** Why nothing can be picked, above the page and never instead of it. */
export const EditorNotice = ({ editor }: { editor: VisualEditor }) => {
  const [isOpen, setIsOpen] = useState(false);
  const isMissing = editor.connection === "no-sdk";
  if (!isMissing && editor.connection !== "unreachable") return null;

  return (
    <Alert
      variant="warning"
      role="status"
      title={
        isMissing
          ? "Operon is not running on this page"
          : "This address did not answer"
      }
    >
      <div {...classes.noticeStyle}>
        {isMissing ? (
          <ul {...classes.reasonsStyle}>
            <li>
              <b>If you see your page below,</b> it loaded without the Operon
              SDK. You can look at it, but not pick anything on it. Add the SDK
              to this page, or open one that has it.
            </li>
            <li>
              <b>If the space below is empty or shows an error,</b> your site
              does not allow being shown inside Operon.
            </li>
          </ul>
        ) : (
          <ul {...classes.reasonsStyle}>
            <li>
              Check the spelling, and that the site is running. For a site on
              your own computer, start it first.
            </li>
            <li>
              <b>If you see your page below anyway,</b> it loaded without the
              Operon SDK, so nothing on it can be picked.
            </li>
          </ul>
        )}
        <div {...classes.actionsStyle}>
          <Button size="sm" variant="outline" onClick={editor.reload}>
            Try again
          </Button>
          <Button
            size="sm"
            variant="ghost"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? "Show less" : "Learn more"}
          </Button>
        </div>
        {isOpen && (
          <div {...classes.detailsStyle}>
            <p {...classes.detailStyle}>
              The SDK runs on a page when <code>init()</code> is called there.
              An ad blocker can stop it.{" "}
              <Link to="/setup" {...classes.linkStyle}>
                Install
              </Link>{" "}
              has the code.
            </p>
            <p {...classes.detailStyle}>
              To be shown here, your site has to send this response header and
              no <code>X-Frame-Options</code>. A browser does not tell Operon
              when a site refuses, which is why this notice cannot say for sure.
            </p>
            <CopyBlock value={FRAME_HEADER} label="Response header" />
            <p {...classes.detailStyle}>
              For a site on your own computer, Chrome also asks whether Operon
              may reach your local network. Choose Allow.
            </p>
          </div>
        )}
      </div>
    </Alert>
  );
};
