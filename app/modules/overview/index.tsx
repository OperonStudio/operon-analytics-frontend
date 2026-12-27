import {
  Button,
  DailyBars,
  EmptyState,
  ErrorState,
  formatDate,
  LoadingRows,
  PageBody,
  Panel,
  PanelRow,
  SegmentedControl,
  StatTile,
} from "@operonstudio/ui";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { pageViewsQuery } from "#/common/api/queries";
import type { NameCount, PageViews, Period } from "#/common/api/types";
import { SDK_PACKAGE } from "#/common/consoles";
import { useScope } from "#/common/scope";
import { Page } from "#/components/page";
import { countryOf, nameOf, share, totalOf } from "./names";
import * as classes from "./style";

const PERIODS: { value: Period; label: string }[] = [
  { value: "7", label: "7 days" },
  { value: "30", label: "30 days" },
  { value: "90", label: "90 days" },
];

/** Who came to the site, what they saw and where they came from. */
export const OverviewModule = () => {
  const { scope } = useScope();
  const [period, setPeriod] = useState<Period>("7");
  const views = useQuery(pageViewsQuery(scope, period));
  const hasAny = Boolean(views.data?.lastDay);

  const content = () => {
    if (views.isError) {
      return (
        <ErrorState
          title="Your page views did not load"
          onRetry={() => views.refetch()}
        />
      );
    }
    if (views.isPending) return <LoadingRows rows={4} height={88} />;
    if (!hasAny) return <NothingYet isInstalled={!!views.data.sdkSeenAt} />;
    return <Numbers data={views.data} />;
  };

  return (
    <Page title="Overview">
      <PageBody
        intro={hasAny && "Days are counted in UTC."}
        tools={
          hasAny && (
            <SegmentedControl
              label="Period"
              options={PERIODS}
              value={period}
              onChange={setPeriod}
            />
          )
        }
      >
        {content()}
      </PageBody>
    </Page>
  );
};

/** Off by default in the SDK, so this says how to turn it on. */
function NothingYet({ isInstalled }: { isInstalled: boolean }) {
  return (
    <EmptyState
      title={isInstalled ? "Page views are not on yet" : "No visitors yet"}
      description={
        isInstalled ? (
          <>
            The SDK is on your site and does not count pages by itself. Update{" "}
            {SDK_PACKAGE} to 1.3.0 or later and add <code>pageViews: true</code>{" "}
            to <code>init</code>.
          </>
        ) : (
          "Add the SDK to your site and turn page views on. This page then shows your visitors, their pages and where they came from."
        )
      }
      action={
        <Link to="/setup" style={{ textDecoration: "none" }}>
          <Button size="sm">See how to install it</Button>
        </Link>
      }
    />
  );
}

function Numbers({ data }: { data: PageViews }) {
  const perVisit = data.sessions > 0 ? data.views / data.sessions : 0;
  return (
    <>
      <div {...classes.tilesStyle}>
        <StatTile label="Visitors" value={data.visitors.toLocaleString()} />
        <StatTile label="Page views" value={data.views.toLocaleString()} />
        <StatTile
          label="Visits"
          value={data.sessions.toLocaleString()}
          footer={
            perVisit > 0 &&
            `${perVisit.toLocaleString(undefined, { maximumFractionDigits: 1 })} pages each`
          }
        />
      </div>
      <Panel title="Page views per day">
        {data.views > 0 ? (
          <DailyBars
            label="Page views per day"
            points={data.daily.map(({ date, views, visitors }) => ({
              date,
              count: views,
              note: `${visitors.toLocaleString()} ${visitors === 1 ? "visitor" : "visitors"}`,
            }))}
          />
        ) : (
          <p {...classes.quietStyle}>
            No page views in this period.{" "}
            {data.lastDay && `The last one was on ${formatDate(data.lastDay)}.`}
          </p>
        )}
      </Panel>
      {data.views > 0 && (
        <div {...classes.listsStyle}>
          <Names
            title="Top pages"
            unit="Page views"
            rows={data.pages}
            total={data.views}
          />
          <Names
            title="Sources"
            unit="Arrivals"
            rows={data.sources}
            empty="Nobody came from outside in this period."
          />
          <Names title="Devices" unit="Visits" rows={data.devices} />
          <Names title="Browsers" unit="Visits" rows={data.browsers} />
          {data.campaigns.length > 0 && (
            <Names
              title="Campaigns"
              unit="Arrivals"
              rows={data.campaigns}
              hint="Source / medium / campaign"
            />
          )}
          {data.countries.length > 0 && (
            <Names
              title="Countries"
              unit="Visits"
              rows={data.countries}
              labelOf={countryOf}
            />
          )}
        </div>
      )}
    </>
  );
}

interface NamesProps {
  title: string;
  /** What the numbers count. */
  unit: string;
  rows: NameCount[];
  /** What a share is of, when the rows are not all there is. */
  total?: number;
  labelOf?: (name: string) => string;
  hint?: string;
  empty?: string;
}

function Names({
  title,
  unit,
  rows,
  total = totalOf(rows),
  labelOf = nameOf,
  hint,
  empty = "Nothing in this period.",
}: NamesProps) {
  return (
    <Panel
      title={title}
      action={<span {...classes.unitStyle}>{unit}</span>}
      caption={hint}
    >
      {rows.length === 0 && <p {...classes.quietStyle}>{empty}</p>}
      {rows.map(({ name, count }) => (
        <PanelRow
          key={name}
          label={<span title={labelOf(name)}>{labelOf(name)}</span>}
          value={count.toLocaleString()}
          meta={<span {...classes.shareStyle}>{share(count, total)}</span>}
        />
      ))}
    </Panel>
  );
}
