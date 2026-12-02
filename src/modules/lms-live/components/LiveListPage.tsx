import { useQuery } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { Callout, PageHead } from '../../../components/ui';
import DataTable, { type Column, type SearchKey } from '../../../components/tables/DataTable';
import { ApiError } from '../../../services/api-client';
import { messageForCode, userMessage } from '../../../services/error-messages';
import type { LiveResult } from '../types/lmsLive.types';
import { DataSourceBadge } from './DataSource';

/*
 * The error state of a live screen: what failed (the catalogue sentence for its code, error-messages.ts) and a retry.
 * Never replaced by local data. The LMS request reference stays, for support.
 */
export function LiveError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  const code = error instanceof ApiError ? error.code : 'ERROR';
  const requestId = error instanceof ApiError ? error.details.find((d) => d.field === 'lmsRequestId')?.message : undefined;
  /* The LMS key works but lacks this read's scope: name the scope, so the administrator knows what to add. */
  const scope =
    code === 'LMS_SCOPE_MISSING' && error instanceof ApiError ? error.details.find((d) => d.field === 'scope')?.message : undefined;
  const text = scope
    ? `The LMS key of this panel lacks the scope “${scope}” this screen needs. Ask the LMS administrator to add it to the Amrut tenant key.`
    : error instanceof ApiError
      ? userMessage(error.message, code, error.status)
      : messageForCode(code, -1);
  return (
    <div role="alert">
      <Callout tone="err" title={scope ? 'The LMS key lacks a scope' : 'Live LMS data could not be loaded'}>
        <div>{text}</div>
        <div className="muted mt8" style={{ fontSize: 12 }}>
          No local data is shown while live data is switched on.
          {requestId ? ` Reference for support: ${requestId}.` : ''}
        </div>
        <button type="button" className="btn sm mt10" onClick={onRetry}>
          Retry
        </button>
      </Callout>
    </div>
  );
}

interface LiveListPageProps<R, T> {
  title: string;
  crumbs: { l: string; link?: string }[];
  sub?: string;
  queryKey: readonly unknown[];
  queryFn: () => Promise<LiveResult<R>>;
  rows: (data: R) => T[];
  columns: Column<T>[];
  search?: SearchKey<T>[];
  exportName: string;
  emptyMsg?: string;
  /* Controls above the table (e.g. a group-by select). */
  toolbar?: ReactNode;
  /* Extra line under the table (gaps of the live source). */
  note?: ReactNode;
  /* Opens a row's detail screen ("#/route"). */
  rowLink?: (row: T) => string | null;
}

/* A live LMS screen: the page title, the "Live from LMS" badge with the fetch time, and one table of one live answer. */
export function LiveListPage<R, T>(p: LiveListPageProps<R, T>) {
  const q = useQuery({ queryKey: p.queryKey, queryFn: p.queryFn, retry: false });
  useEffect(() => {
    document.title = `${p.title} — AMRUT × SUMAGO Admin`;
  }, [p.title]);
  const total = q.data?.meta?.total;
  const rows = q.data ? p.rows(q.data.data) : [];
  return (
    <div className="page">
      <PageHead
        crumbs={p.crumbs}
        title={p.title}
        sub={p.sub}
        actions={q.isSuccess ? <DataSourceBadge source="live" fetchedAt={q.data.fetchedAt} /> : <DataSourceBadge source="live" />}
      />
      {p.toolbar}
      {q.isPending ? (
        <p className="muted" role="status">
          Loading live data from the LMS…
        </p>
      ) : q.isError ? (
        <LiveError error={q.error} onRetry={() => void q.refetch()} />
      ) : (
        <>
          <DataTable
            rows={rows}
            columns={p.columns}
            search={p.search}
            exportName={p.exportName}
            rowLink={p.rowLink}
            emptyMsg={p.emptyMsg ?? 'The LMS has no records yet.'}
          />
          {total !== undefined && total > rows.length ? (
            <p className="muted mt8" style={{ fontSize: 12 }}>
              Showing the first {rows.length} of {total} records from the LMS.
            </p>
          ) : null}
          {p.note ? (
            <p className="muted mt8" style={{ fontSize: 12 }}>
              {p.note}
            </p>
          ) : null}
        </>
      )}
    </div>
  );
}
