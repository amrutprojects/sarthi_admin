import type { ReactNode } from 'react';
import { Kpi, NO_VALUE, NoDataLabel } from '../../../components/ui';
import type { LmsSummaryState } from '../hooks/useLiveData';
import { fetchedAtLabel } from '../utils/format';
import { LMS_SUMMARY_TEXT, lmsFigures, type LmsFigures } from '../utils/summary';
import { DataSourceBadge } from './DataSource';
import { LiveError } from './LiveListPage';

interface LmsKpiProps {
  label: string;
  summary: LmsSummaryState;
  /* The figure, or null when the LMS does not send it. */
  pick: (f: LmsFigures) => number | null;
  /* Shown under the figure once it is loaded. */
  sub?: (f: LmsFigures) => ReactNode;
  format?: (n: number) => string;
  tone?: string;
  link?: string;
}

/*
 * A KPI tile filled from the LMS summary. Loading "…"; live data off, an error or a figure the LMS does not send: "—"
 * with the reason (never an invented 0). The tooltip says where the figure comes from and when it was fetched.
 */
export function LmsKpi({ label, summary, pick, sub, format, tone, link }: LmsKpiProps) {
  if (summary.status === 'pending') return <Kpi label={label} value="…" tone={tone} />;
  if (summary.status !== 'ok' || !summary.data) {
    const text = summary.status === 'off' ? LMS_SUMMARY_TEXT.off : LMS_SUMMARY_TEXT.error;
    return <Kpi label={label} value={NO_VALUE} sub={<NoDataLabel text={text} />} />;
  }
  const f = lmsFigures(summary.data);
  const v = pick(f);
  if (v === null) return <Kpi label={label} value={NO_VALUE} sub={<NoDataLabel text={LMS_SUMMARY_TEXT.notReported} />} />;
  return (
    <Kpi
      label={label}
      value={format ? format(v) : v}
      tone={tone}
      sub={sub ? sub(f) : undefined}
      link={link}
      title={`From the LMS, fetched ${fetchedAtLabel(summary.fetchedAt)}`}
    />
  );
}

/*
 * The source line under a group of LMS tiles: "Live from LMS" with the fetch time, why the tiles show "—" while live data
 * is off, or the error with Retry (never replaced by other data).
 */
export function LmsSummarySource({ summary, figures }: { summary: LmsSummaryState; figures: string }) {
  if (summary.status === 'pending') return null;
  if (summary.status === 'error') return <LiveError error={summary.error} onRetry={summary.refetch} />;
  if (summary.status === 'off')
    return (
      <div className="fs11 muted mb14" data-testid="lms-summary-source">
        {figures} are read from the LMS. Live LMS data is switched off, so they show “—”. Switch on “Show live LMS data” in System Settings
        to see them.
      </div>
    );
  return (
    <div className="fs11 muted mb14" data-testid="lms-summary-source">
      <DataSourceBadge source="live" fetchedAt={summary.fetchedAt} /> {figures} are from the LMS.
    </div>
  );
}
