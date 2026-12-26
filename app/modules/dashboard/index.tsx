import {
  Badge,
  Button,
  DailyBars,
  DataTable,
  EmptyState,
  ErrorState,
  formatDate,
  LoadingRows,
  MetricHeadline,
  PageBody,
  Panel,
  StatTile,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { overviewQuery, trackersQuery } from "#/common/api/queries";
import {
  type Overview,
  TRIGGERS,
  type Tracker,
  weekTotal,
} from "#/common/api/types";
import { useScope } from "#/common/scope";
import { Page } from "#/components/page";
import * as classes from "./style";

const OpenEditor = () => (
  <Link to="/visual-editor" style={{ textDecoration: "none" }}>
    <Button size="sm">Pick something to count</Button>
  </Link>
);

/** What this project received, and one event of it up close. */
export const DashboardModule = () => {
  const { scope } = useScope();
  const overview = useQuery(overviewQuery(scope));
  const trackers = useQuery(trackersQuery(scope));
  const [pickedId, setPickedId] = useState("");
  const picked =
    trackers.data?.find((tracker) => tracker.id === pickedId) ??
    trackers.data?.[0];

  const content = () => {
    if (overview.isError || trackers.isError) {
      return (
        <ErrorState
          title="Your events did not load"
          onRetry={() => {
            overview.refetch();
            trackers.refetch();
          }}
        />
      );
    }
    if (overview.isPending || trackers.isPending) {
      return <LoadingRows rows={4} height={88} />;
    }
    if (trackers.data.length === 0 && overview.data.totalEvents === 0) {
      return (
        <EmptyState
          title="Nothing is being counted yet"
          description="Open your site in the visual editor, choose a button or an image, and give the event a name."
          action={<OpenEditor />}
        />
      );
    }
    return (
      <>
        <div {...classes.tilesStyle}>
          <StatTile
            label="Events, last 7 days"
            value={weekTotal(overview.data).toLocaleString()}
            footer={`${overview.data.totalEvents.toLocaleString()} all time`}
          />
          <StatTile
            label="Visitors, last 7 days"
            value={overview.data.uniqueVisitors.toLocaleString()}
          />
          <StatTile
            label="Counting now"
            value={overview.data.activeTrackers.toLocaleString()}
            footer={`${trackers.data.length.toLocaleString()} in total`}
          />
        </div>
        <Panel title="Events per day">
          <Week overview={overview.data} label="Events per day" />
        </Panel>
        {trackers.data.length > 0 && (
          <DataTable
            label="Trackers"
            rows={trackers.data}
            rowKey={(tracker) => tracker.id}
            selectedKey={picked?.id}
            columns={[
              {
                key: "event",
                header: "Event",
                cell: (tracker) => (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-pressed={tracker.id === picked?.id}
                    onClick={() => setPickedId(tracker.id)}
                    className={classes.eventButtonStyle.className}
                  >
                    {tracker.eventName}
                  </Button>
                ),
              },
              {
                key: "last",
                header: "Last counted",
                cell: (tracker) =>
                  tracker.lastFiredAt
                    ? formatDate(tracker.lastFiredAt)
                    : "Never",
              },
              {
                key: "count",
                header: "All time",
                align: "right",
                cell: (tracker) => (tracker.firedCount ?? 0).toLocaleString(),
              },
            ]}
          />
        )}
      </>
    );
  };

  return (
    <Page title="Events" actions={picked && <OpenEditor />}>
      <div {...(picked ? classes.columnsStyle : classes.singleStyle)}>
        <PageBody>{content()}</PageBody>
        {picked && <TrackerPanel key={picked.id} tracker={picked} />}
      </div>
    </Page>
  );
};

/** Seven bars, or when the last event was if the week had none. */
function Week({ overview, label }: { overview: Overview; label: string }) {
  if (weekTotal(overview) > 0) {
    return <DailyBars label={label} points={overview.daily} />;
  }
  return (
    <p {...classes.quietStyle}>
      No events in this period.{" "}
      {overview.lastEventAt
        ? `The last one arrived on ${formatDate(overview.lastEventAt)}.`
        : "None have arrived so far."}
    </p>
  );
}

function TrackerPanel({ tracker }: { tracker: Tracker }) {
  const { scope } = useScope();
  const overview = useQuery(overviewQuery(scope, tracker.id));
  const trigger = TRIGGERS.find((t) => t.value === tracker.trigger);

  return (
    <aside {...classes.panelStyle} aria-label={tracker.eventName}>
      <div>
        <div {...classes.nameRowStyle}>
          <h2 {...classes.nameStyle}>{tracker.eventName}</h2>
          <Badge color={tracker.enabled ? "success" : "neutral"} dot>
            {tracker.enabled ? "Counting" : "Paused"}
          </Badge>
        </div>
        <p {...classes.quietStyle}>
          Counts when {trigger?.hint ?? tracker.trigger}
        </p>
      </div>
      {overview.isError ? (
        <ErrorState onRetry={() => overview.refetch()} />
      ) : overview.isPending ? (
        <LoadingRows rows={2} height={72} />
      ) : (
        <>
          <MetricHeadline
            label="In the last 7 days"
            value={weekTotal(overview.data).toLocaleString()}
          />
          <Week
            overview={overview.data}
            label={`${tracker.eventName} per day`}
          />
        </>
      )}
      <dl {...classes.factsStyle}>
        <dt>Element</dt>
        <dd>{tracker.operonId}</dd>
        {tracker.sourceUrl && (
          <>
            <dt>Picked on</dt>
            <dd>{tracker.sourceUrl}</dd>
          </>
        )}
      </dl>
    </aside>
  );
}
