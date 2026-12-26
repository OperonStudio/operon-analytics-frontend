import {
  Alert,
  Badge,
  Button,
  Field,
  Input,
  Select,
  toast,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import {
  checkProperties,
  interpolate,
  sampleValue,
} from "#/common/api/interpolation";
import { contextVariablesQuery } from "#/common/api/queries";
import { triggersFor } from "#/common/api/types";
import { useCan, useScope } from "#/common/scope";
import type { VisualEditor } from "../hooks";
import * as classes from "../style";
import {
  DEFAULT_TRIGGER_CONFIG,
  type Trigger,
  type TriggerConfig,
} from "../types";
import { PropertiesEditor } from "./PropertiesEditor";

/** Decides what counting the selected element means. */
export const EventInspector = ({ editor }: { editor: VisualEditor }) => {
  const selected = editor.selected;
  const existing = selected ? editor.bindings[selected.operonId] : undefined;

  const [eventName, setEventName] = useState("");
  const [trigger, setTrigger] = useState<Trigger>("click");
  const [triggerConfig, setTriggerConfig] = useState<TriggerConfig>({});
  const [properties, setProperties] = useState("{}");

  const { scope } = useScope();
  const canEdit = useCan()("editor");
  const { data: variables = [] } = useQuery(
    contextVariablesQuery(scope.workspaceId),
  );

  // The SDK reports what the element can do, so a trigger that could never
  // fire on it is never offered.
  const triggerOptions = useMemo(
    () => triggersFor(selected?.capabilities),
    [selected?.capabilities],
  );
  const available = triggerOptions.filter((t) => !t.unavailableReason);
  const unavailable = triggerOptions.filter((t) => t.unavailableReason);

  const check = useMemo(
    () => checkProperties(properties, variables),
    [properties, variables],
  );

  const preview = useMemo(() => {
    if (check.resolved.length === 0) return null;
    const values = Object.fromEntries(
      variables.map((v) => [v.name, sampleValue(v)]),
    );
    return interpolate(properties, values);
  }, [properties, variables, check.resolved.length]);

  // Re-seed when the selection changes, so the pane always describes the
  // element that is actually selected.
  useEffect(() => {
    setEventName(existing?.eventName ?? "");
    const nextTrigger = existing?.trigger ?? "click";
    setTrigger(nextTrigger);
    setTriggerConfig(
      existing?.triggerConfig ?? DEFAULT_TRIGGER_CONFIG[nextTrigger],
    );
    setProperties(existing?.properties ?? "{}");
  }, [existing]);

  if (!selected) {
    return (
      <section {...classes.panelStyle} aria-label="Event">
        <h2 {...classes.panelTitleStyle}>Event</h2>
        <p {...classes.quietStyle}>
          Choose an element from the list, or pick one on the page itself.
        </p>
      </section>
    );
  }

  const definition = available.find(
    (t) => t.definition.value === trigger,
  )?.definition;

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (!eventName.trim()) {
      toast.error("Give the event a name");
      return;
    }
    editor.bind(selected.operonId, {
      eventName: eventName.trim(),
      trigger,
      triggerConfig,
      properties,
    });
  };

  return (
    <section {...classes.panelStyle} aria-label="Event">
      <div {...classes.panelHeaderStyle}>
        <h2 {...classes.elementStyle}>{selected.operonId}</h2>
        <Badge color={existing ? "success" : "neutral"} dot>
          {existing ? "Counting" : "Not counted"}
        </Badge>
      </div>
      {selected.text && <p {...classes.quietStyle}>“{selected.text}”</p>}
      {editor.visibility === "hidden" && (
        <Alert variant="info">
          It is on the page but not showing, perhaps in a closed menu or tab.
          You can still count it.
        </Alert>
      )}
      {editor.visibility === "missing" && (
        <Alert variant="warning">
          It is no longer on the page. It may only show at times, or its
          data-operon-id was removed.
        </Alert>
      )}
      <form onSubmit={save} {...classes.formStyle}>
        <Field
          label="Event name"
          htmlFor="event-name"
          required
          hint="What you will look for in the numbers."
        >
          <Input
            id="event-name"
            value={eventName}
            onChange={(event) => setEventName(event.target.value)}
            placeholder="checkout_started"
            readOnly={!canEdit}
            fullWidth
          />
        </Field>
        <Field
          label="Counts on"
          htmlFor="event-trigger"
          hint={
            <>
              Counts when {definition?.hint}.
              {unavailable.length > 0 &&
                ` Not possible on this <${selected.tag}>: ${unavailable
                  .map((t) => t.definition.label.toLowerCase())
                  .join(", ")}.`}
            </>
          }
        >
          <Select
            id="event-trigger"
            value={trigger}
            disabled={!canEdit}
            options={available.map((t) => ({
              value: t.definition.value,
              label: t.definition.label,
            }))}
            onChange={(event) => {
              const next = event.target.value as Trigger;
              setTrigger(next);
              setTriggerConfig(DEFAULT_TRIGGER_CONFIG[next]);
            }}
          />
        </Field>
        <TriggerSettings
          trigger={trigger}
          config={triggerConfig}
          onChange={setTriggerConfig}
        />
        <Field
          label="Properties"
          htmlFor="event-properties"
          hint={
            check.errors[0] ?? (
              <>
                Sent with the event. Write <code>{"{{ name }}"}</code> to send a
                context variable.
              </>
            )
          }
        >
          <PropertiesEditor
            value={properties}
            onChange={setProperties}
            variables={variables}
            isReadOnly={!canEdit}
          />
        </Field>
        {preview && (
          <div>
            <p {...classes.quietStyle}>For example, this is sent:</p>
            <pre {...classes.previewStyle}>{preview}</pre>
          </div>
        )}
        {canEdit && (
          <div {...classes.actionsStyle}>
            <Button
              type="submit"
              disabled={check.errors.length > 0}
              loading={editor.isSaving}
            >
              {existing ? "Save" : "Start counting"}
            </Button>
            {existing && (
              <Button
                variant="ghost"
                onClick={() => editor.unbind(selected.operonId)}
              >
                Stop counting
              </Button>
            )}
          </div>
        )}
      </form>
    </section>
  );
};

/** Hover and visibility need a threshold, or every passing cursor counts. */
function TriggerSettings({
  trigger,
  config,
  onChange,
}: {
  trigger: Trigger;
  config: TriggerConfig;
  onChange: (next: TriggerConfig) => void;
}) {
  if (trigger === "visible") {
    return (
      <div {...classes.settingsStyle}>
        <Field label="Percent on screen" htmlFor="visible-threshold">
          <Input
            id="visible-threshold"
            type="number"
            min={1}
            max={100}
            value={config.thresholdPercent ?? 50}
            onChange={(event) =>
              onChange({
                ...config,
                thresholdPercent: event.target.valueAsNumber || undefined,
              })
            }
          />
        </Field>
        <Field label="For, in ms" htmlFor="visible-duration">
          <Input
            id="visible-duration"
            type="number"
            min={0}
            step={100}
            value={config.minDurationMs ?? 1000}
            onChange={(event) =>
              onChange({
                ...config,
                minDurationMs: event.target.valueAsNumber || 0,
              })
            }
          />
        </Field>
      </div>
    );
  }
  if (trigger === "hover") {
    return (
      <Field label="The pointer rests for, in ms" htmlFor="hover-dwell">
        <Input
          id="hover-dwell"
          type="number"
          min={0}
          step={100}
          value={config.dwellMs ?? 1000}
          onChange={(event) =>
            onChange({ ...config, dwellMs: event.target.valueAsNumber || 0 })
          }
        />
      </Field>
    );
  }
  return null;
}
