import {
  Badge,
  Button,
  ConfirmModal,
  CopyValue,
  ErrorState,
  formatDateTime,
  LoadingRows,
  PageBody,
  Panel,
  PanelRow,
} from "@operonstudio/ui";
import { type ReactNode, useState } from "react";
import {
  EDITOR_ORIGIN,
  EVENTS_URL,
  FRAME_HEADER,
  SDK_PACKAGE,
} from "#/common/consoles";
import { useCan } from "#/common/scope";
import { Page } from "#/components/page";
import { useSetup } from "./hooks";
import * as classes from "./style";

// The addresses are the SDK's defaults in production, so the code leaves them
// out there.
const ADDRESSES = [
  EVENTS_URL && `  baseUrl: "${EVENTS_URL}",\n`,
  import.meta.env.DEV && `  editorOrigin: "${EDITOR_ORIGIN}",\n`,
]
  .filter(Boolean)
  .join("");

const INIT = `import { init } from "${SDK_PACKAGE}";

init({
  uniqueId: "data-operon-id",
  apiKey: import.meta.env.VITE_OPERON_KEY,
${ADDRESSES}});`;

/**
 * Getting the SDK into a customer's app and proving it worked. The order is
 * the point: install, one environment's key, a real event arriving, then the
 * next environment, where only the key changes.
 */
export const SetupModule = () => {
  const {
    project,
    environment,
    environments,
    keys,
    currentKey,
    minted,
    events,
    lastEvent,
    createKey,
    isCreatingKey,
  } = useSetup();
  const canCreate = useCan()("owner");
  const [replacing, setReplacing] = useState(false);
  const environmentName = environment?.name ?? "this environment";
  const mintedHere = minted[environment?.id ?? ""];
  const others = environments.filter((env) => env.id !== environment?.id);

  const keyStep = () => {
    if (keys.isError) return <ErrorState onRetry={() => keys.refetch()} />;
    if (keys.isPending) return <LoadingRows rows={1} />;
    if (mintedHere) {
      return (
        <>
          <Code text={`VITE_OPERON_KEY=${mintedHere}`} label="the key" />
          <p {...classes.textStyle}>
            Copy it now. It is shown once and cannot be read back.
          </p>
        </>
      );
    }
    if (currentKey) {
      return (
        <div {...classes.rowStyle}>
          <span {...classes.textStyle}>
            {environmentName} already has a key
            {currentKey.prefix && (
              <>
                , <code>{currentKey.prefix}</code>
              </>
            )}
            . Its value cannot be read back.
          </span>
          {canCreate && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setReplacing(true)}
            >
              Make another
            </Button>
          )}
        </div>
      );
    }
    return canCreate ? (
      <div>
        <Button
          loading={isCreatingKey}
          onClick={() => createKey(environment?.id ?? "")}
        >
          Create key
        </Button>
      </div>
    ) : (
      <p {...classes.textStyle}>
        {environmentName} has no key yet. An owner of this workspace can create
        one.
      </p>
    );
  };

  return (
    <Page title="Install">
      <PageBody intro="Add the SDK to your site once, then choose what to count from here without a new release.">
        <ol {...classes.stepsStyle}>
          <Step
            title={`Install the SDK in ${project?.name ?? "your app"}`}
            body="It has no dependencies and runs in the browser."
          >
            <Code text={`npm install ${SDK_PACKAGE}`} label="the command" />
          </Step>
          <Step
            title={`Get the key for ${environmentName}`}
            body="It is made to be public, so it is safe to ship in your site."
          >
            {keyStep()}
          </Step>
          <Step
            title="Start it where your app starts"
            body={
              <>
                Put <code>data-operon-id</code> on anything you may want to
                count. The visual editor finds it there.
              </>
            }
          >
            <Code text={INIT} label="the code" />
            <p {...classes.textStyle}>
              For visitors and page views in Overview, add this line to{" "}
              <code>init</code>. It needs version 1.3.0 of the SDK or later, and
              is off without it. It keeps a random id in the visitor's browser
              from the first page on, so check whether you have to ask them
              first.
            </p>
            <Code text="pageViews: true," label="the line" />
          </Step>
          <Step
            title="Let the visual editor show your site"
            body={
              <>
                The editor opens your site in a frame. Send this response
                header, or add the address to the{" "}
                <code>Content-Security-Policy</code> you already have, and
                remove <code>X-Frame-Options</code>.
              </>
            }
          >
            <Code text={FRAME_HEADER} label="the header" />
            <p {...classes.textStyle}>
              For a site on your own computer, Chrome asks whether this console
              may reach your local network. Choose Allow, or the frame stays
              empty.
            </p>
          </Step>
          <Step
            title="Check that events arrive"
            body={`Open your app in ${environmentName} and click something you are counting.`}
          >
            {events.isError ? (
              <ErrorState onRetry={() => events.refetch()} />
            ) : lastEvent ? (
              <div {...classes.rowStyle}>
                <Badge color="success" dot>
                  Events are arriving
                </Badge>
                <span {...classes.textStyle}>
                  Last one: <code>{lastEvent.eventName}</code>,{" "}
                  {formatDateTime(lastEvent.receivedAt)}
                </span>
              </div>
            ) : (
              <>
                <div>
                  <Badge color="neutral" dot>
                    Nothing yet
                  </Badge>
                </div>
                <p {...classes.textStyle}>
                  This page keeps checking. If nothing comes, look at three
                  things: the key belongs to {environmentName}, at least one
                  tracker is on, and the element has the{" "}
                  <code>data-operon-id</code> attribute.
                </p>
                <p {...classes.textStyle}>
                  No events yet? Check your ad blocker. Many block analytics
                  requests, so turn it off for your site and reload.
                </p>
              </>
            )}
          </Step>
          {others.length > 0 && (
            <Step
              title="Do the same for the next environment"
              body="Ship the same code and change only the key. To make another environment's key, switch to it at the top of the page."
            >
              <Panel>
                {others.map((env) => (
                  <PanelRow
                    key={env.id}
                    label={env.name}
                    value={
                      minted[env.id] && (
                        <CopyValue
                          value={minted[env.id]}
                          label={`the key for ${env.name}`}
                        />
                      )
                    }
                  />
                ))}
              </Panel>
            </Step>
          )}
        </ol>
      </PageBody>
      <ConfirmModal
        isOpen={replacing}
        onClose={() => setReplacing(false)}
        onConfirm={() => createKey(environment?.id ?? "")}
        title={`Make another key for ${environmentName}?`}
        message="You see it once. The current key keeps working until you revoke it under API keys, so you can move your site over first."
        confirmText="Make key"
      />
    </Page>
  );
};

function Step({
  title,
  body,
  children,
}: {
  title: string;
  body: ReactNode;
  children: ReactNode;
}) {
  return (
    <li {...classes.stepStyle}>
      <h2 {...classes.titleStyle}>{title}</h2>
      <p {...classes.textStyle}>{body}</p>
      {children}
    </li>
  );
}

function Code({ text, label }: { text: string; label: string }) {
  return (
    <div {...classes.codeStyle}>
      <pre {...classes.preStyle}>{text}</pre>
      <CopyValue value={text} label={label}>
        {null}
      </CopyValue>
    </div>
  );
}
