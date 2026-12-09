import { Link } from 'react-router-dom';
import { fmtDateTime } from '../../../components/feedback/apiFeedback';
import ServerTable, { type ServerColumn, type ServerSort } from '../../../components/tables/ServerTable';
import { Badge, PageHead, fmt } from '../../../components/ui';
import CentreFilter from '../components/CentreFilter';
import { ApprovalNav, ForWhom, LoadProblem, Loading, StageCounts, Wrap } from '../components/common';
import { useIppCrumbs } from '../hooks/useIppCrumbs';
import { useApprovalSummary, useBatches, useIppDistricts } from '../hooks/useIppApprovals';
import { useDebouncedSearch, useExistingPage, useListParams } from '../hooks/useListParams';
import { BATCH_STATUS_LABEL, BATCH_STATUS_TONE } from '../labels';
import { BATCH_STATUSES, type BatchRow, type BatchSort } from '../types/ippApprovals.types';
import { batchPath, centreParam, useTitle } from '../utils';

const PAGE_SIZE = 25;
const SORTS: readonly BatchSort[] = ['receivedAt', 'name'];

/* As IPP sends it: not started, ongoing since …, ended on …; "—" from an older API. */
export function BatchStatusCell({ batch }: { batch: BatchRow }) {
  if (!batch.status) return <>—</>;
  const when = batch.status === 'ONGOING' ? batch.startedAt : batch.status === 'ENDED' ? batch.endedAt : null;
  return (
    <>
      <Badge tone={BATCH_STATUS_TONE[batch.status]}>{BATCH_STATUS_LABEL[batch.status]}</Badge>
      {when ? (
        <div className="muted fs12">
          {batch.status === 'ONGOING' ? 'Since' : 'On'} {fmtDateTime(when)}
        </div>
      ) : null}
    </>
  );
}

const COLUMNS: ServerColumn<BatchRow>[] = [
  {
    key: 'name',
    label: 'Batch',
    sortKey: 'name',
    render: (b) => (
      <>
        <Link to={batchPath(b.id)} className="lnk">
          {b.name}
        </Link>
        <div className="mono fs12">{b.code}</div>
      </>
    ),
  },
  { key: 'district', label: 'District', render: (b) => b.district.name },
  {
    key: 'centre',
    label: 'Centre',
    render: (b) => (
      <Wrap min={88}>
        {b.centre.name}
        <div className="mono fs12 muted">{b.centre.code}</div>
      </Wrap>
    ),
  },
  { key: 'students', label: 'Students', render: (b) => fmt(b.students) },
  { key: 'status', label: 'Batch status', render: (b) => <BatchStatusCell batch={b} /> },
  {
    key: 'stages',
    label: 'Where they are now',
    render: (b) => (
      <Wrap min={180}>
        <StageCounts stages={b.stages} />
      </Wrap>
    ),
  },
  { key: 'toDecide', label: 'To decide', render: (b) => (b.toDecide ? <b>{fmt(b.toDecide)}</b> : '0') },
  { key: 'receivedAt', label: 'Received', sortKey: 'receivedAt', render: (b) => fmtDateTime(b.receivedAt) },
  {
    key: 'actions',
    label: 'Actions',
    render: (b) => (
      <Link to={batchPath(b.id)} className="btn xs tw-relative">
        Open
        <ForWhom>{`batch ${b.code}`}</ForWhom>
      </Link>
    ),
  },
];

/* The batches IPP has sent: a batch is listed when the user may see at least one of its applications. */
export default function BatchesPage() {
  useTitle('IPP batches');
  const { text, id, oneOf, page, update } = useListParams();
  const search = text('q');
  const districtId = id('district');
  const centreCode = centreParam(text);
  const status = oneOf('status', BATCH_STATUSES);
  const sortBy = oneOf('sort', SORTS);
  const sortOrder = oneOf('dir', ['ASC', 'DESC'] as const) ?? 'ASC';
  const sort: ServerSort | undefined = sortBy ? { sortBy, sortOrder } : undefined;
  const [searchInput, setSearchInput] = useDebouncedSearch(search, (q) => update({ q }));

  const summary = useApprovalSummary();
  const crumbs = useIppCrumbs({ l: 'Batches' });
  const own = summary.data?.districts;
  const allDistricts = useIppDistricts(summary.isSuccess && !own);
  const districts = own ?? allDistricts.data ?? [];
  const list = useBatches({
    page,
    limit: PAGE_SIZE,
    search: search || undefined,
    status,
    districtId: districtId || undefined,
    centreCode: centreCode || undefined,
    sortBy,
    sortOrder: sortBy ? sortOrder : undefined,
  });
  useExistingPage(page, list.isPlaceholderData ? undefined : list.data?.meta.totalPages, (p) => update({ page: String(p) }));

  return (
    <div className="page">
      <PageHead
        crumbs={crumbs}
        title="IPP Batches"
        sub="Batches of student forms sent by the IPP Auditor. Counts cover the applications you may see."
      />
      <ApprovalNav current="batches" />

      <div className="filterbar" role="search" aria-label="Filter batches">
        <div className="fld">
          <label htmlFor="ipp-batch-q">Search</label>
          <input
            id="ipp-batch-q"
            className="inp"
            placeholder="Code, name or centre"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <div className="fld">
          <label htmlFor="ipp-batch-district">District</label>
          <select id="ipp-batch-district" className="inp" value={districtId} onChange={(e) => update({ district: e.target.value })}>
            <option value="">All districts</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
            {districtId && !districts.some((d) => d.id === districtId) ? <option value={districtId}>Selected district</option> : null}
          </select>
        </div>
        <CentreFilter id="ipp-batch-centre" value={centreCode} onChange={(centre) => update({ centre })} />
        <div className="fld">
          <label htmlFor="ipp-batch-status">Batch status</label>
          <select id="ipp-batch-status" className="inp" value={status ?? ''} onChange={(e) => update({ status: e.target.value })}>
            <option value="">Any batch status</option>
            {BATCH_STATUSES.map((s) => (
              <option key={s} value={s}>
                {BATCH_STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="fb-actions">
          <button
            type="button"
            className="btn"
            onClick={() => {
              setSearchInput('');
              update({ q: '', district: '', centre: '', status: '' });
            }}
          >
            Reset
          </button>
        </div>
      </div>

      {list.isError ? (
        <LoadProblem error={list.error} what="the batches" onRetry={() => void list.refetch()} />
      ) : list.isPending ? (
        <div className="card">
          <div className="card-b">
            <Loading what="batches" />
          </div>
        </div>
      ) : (
        <div className="card">
          <ServerTable
            rows={list.data.items}
            rowKey={(b) => b.id}
            columns={COLUMNS}
            meta={list.data.meta}
            page={page}
            onPage={(p) => update({ page: String(p) })}
            sort={sort}
            onSort={(s) => update({ sort: s.sortBy, dir: s.sortOrder })}
            fetching={list.isFetching}
            emptyText={
              search || districtId || centreCode || status
                ? 'No batches match these filters.'
                : 'No batches yet. They appear here when IPP sends one.'
            }
          />
        </div>
      )}
    </div>
  );
}
