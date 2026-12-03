import { useQueries } from '@tanstack/react-query';
import { Card, Kpi, NO_VALUE, NoDataLabel } from '../../../components/ui';
import { lmsLiveKeys, useLiveDataSource } from '../hooks/useLiveData';
import { lmsLiveApi } from '../services/lmsLiveApi';
import { LMS_SUMMARY_TEXT } from '../utils/summary';
import { fetchedAtLabel } from '../utils/format';
import { DataSourceBadge } from './DataSource';
import { LiveError } from './LiveListPage';

/*
 * The training stages of the candidate lifecycle, counted by the LMS (GET /lms-reads/learners): learners by the status of
 * their current enrolment, and those with an at-risk indicator in force. Each figure is the `total` of a one-row page,
 * so nothing is counted in the browser and no learner row is loaded. Live data off: "—" with the reason, no call.
 */
const STAGES: { label: string; filter: Record<string, string>; link?: string }[] = [
  { label: 'Training: active', filter: { enrolmentStatus: 'ACTIVE' } },
  { label: 'Training: in progress', filter: { enrolmentStatus: 'IN_PROGRESS' } },
  { label: 'Completed', filter: { enrolmentStatus: 'COMPLETED' } },
  { label: 'Certificate eligible', filter: { enrolmentStatus: 'CERTIFICATE_ELIGIBLE' } },
  { label: 'Certified', filter: { enrolmentStatus: 'CERTIFIED' } },
  { label: 'At risk', filter: { atRisk: 'true' }, link: '#/at-risk' },
];

export function LmsEnrolmentStages() {
  const source = useLiveDataSource();
  const results = useQueries({
    queries: STAGES.map((s) => ({
      queryKey: lmsLiveKeys.read('learners-count', s.filter),
      queryFn: () => lmsLiveApi.learners({ ...s.filter, page: 1, limit: 1 }),
      enabled: source.live,
      retry: false,
      staleTime: 60_000,
    })),
  });
  const failed = results.find((r) => r.isError);
  const fetchedAt = results.map((r) => r.data?.fetchedAt ?? null).find(Boolean) ?? null;
  return (
    <Card
      title="Training stages — from the LMS"
      sub="Learners by the status of their current enrolment"
      action={source.live ? <DataSourceBadge source="live" fetchedAt={fetchedAt} /> : undefined}
    >
      {failed ? (
        <LiveError error={failed.error} onRetry={() => results.forEach((r) => void r.refetch())} />
      ) : (
        <div className="grid g6" data-testid="lms-stages">
          {STAGES.map((s, i) => {
            const r = results[i];
            if (!source.live)
              return (
                <Kpi
                  key={s.label}
                  label={s.label}
                  value={NO_VALUE}
                  sub={<NoDataLabel text={source.pending ? undefined : LMS_SUMMARY_TEXT.off} />}
                />
              );
            const total = r.data?.meta?.total;
            return (
              <Kpi
                key={s.label}
                label={s.label}
                value={r.isPending ? '…' : total === undefined ? NO_VALUE : total}
                sub={!r.isPending && total === undefined ? <NoDataLabel text={LMS_SUMMARY_TEXT.notReported} /> : undefined}
                link={s.link}
                title={r.data ? `From the LMS, fetched ${fetchedAtLabel(r.data.fetchedAt)}` : undefined}
              />
            );
          })}
        </div>
      )}
    </Card>
  );
}
