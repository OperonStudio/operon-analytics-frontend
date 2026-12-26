import {
  Button,
  ConfirmModal,
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  LoadingRows,
  PageBody,
  Toggle,
  toast,
} from "@operonstudio/ui";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  deleteTrackerMutation,
  toggleTrackerMutation,
  trackersQuery,
} from "#/common/api/queries";
import { queryKeys } from "#/common/api/query-keys";
import { TRIGGERS, type Tracker } from "#/common/api/types";
import { useCan, useScope } from "#/common/scope";
import { Page } from "#/components/page";
import { PromoteTrackers } from "./promote";
import * as classes from "./style";

/** Every element bound to an event. They are made in the visual editor. */
export const TrackersModule = () => {
  const queryClient = useQueryClient();
  const { scope, environments } = useScope();
  const canEdit = useCan()("editor");
  const trackers = useQuery(trackersQuery(scope));
  const [search, setSearch] = useState("");
  const [isPromoting, setIsPromoting] = useState(false);
  const [deleting, setDeleting] = useState<Tracker | null>(null);

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.trackers(scope) });
  const toggle = useMutation({
    ...toggleTrackerMutation(scope),
    onSuccess: refresh,
    onError: () => toast.error("The tracker did not change. Try again."),
  });
  const remove = useMutation({
    ...deleteTrackerMutation(scope),
    onSuccess: () => {
      refresh();
      toast.success("Tracker deleted");
    },
    onError: () => toast.error("The tracker was not deleted. Try again."),
  });

  const query = search.trim().toLowerCase();
  const rows = (trackers.data ?? []).filter(
    (tracker) =>
      tracker.eventName.toLowerCase().includes(query) ||
      tracker.operonId.toLowerCase().includes(query),
  );

  const editor = canEdit && (
    <Link to="/visual-editor" style={{ textDecoration: "none" }}>
      <Button size="sm">Add in the visual editor</Button>
    </Link>
  );

  return (
    <Page
      title="Trackers"
      actions={
        trackers.data?.length ? (
          <>
            {(environments.data?.length ?? 0) > 1 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsPromoting(true)}
              >
                Promote
              </Button>
            )}
            {editor}
          </>
        ) : null
      }
    >
      <PageBody
        intro="Each tracker counts one thing people do on your site."
        tools={
          <Input
            type="search"
            aria-label="Filter trackers"
            placeholder="Filter by event or element"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        }
      >
        {trackers.isError ? (
          <ErrorState
            title="Trackers did not load"
            onRetry={() => trackers.refetch()}
          />
        ) : trackers.isPending ? (
          <LoadingRows />
        ) : trackers.data.length === 0 ? (
          <EmptyState
            title="No trackers yet"
            description="Open your site in the visual editor, click something, and give the event a name."
            action={editor}
          />
        ) : rows.length === 0 ? (
          <EmptyState title="No tracker matches that" />
        ) : (
          <DataTable
            label="Trackers"
            rows={rows}
            rowKey={(tracker) => tracker.id}
            columns={[
              {
                key: "event",
                header: "Event",
                cell: (tracker) => (
                  <>
                    <div {...classes.monoStyle}>{tracker.eventName}</div>
                    {tracker.sourceUrl && (
                      <div {...classes.sourceStyle}>{tracker.sourceUrl}</div>
                    )}
                  </>
                ),
              },
              {
                key: "element",
                header: "Element",
                cell: (tracker) => (
                  <span {...classes.monoStyle}>{tracker.operonId}</span>
                ),
              },
              {
                key: "trigger",
                header: "Counts on",
                cell: (tracker) =>
                  TRIGGERS.find((t) => t.value === tracker.trigger)?.label ??
                  tracker.trigger,
              },
              {
                key: "count",
                header: "All time",
                align: "right",
                cell: (tracker) => (tracker.firedCount ?? 0).toLocaleString(),
              },
              {
                key: "actions",
                header: "",
                align: "right",
                cell: (tracker) => (
                  <div {...classes.actionsStyle}>
                    <Toggle
                      size="sm"
                      aria-label={`Count ${tracker.eventName}`}
                      checked={tracker.enabled}
                      disabled={!canEdit}
                      onChange={() =>
                        toggle.mutate({
                          id: tracker.id,
                          enabled: !tracker.enabled,
                        })
                      }
                    />
                    {canEdit && (
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete ${tracker.eventName}`}
                        onClick={() => setDeleting(tracker)}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                ),
              },
            ]}
          />
        )}
      </PageBody>
      {isPromoting && <PromoteTrackers onClose={() => setIsPromoting(false)} />}
      <ConfirmModal
        isOpen={deleting !== null}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        title={`Delete ${deleting?.eventName}?`}
        message="It stops counting straight away. Events already counted stay in the log."
        confirmText="Delete tracker"
        isDestructive
      />
    </Page>
  );
};
