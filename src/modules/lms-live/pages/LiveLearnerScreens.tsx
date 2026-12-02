import { useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge, Card, GenBadge, ModeTag, NO_VALUE, PageHead, fmt, useGo } from '../../../components/ui';
import type { ServerColumn } from '../../../components/tables/ServerTable';
import { DataSourceBadge } from '../components/DataSource';
import { LiveError } from '../components/LiveListPage';
import { FilterSelect, FilterText, LivePagedPage, LivePagedTable } from '../components/LivePagedPage';
import { BATCH_CODE_RE, labelOf, upper } from '../utils/codes';
import { lmsLiveKeys } from '../hooks/useLiveData';
import { lmsLiveApi } from '../services/lmsLiveApi';
import {
  ACCOUNT_STATUSES,
  CERTIFICATE_STATES,
  ENROLMENT_STATUSES,
  TOT_STATUSES,
  type LmsAssessmentResult,
  type LmsCertificate,
  type LmsLearner,
  type LmsLearnerProgressRow,
  type LmsLearnerRef,
  type LmsProgressRow,
  type LmsTotBatch,
} from '../types/lmsLive.types';

/*
 * The MT-66 live screens (lms-api tenant-api.md §2b, read through amrut-kalash-api /lms-reads): ToT, Student Progress,
 * At-Risk, Assessments, Certification, Batch and Trainer detail. Every value is the LMS's; one it does not report is
 * "—", never 0. Learner rows carry only the LMS's student id and learner code: the name and register code come from
 * Amrut's own student register (added by the Panel API for users who may open the register).
 */
const home = { l: 'Dashboard', link: '#/dashboard' };
const dash = (v: string | number | null | undefined): ReactNode => (v === null || v === undefined || v === '' ? NO_VALUE : v);
const num = (v: number | null | undefined): ReactNode => (v === null || v === undefined ? NO_VALUE : fmt(v));
const pct = (v: number | null | undefined): ReactNode => (v === null || v === undefined ? NO_VALUE : `${v}%`);
const day = (v: string | null | undefined): ReactNode =>
  v ? new Date(v.length === 10 ? `${v}T00:00:00` : v).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : NO_VALUE;
const code = (v: string | null | undefined): ReactNode => (v ? <span className="mono">{v}</span> : NO_VALUE);
const status = (v: string | null | undefined): ReactNode => (v ? <GenBadge status={v} /> : NO_VALUE);
const moduleNos = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: `Module ${i + 1}` }));

/* The learner: register name and code (linked to the student) when matched; else the LMS learner code and why. */
export function LearnerCell({ r }: { r: LmsLearnerRef }) {
  const go = useGo();
  if (r.registerMatch === 'MATCHED' && r.externalStudentId)
    return (
      <div>
        <a className="link" onClick={() => go(`#/candidates/${r.externalStudentId}`)}>
          <b>{r.studentName}</b>
        </a>
        <div className="muted fs11">
          {r.studentCode} · LMS {r.learnerCode ?? NO_VALUE}
        </div>
      </div>
    );
  return (
    <div>
      <span className="mono">{r.learnerCode ?? NO_VALUE}</span>
      <div className="muted fs11">
        {r.registerMatch === 'HIDDEN' ? 'Name shown to student register users only' : 'Not in the student register'}
      </div>
    </div>
  );
}

const learnerKey = (r: LmsLearnerRef & { batchCode?: string | null; moduleNo?: number | null }, i: number) =>
  `${r.entityCode ?? ''}:${r.learnerCode ?? r.externalStudentId ?? i}:${r.batchCode ?? ''}:${r.moduleNo ?? ''}`;

/* ------------------------------------------------------------------ Trainer ToT */

const totColumns: ServerColumn<LmsTotBatch>[] = [
  { key: 'title', label: 'ToT batch', render: (t) => <b>{dash(t.title)}</b> },
  { key: 'entity', label: 'Entity', render: (t) => dash(t.entityCode) },
  { key: 'mode', label: 'Mode', render: (t) => (t.deliveryMode ? <ModeTag mode={t.deliveryMode} /> : NO_VALUE) },
  {
    key: 'days',
    label: 'Days',
    render: (t) => (
      <>
        {day(t.firstDay)} – {day(t.lastDay)} ({num(t.daysTotal)})
      </>
    ),
  },
  { key: 'nominated', label: 'Nominated', render: (t) => num(t.nominated) },
  { key: 'completed', label: 'Completed', render: (t) => num(t.completed) },
  { key: 'notCleared', label: 'Not cleared', render: (t) => num(t.notCleared) },
  {
    key: 'records',
    label: 'Trainers',
    render: (t) =>
      t.records.length ? (
        <div className="fs11">
          {t.records.map((x, i) => (
            <div key={`${x.trainerCode}-${i}`}>
              {dash(x.displayName ?? x.trainerCode)} · {labelOf(x.status)} · {num(x.daysDone)} days
              {x.score !== null ? ` · score ${x.score}` : ''}
            </div>
          ))}
        </div>
      ) : (
        NO_VALUE
      ),
  },
  { key: 'status', label: 'Status', render: (t) => status(t.status) },
];

export function LiveTotPage() {
  const [st, setSt] = useState('');
  return (
    <LivePagedPage
      title="Trainer ToT Management"
      crumbs={[home, { l: 'Trainers', link: '#/trainers' }, { l: 'ToT management' }]}
      sub="Training-of-trainers batches and each trainer's record, as the LMS has them."
      toolbar={<FilterSelect label="ToT status" value={st} onChange={setSt} options={TOT_STATUSES} all="All statuses" />}
      read="tot"
      filters={{ status: st || undefined }}
      fetch={lmsLiveApi.tot}
      columns={totColumns}
      rowKey={(t, i) => t.id ?? String(i)}
      emptyText="The LMS has no ToT batches for these filters."
    />
  );
}

/* ------------------------------------------------------------------ Student Progress */

const progressColumns: ServerColumn<LmsProgressRow>[] = [
  { key: 'batch', label: 'Batch', render: (r) => code(r.batchCode) },
  { key: 'centre', label: 'Centre', render: (r) => dash(r.centreCode) },
  {
    key: 'module',
    label: 'Module',
    render: (r) => (
      <>
        {num(r.moduleNo)}
        {r.trackCode ? <span className="muted fs11"> · {r.trackCode}</span> : null}
      </>
    ),
  },
  { key: 'learners', label: 'Learners', render: (r) => num(r.learners) },
  { key: 'notStarted', label: 'Not started', render: (r) => num(r.notStarted) },
  { key: 'inProgress', label: 'In progress', render: (r) => num(r.inProgress) },
  { key: 'completed', label: 'Completed', render: (r) => num(r.completed) },
  { key: 'completionPct', label: 'Completion', render: (r) => pct(r.completionPct) },
  { key: 'avgProgressPct', label: 'Avg progress', render: (r) => pct(r.avgProgressPct) },
  { key: 'avgAttendancePct', label: 'Avg attendance', render: (r) => pct(r.avgAttendancePct) },
];

const learnerProgressColumns: ServerColumn<LmsLearnerProgressRow>[] = [
  {
    key: 'module',
    label: 'Module',
    render: (r) => (
      <>
        {num(r.moduleNo)}
        {r.trackCode ? <span className="muted fs11"> · {r.trackCode}</span> : null}
      </>
    ),
  },
  { key: 'status', label: 'Status', render: (r) => status(r.status) },
  { key: 'progress', label: 'Progress', render: (r) => pct(r.progressPct) },
  { key: 'attendance', label: 'Attendance', render: (r) => pct(r.attendancePct) },
  { key: 'started', label: 'Started', render: (r) => day(r.startedAt) },
  { key: 'completed', label: 'Completed', render: (r) => day(r.completedAt) },
];

export function LiveProgressPage() {
  const [params, setParams] = useSearchParams();
  const student = params.get('student') ?? '';
  const [batch, setBatch] = useState('');
  const [mod, setMod] = useState('');
  if (student) return <LiveLearnerProgress student={student} onBack={() => setParams({})} />;
  return (
    <LivePagedPage
      title="Student Progress"
      crumbs={[home, { l: 'Student progress' }]}
      sub="Module progress per batch, over the learners not transferred or withdrawn. Completion = completed ÷ learners."
      toolbar={
        <>
          <FilterText
            label="Batch code"
            placeholder="Batch code"
            value={batch}
            onChange={setBatch}
            pattern={BATCH_CODE_RE}
            normalise={upper}
          />
          <FilterSelect label="Module" value={mod} onChange={setMod} options={moduleNos} all="All modules" />
        </>
      }
      read="progress"
      filters={{ batchCode: batch || undefined, moduleNo: mod || undefined }}
      fetch={lmsLiveApi.progress}
      columns={progressColumns}
      rowKey={(r, i) => `${r.entityCode}:${r.batchCode}:${r.moduleNo}:${i}`}
      emptyText="The LMS has no progress rows for these filters."
      note="One learner's module progress opens from the At-Risk Engine (Progress link)."
    />
  );
}

function LiveLearnerProgress({ student, onBack }: { student: string; onBack: () => void }) {
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const filters = { externalStudentId: student };
  /* The learner's own row (name from the register) heads the page. */
  const head = useQuery({
    queryKey: lmsLiveKeys.read('learners', student),
    queryFn: () => lmsLiveApi.learners({ externalStudentId: student, page: 1, limit: 1 }),
    retry: false,
  });
  const learner = head.data?.data[0];
  return (
    <div className="page">
      <PageHead
        crumbs={[home, { l: 'Student progress', link: '#/progress' }, { l: 'Learner' }]}
        title="Learner progress"
        sub={learner ? <LearnerCell r={learner} /> : undefined}
        actions={
          <>
            <button type="button" className="btn sm" onClick={onBack}>
              All batches
            </button>{' '}
            <DataSourceBadge source="live" fetchedAt={fetchedAt} />
          </>
        }
      />
      <LivePagedTable
        read="learner-progress"
        filters={filters}
        fetch={lmsLiveApi.learnerProgress}
        columns={learnerProgressColumns}
        rowKey={(r, i) => `${r.moduleNo}:${i}`}
        emptyText="The LMS has no module rows for this learner's current enrolment."
        onFetched={setFetchedAt}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ At-Risk Engine (learners) */

function ProgressLink({ r }: { r: LmsLearnerRef }) {
  const go = useGo();
  if (!r.externalStudentId) return <>{NO_VALUE}</>;
  return (
    <button type="button" className="btn xs" onClick={() => go(`#/progress?student=${encodeURIComponent(r.externalStudentId as string)}`)}>
      Progress
    </button>
  );
}

const learnerColumns: ServerColumn<LmsLearner>[] = [
  { key: 'learner', label: 'Learner', render: (r) => <LearnerCell r={r} /> },
  {
    key: 'batch',
    label: 'Batch',
    render: (r) => (
      <>
        {code(r.batchCode)}
        <div className="muted fs11">{dash(r.centreCode)}</div>
      </>
    ),
  },
  { key: 'enrolment', label: 'Enrolment', render: (r) => status(r.enrolmentStatus) },
  { key: 'account', label: 'Account', render: (r) => status(r.accountStatus) },
  {
    key: 'risk',
    label: 'At-risk reasons',
    render: (r) =>
      r.atRisk.length ? (
        <div className="tw-flex tw-flex-wrap tw-gap-1">
          {r.atRisk.map((a, i) => (
            <span key={`${a.reasonCode}-${i}`} title={a.raisedAt ? `Raised ${new Date(a.raisedAt).toLocaleString('en-IN')}` : undefined}>
              <Badge tone="red">{labelOf(a.reasonCode)}</Badge>
            </span>
          ))}
        </div>
      ) : (
        <span className="muted">None in force</span>
      ),
  },
  { key: 'progress', label: '', render: (r) => <ProgressLink r={r} /> },
];

export function LiveAtRiskPage() {
  const [risk, setRisk] = useState('true');
  const [batch, setBatch] = useState('');
  const [enrolment, setEnrolment] = useState('');
  const [account, setAccount] = useState('');
  return (
    <LivePagedPage
      title="At-Risk Engine"
      crumbs={[home, { l: 'At-risk engine' }]}
      sub="Learners with the at-risk indicators the LMS has in force (staff-side only, never shown to learners)."
      toolbar={
        <>
          <FilterSelect
            label="At risk"
            value={risk}
            onChange={setRisk}
            options={[
              { value: 'true', label: 'At risk' },
              { value: 'false', label: 'Not at risk' },
            ]}
            all="All learners"
          />
          <FilterText
            label="Batch code"
            placeholder="Batch code"
            value={batch}
            onChange={setBatch}
            pattern={BATCH_CODE_RE}
            normalise={upper}
          />
          <FilterSelect
            label="Enrolment status"
            value={enrolment}
            onChange={setEnrolment}
            options={ENROLMENT_STATUSES}
            all="All enrolments"
          />
          <FilterSelect label="Account status" value={account} onChange={setAccount} options={ACCOUNT_STATUSES} all="All accounts" />
        </>
      }
      read="learners"
      filters={{
        atRisk: risk || undefined,
        batchCode: batch || undefined,
        enrolmentStatus: enrolment || undefined,
        accountStatus: account || undefined,
      }}
      fetch={lmsLiveApi.learners}
      columns={learnerColumns}
      rowKey={learnerKey}
      emptyText="The LMS has no learners for these filters."
      note="One row per learner with the current enrolment. Names come from the student register."
    />
  );
}

/* ------------------------------------------------------------------ Assessments */

const BANDS = ['band1', 'band2', 'band3', 'band4', 'band5'];
const assessmentColumns: ServerColumn<LmsAssessmentResult>[] = [
  { key: 'learner', label: 'Learner', render: (r) => <LearnerCell r={r} /> },
  { key: 'batch', label: 'Batch', render: (r) => code(r.batchCode) },
  { key: 'module', label: 'Module', render: (r) => num(r.moduleNo) },
  { key: 'attempted', label: 'Attempted', render: (r) => num(r.assessmentsAttempted) },
  { key: 'submitted', label: 'Submitted', render: (r) => num(r.attemptsSubmitted) },
  { key: 'released', label: 'Results released', render: (r) => num(r.resultsReleased) },
  {
    key: 'bands',
    label: 'Competency bands (1–5)',
    render: (r) =>
      r.competencyBandSummary ? (
        <span className="mono fs11" title={`${r.competencyBandSummary.componentsBanded ?? '—'} components banded`}>
          {BANDS.map((b) => {
            const v = r.competencyBandSummary?.bands[b];
            return v === null || v === undefined ? NO_VALUE : v;
          }).join(' · ')}
        </span>
      ) : (
        <span className="muted">No counted result</span>
      ),
  },
  { key: 'last', label: 'Last submitted', render: (r) => day(r.lastSubmittedAt) },
];

export function LiveAssessmentsPage() {
  const [batch, setBatch] = useState('');
  const [mod, setMod] = useState('');
  return (
    <LivePagedPage
      title="Assessment Dashboard"
      crumbs={[home, { l: 'Assessments' }]}
      sub="Per learner and module: assessments attempted and the competency bands of released results. The LMS sends no score and no pass / fail label."
      toolbar={
        <>
          <FilterText
            label="Batch code"
            placeholder="Batch code"
            value={batch}
            onChange={setBatch}
            pattern={BATCH_CODE_RE}
            normalise={upper}
          />
          <FilterSelect label="Module" value={mod} onChange={setMod} options={moduleNos} all="All modules" />
        </>
      }
      read="assessment-results"
      filters={{ batchCode: batch || undefined, moduleNo: mod || undefined }}
      fetch={lmsLiveApi.assessmentResults}
      columns={assessmentColumns}
      rowKey={learnerKey}
      emptyText="The LMS has no assessment results for these filters."
    />
  );
}

/* ------------------------------------------------------------------ Certification */

const certificateColumns: ServerColumn<LmsCertificate>[] = [
  { key: 'learner', label: 'Learner', render: (r) => <LearnerCell r={r} /> },
  {
    key: 'batch',
    label: 'Batch',
    render: (r) => (
      <>
        {code(r.batchCode)}
        <div className="muted fs11">
          {dash(r.centreCode)} · {dash(r.districtCode)}
        </div>
      </>
    ),
  },
  { key: 'state', label: 'State', render: (r) => status(r.state) },
  { key: 'completion', label: 'Completion', render: (r) => status(r.completionStatus) },
  { key: 'eligible', label: 'Eligible', render: (r) => day(r.eligibleAt) },
  { key: 'certificate', label: 'Certificate no.', render: (r) => code(r.certificateNo) },
  { key: 'issued', label: 'Issue date', render: (r) => day(r.issueDate) },
];

export function LiveCertificationPage() {
  const [state, setState] = useState('');
  const [batch, setBatch] = useState('');
  return (
    <LivePagedPage
      title="Certification"
      crumbs={[home, { l: 'Certification' }]}
      sub="Course-completion certificates per learner: issued, pending, eligible, not eligible or revoked."
      toolbar={
        <>
          <FilterSelect label="Certificate state" value={state} onChange={setState} options={CERTIFICATE_STATES} all="All states" />
          <FilterText
            label="Batch code"
            placeholder="Batch code"
            value={batch}
            onChange={setBatch}
            pattern={BATCH_CODE_RE}
            normalise={upper}
          />
        </>
      }
      read="certificates"
      filters={{ state: state || undefined, batchCode: batch || undefined }}
      fetch={lmsLiveApi.certificates}
      columns={certificateColumns}
      rowKey={learnerKey}
      emptyText="The LMS has no certificate records for these filters."
      note="Only enrolments with a completion record are listed. Certificates of the LMS's other certificate definitions (programme, module or track) are not part of this read."
    />
  );
}

/* ------------------------------------------------------------------ Batch and trainer detail */

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <div className="list">
      {rows.map(([l, v]) => (
        <div key={l} className="list-row">
          <div className="lr-main">
            <span className="muted">{l}</span>
          </div>
          <b className="fs13">{v}</b>
        </div>
      ))}
    </div>
  );
}

function DetailFrame({
  crumbs,
  title,
  fetchedAt,
  query,
  children,
}: {
  crumbs: { l: string; link?: string }[];
  title: string;
  fetchedAt: string | null;
  query: { isPending: boolean; isError: boolean; error: unknown; refetch: () => unknown };
  children: ReactNode;
}) {
  return (
    <div className="page">
      <PageHead crumbs={crumbs} title={title} actions={<DataSourceBadge source="live" fetchedAt={fetchedAt} />} />
      {query.isPending ? (
        <p className="muted" role="status">
          Loading live data from the LMS…
        </p>
      ) : query.isError ? (
        <LiveError error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        children
      )}
    </div>
  );
}

export function LiveBatchDetailPage({ batchCode }: { batchCode: string }) {
  const go = useGo();
  const q = useQuery({ queryKey: lmsLiveKeys.read('batch', batchCode), queryFn: () => lmsLiveApi.batch(batchCode), retry: false });
  const b = q.data?.data;
  return (
    <DetailFrame
      crumbs={[home, { l: 'Batches', link: '#/batches' }, { l: batchCode }]}
      title={`Batch ${batchCode}`}
      fetchedAt={q.data?.fetchedAt ?? null}
      query={q}
    >
      {b ? (
        <div className="grid g2">
          <Card title="Batch" sub={b.courseTitle?.text ?? undefined} flush>
            <Facts
              rows={[
                ['Status', status(b.status)],
                ['Course', dash(b.courseCode)],
                [
                  'Centre',
                  <>
                    {dash(b.centreName)} {b.centreCode ? <span className="muted mono fs11">{b.centreCode}</span> : null}
                  </>,
                ],
                ['Track', dash(b.trackCode)],
                ['Mode', b.deliveryMode ? <ModeTag mode={b.deliveryMode} /> : NO_VALUE],
                ['Start', day(b.startDate)],
                ['End', day(b.endDate)],
                ['Module 3 starts', day(b.module3StartDate)],
                ['Accepts enrolment', b.acceptsEnrolment === null ? NO_VALUE : b.acceptsEnrolment ? 'Yes' : 'No'],
                ['Entity', dash(b.entityCode)],
              ]}
            />
          </Card>
          <div>
            <Card title="Learners" flush>
              <Facts
                rows={[
                  ['Capacity', num(b.capacity)],
                  ['Enrolled', num(b.learnersEnrolled)],
                  ['Active', num(b.learnersActive)],
                  ['Completed', num(b.learnersCompleted)],
                  ['Withdrawn', num(b.learnersWithdrawn)],
                ]}
              />
            </Card>
            <div className="mt14">
              <Card title="Trainers" flush>
                {b.trainers.length ? (
                  <div className="list">
                    {b.trainers.map((t, i) => (
                      <div
                        key={`${t.trainerCode}-${i}`}
                        className="list-row"
                        onClick={t.trainerCode ? () => go(`#/trainers/${encodeURIComponent(t.trainerCode as string)}`) : undefined}
                      >
                        <div className="lr-main">
                          <b>{dash(t.displayName)}</b>
                          <span className="mono fs11">{dash(t.trainerCode)}</span>
                        </div>
                        <Badge tone={t.role === 'PRIMARY' ? 'green' : 'grey'}>{labelOf(t.role)}</Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="muted" style={{ padding: 12 }}>
                    No trainer is assigned in the LMS.
                  </p>
                )}
              </Card>
            </div>
          </div>
        </div>
      ) : null}
    </DetailFrame>
  );
}

export function LiveTrainerDetailPage({ trainerCode }: { trainerCode: string }) {
  const go = useGo();
  const q = useQuery({ queryKey: lmsLiveKeys.read('trainer', trainerCode), queryFn: () => lmsLiveApi.trainer(trainerCode), retry: false });
  const t = q.data?.data;
  const s = t?.sessions;
  return (
    <DetailFrame
      crumbs={[home, { l: 'Trainers', link: '#/trainers' }, { l: trainerCode }]}
      title={t?.displayName ?? `Trainer ${trainerCode}`}
      fetchedAt={q.data?.fetchedAt ?? null}
      query={q}
    >
      {t ? (
        <div className="grid g2">
          <div>
            <Card title="Trainer" flush>
              <Facts
                rows={[
                  ['Code', code(t.code)],
                  ['Status', status(t.status)],
                  ['Entity', dash(t.entityCode)],
                ]}
              />
            </Card>
            <div className="mt14">
              <Card title="Class sessions" sub="Of this trainer, in the LMS" flush>
                {s ? (
                  <Facts
                    rows={[
                      ['Taken', num(s.taken)],
                      ['Upcoming', num(s.upcoming)],
                      ['Not held', num(s.notHeld)],
                      ['Cancelled', num(s.cancelled)],
                      ['Last taken', day(s.lastTakenAt)],
                    ]}
                  />
                ) : (
                  <p className="muted" style={{ padding: 12 }}>
                    Not reported by the LMS.
                  </p>
                )}
              </Card>
            </div>
          </div>
          <div>
            <Card title="Centres" flush>
              {t.centres.length ? (
                <Facts
                  rows={t.centres.map((c, i) => [
                    `${c.code ?? i}`,
                    <>
                      {dash(c.name)} <span className="muted fs11">{dash(c.districtCode)}</span>
                    </>,
                  ])}
                />
              ) : (
                <p className="muted" style={{ padding: 12 }}>
                  No centre in the LMS.
                </p>
              )}
            </Card>
            <div className="mt14">
              <Card title="Batches" flush>
                {t.batches.length ? (
                  <div className="list">
                    {t.batches.map((b, i) => (
                      <div
                        key={`${b.batchCode}-${i}`}
                        className="list-row"
                        onClick={b.batchCode ? () => go(`#/batches/${encodeURIComponent(b.batchCode as string)}`) : undefined}
                      >
                        <div className="lr-main">
                          <b className="mono">{dash(b.batchCode)}</b>
                          <span>
                            {day(b.startDate)} – {day(b.endDate)}
                          </span>
                        </div>
                        <span>
                          <Badge tone={b.role === 'PRIMARY' ? 'green' : 'grey'}>{labelOf(b.role)}</Badge> {status(b.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="muted" style={{ padding: 12 }}>
                    No live batch assignment in the LMS.
                  </p>
                )}
              </Card>
            </div>
          </div>
        </div>
      ) : null}
    </DetailFrame>
  );
}
