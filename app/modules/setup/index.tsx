import {
  Badge,
  Button,
  ConfirmModal,
  CopyValue,
  ErrorState,
  LoadingRows,
  PageBody,
  Panel,
  PanelRow,
} from "@operonstudio/ui";
import { type ReactNode, useState } from "react";
import { SDK_PACKAGE } from "#/common/consoles";
import { useCan } from "#/common/scope";
import { Page } from "#/components/page";
import { useSetup } from "./hooks";
import * as classes from "./style";

const INIT = `import { init } from "${SDK_PACKAGE}";

init({
  uniqueId: "data-operon-id",
  apiKey: import.meta.env.VITE_OPERON_KEY,
});`;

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
              Replace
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
      <PageBody intro="Add the SDK once. After that, what gets counted is decided here, with no release.">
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
                  {new Date(lastEvent.receivedAt).toLocaleString("en-GB")}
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
              </>
            )}
          </Step>
          {others.length > 0 && (
            <Step
              title="Do the same for the next environment"
              body="Ship the same code and change only the key. To see or replace another environment's key, switch to it at the top of the page."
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
        title={`Replace the key for ${environmentName}?`}
        message="The old key stops working straight away, so sites that use it stop sending events until they have the new one."
        confirmText="Replace key"
        isDestructive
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
