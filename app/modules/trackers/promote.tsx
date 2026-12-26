import {
  Button,
  Checkbox,
  changeLines,
  Diff,
  ErrorState,
  errorText,
  Field,
  LoadingRows,
  Modal,
  Select,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { promoteTrackersMutation, promotionQuery } from "#/common/api/queries";
import { queryKeys } from "#/common/api/query-keys";
import type { TrackerDiff } from "#/common/api/types";
import { useCan, useScope } from "#/common/scope";
import * as classes from "./style";

/** The settings by the names the editor uses. */
const NAMES: Record<string, string> = {
  eventName: "Event",
  trigger: "Counts on",
  thresholdPercent: "Percent on screen",
  minDurationMs: "For, in ms",
  dwellMs: "Pointer rests for, in ms",
  properties: "Details",
  enabled: "Counting",
};

/**
 * Copies trackers into another environment, after showing what each one changes
 * there.
 */
export function PromoteTrackers({ onClose }: { onClose: () => void }) {
  const { scope, environments, environment } = useScope();
  const isOwner = useCan()("owner");
  const queryClient = useQueryClient();
  const [target, setTarget] = useState("");
  const [skipped, setSkipped] = useState<string[]>([]);
  const targets = (environments.data ?? []).filter(
    ({ id }) => id !== scope.environmentId,
  );
  const targetName = targets.find(({ id }) => id === target)?.name;
  const here = environment?.name ?? "this environment";

  const changes = useQuery(promotionQuery(scope, target));
  const chosen = (changes.data?.trackers ?? []).filter(
    ({ id }) => !skipped.includes(id),
  );

  const promote = useMutation({
    ...promoteTrackersMutation(scope),
    onSuccess: async ({ promoted }) => {
      await queryClient.invalidateQueries({
        queryKey: queryKeys.trackers({ ...scope, environmentId: target }),
      });
      toast.success(
        `${promoted} ${promoted === 1 ? "tracker is" : "trackers are"} now in ${targetName}`,
      );
      onClose();
    },
    onError: (err) => {
      changes.refetch();
      toast.error(errorText(err, "Nothing was promoted. Try again."));
    },
  });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Promote trackers"
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          {isOwner && (
            <Button
              disabled={chosen.length === 0}
              loading={promote.isPending}
              onClick={() =>
                promote.mutate({
                  targetEnvironmentId: target,
                  trackerIds: chosen.map(({ id }) => id),
                })
              }
            >
              {chosen.length > 0
                ? `Promote ${chosen.length} to ${targetName}`
                : "Promote"}
            </Button>
          )}
        </>
      }
    >
      <div {...classes.promoteStyle}>
        <Field label={`Copy from ${here} to`} htmlFor="promote-target">
          <Select
            id="promote-target"
            value={target}
            onChange={(event) => {
              setTarget(event.target.value);
              setSkipped([]);
            }}
            options={[
              { value: "", label: "Choose an environment" },
              ...targets.map(({ id, name }) => ({ value: id, label: name })),
            ]}
          />
        </Field>
        {!target ? (
          <p {...classes.quietStyle}>
            Choose an environment to see what would change there.
          </p>
        ) : changes.isError ? (
          <ErrorState onRetry={() => changes.refetch()} />
        ) : changes.isPending ? (
          <LoadingRows rows={3} />
        ) : (
          <>
            <p {...classes.quietStyle}>
              {summary(changes.data, targetName ?? "")}
              {!isOwner && " Only an owner can promote."}
            </p>
            <div>
              {changes.data.trackers.map((tracker) => (
                <TrackerChanges
                  key={tracker.id}
                  tracker={tracker}
                  isChosen={!skipped.includes(tracker.id)}
                  onChoose={
                    isOwner
                      ? (isChosen) =>
                          setSkipped((ids) =>
                            isChosen
                              ? ids.filter((id) => id !== tracker.id)
                              : [...ids, tracker.id],
                          )
                      : undefined
                  }
                />
              ))}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

function summary(
  { trackers, onlyInTarget }: { trackers: TrackerDiff[]; onlyInTarget: number },
  target: string,
) {
  const start =
    trackers.length === 0
      ? `Nothing to copy: ${target} already matches.`
      : `Red is how it is in ${target} now, green is how it becomes. It counts that way within a minute, without a release.`;
  return onlyInTarget === 0
    ? start
    : `${start} ${onlyInTarget} more ${onlyInTarget === 1 ? "is" : "are"} only in ${target} and ${onlyInTarget === 1 ? "stays" : "stay"}.`;
}

function TrackerChanges({
  tracker,
  isChosen,
  onChoose,
}: {
  tracker: TrackerDiff;
  isChosen: boolean;
  onChoose?: (isChosen: boolean) => void;
}) {
  return (
    <Diff
      title={
        onChoose ? (
          <Checkbox
            checked={isChosen}
            onChange={(event) => onChoose(event.target.checked)}
            label={`${tracker.eventName} on ${tracker.operonId}`}
          />
        ) : (
          `${tracker.eventName} on ${tracker.operonId}`
        )
      }
      meta={tracker.isNew ? "New" : "Changed"}
      lines={changeLines(
        tracker.changes.map((change) => ({
          ...change,
          path: NAMES[change.path] ?? change.path,
        })),
      )}
    />
  );
}
