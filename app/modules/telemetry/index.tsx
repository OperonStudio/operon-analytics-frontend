import {
  DataTable,
  EmptyState,
  ErrorState,
  Input,
  LoadingRows,
  PageBody,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { eventsQuery } from "#/common/api/queries";
import { TRIGGERS } from "#/common/api/types";
import { useScope } from "#/common/scope";
import { Page } from "#/components/page";
import * as classes from "./style";

const time = (value: string) =>
  new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

/**
 * Events as they arrive, newest first, refreshed on a timer: this page answers
 * "did the thing I just clicked arrive?".
 */
export const TelemetryLogsView = () => {
  const { scope } = useScope();
  const events = useQuery(eventsQuery(scope));
  const [search, setSearch] = useState("");

  const query = search.trim().toLowerCase();
  const rows = (events.data ?? []).filter((event) =>
    [event.eventName, event.operonId, event.url].some((text) =>
      text.toLowerCase().includes(query),
    ),
  );

  return (
    <Page title="Event log">
      <PageBody
        intro="The latest 100 events, newest first, updated as they arrive."
        tools={
          <Input
            type="search"
            aria-label="Filter events"
            placeholder="Filter events"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        }
      >
        {events.isError ? (
          <ErrorState
            title="The log did not load"
            onRetry={() => events.refetch()}
          />
        ) : events.isPending ? (
          <LoadingRows rows={8} />
        ) : events.data.length === 0 ? (
          <EmptyState
            title="Nothing has arrived yet"
            description="Once a page with the Operon SDK counts something, it shows up here within a few seconds."
          />
        ) : rows.length === 0 ? (
          <EmptyState title="No event matches that" />
        ) : (
          <DataTable
            label="Events"
            rows={rows}
            rowKey={(event) => event.id}
            columns={[
              {
                key: "time",
                header: "When",
                cell: (event) => (
                  <time dateTime={event.receivedAt} {...classes.timeStyle}>
                    {time(event.receivedAt)}
                  </time>
                ),
              },
              {
                key: "event",
                header: "Event",
                cell: (event) => (
                  <>
                    <div {...classes.monoStyle}>{event.eventName}</div>
                    {event.properties &&
                      Object.keys(event.properties).length > 0 && (
                        <div {...classes.detailStyle}>
                          {JSON.stringify(event.properties)}
                        </div>
                      )}
                  </>
                ),
              },
              {
                key: "trigger",
                header: "Counted on",
                cell: (event) =>
                  event.source === "server"
                    ? "Your server"
                    : (TRIGGERS.find((t) => t.value === event.trigger)?.label ??
                      event.trigger),
              },
              {
                key: "page",
                header: "Page",
                cell: (event) => (
                  <span {...classes.detailStyle}>{event.url}</span>
                ),
              },
            ]}
          />
        )}
      </PageBody>
    </Page>
  );
};
