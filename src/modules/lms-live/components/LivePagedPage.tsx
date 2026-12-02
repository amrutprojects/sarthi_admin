import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect, useState, type ReactNode } from 'react';
import { PageHead } from '../../../components/ui';
import ServerTable, { type ServerColumn } from '../../../components/tables/ServerTable';
import { lmsLiveKeys } from '../hooks/useLiveData';
import { LIVE_TABLE_PAGE_SIZE, type LiveQuery } from '../services/lmsLiveApi';
import type { LiveResult } from '../types/lmsLive.types';
import { labelOf } from '../utils/codes';
import { DataSourceBadge } from './DataSource';
import { LiveError } from './LiveListPage';

interface LivePagedTableProps<T> {
  /* Names the read in the query cache (lmsLiveKeys.read). */
  read: string;
  /* The screen's filters, as the API names them; a change starts again at page 1. */
  filters: LiveQuery;
  fetch: (q: LiveQuery) => Promise<LiveResult<T[]>>;
  columns: ServerColumn<T>[];
  rowKey: (row: T, index: number) => string;
  emptyText: string;
  /* Gets the fetch time of the shown page, for the page header's source line. */
  onFetched?: (fetchedAt: string | null) => void;
}

/*
 * One server-paged table of a live LMS read (MT-66): the LMS pages it, this shows one page with the pager. Loading,
 * error (with Retry; never local data) and empty states of its own. The previous page stays on screen while the next
 * one loads.
 */
export function LivePagedTable<T>({ read, filters, fetch, columns, rowKey, emptyText, onFetched }: LivePagedTableProps<T>) {
  const [page, setPage] = useState(1);
  const filterKey = JSON.stringify(filters);
  useEffect(() => setPage(1), [filterKey]);
  const q = useQuery({
    queryKey: lmsLiveKeys.read(read, filterKey, page),
    queryFn: () => fetch({ ...filters, page, limit: LIVE_TABLE_PAGE_SIZE }),
    retry: false,
    placeholderData: keepPreviousData,
  });
  const fetchedAt = q.data?.fetchedAt ?? null;
  useEffect(() => onFetched?.(fetchedAt), [fetchedAt, onFetched]);

  if (q.isPending)
    return (
      <p className="muted" role="status">
        Loading live data from the LMS…
      </p>
    );
  if (q.isError) return <LiveError error={q.error} onRetry={() => void q.refetch()} />;
  const rows = q.data.data;
  return (
    <ServerTable
      rows={rows}
      rowKey={(r) => rowKey(r, rows.indexOf(r))}
      columns={columns}
      meta={q.data.meta}
      page={page}
      onPage={setPage}
      fetching={q.isFetching}
      emptyText={emptyText}
    />
  );
}

interface LivePagedPageProps<T> extends Omit<LivePagedTableProps<T>, 'onFetched'> {
  title: string;
  crumbs: { l: string; link?: string }[];
  sub?: ReactNode;
  /* Filter controls above the table. */
  toolbar?: ReactNode;
  /* A line under the table (what the read does not cover). */
  note?: ReactNode;
}

/* A live LMS screen with one server-paged table: title, "Live from LMS" with the fetch time, filters, table, note. */
export function LivePagedPage<T>({ title, crumbs, sub, toolbar, note, ...table }: LivePagedPageProps<T>) {
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  useEffect(() => {
    document.title = `${title} — AMRUT × SUMAGO Admin`;
  }, [title]);
  return (
    <div className="page">
      <PageHead crumbs={crumbs} title={title} sub={sub} actions={<DataSourceBadge source="live" fetchedAt={fetchedAt} />} />
      {toolbar ? <div className="tw-mb-3 tw-flex tw-flex-wrap tw-items-center tw-gap-2">{toolbar}</div> : null}
      <LivePagedTable {...table} onFetched={setFetchedAt} />
      {note ? (
        <p className="muted mt8" style={{ fontSize: 12 }}>
          {note}
        </p>
      ) : null}
    </div>
  );
}

/* A select filter bound to one API value ('' = all). */
export function FilterSelect({
  label,
  value,
  onChange,
  options,
  all = 'All',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: readonly (string | { value: string; label: string })[];
  all?: string;
}) {
  return (
    <select className="inp sm tw-w-auto tw-max-w-full" aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
      <option value="">{all}</option>
      {options.map((o) => {
        const v = typeof o === 'string' ? o : o.value;
        const l = typeof o === 'string' ? labelOf(o) : o.label;
        return (
          <option key={v} value={v}>
            {l}
          </option>
        );
      })}
    </select>
  );
}

/*
 * A text filter applied on Enter or when the field loses focus (not on every key: each change is an LMS read).
 * `normalise` turns the typed text into the API's form (e.g. upper case batch codes); an invalid value is not sent.
 */
export function FilterText({
  label,
  placeholder,
  value,
  onChange,
  pattern,
  normalise = (v) => v.trim(),
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  pattern?: RegExp;
  normalise?: (v: string) => string;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const v = normalise(text);
  const invalid = v !== '' && !!pattern && !pattern.test(v);
  const apply = () => {
    if (!invalid && v !== value) onChange(v);
  };
  return (
    <input
      type="search"
      className="inp sm tw-min-w-0 tw-flex-1 sm:tw-w-48 sm:tw-flex-none"
      aria-label={label}
      aria-invalid={invalid || undefined}
      title={invalid ? `${label}: not a valid value` : undefined}
      placeholder={placeholder}
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={apply}
      onKeyDown={(e) => {
        if (e.key === 'Enter') apply();
      }}
    />
  );
}
