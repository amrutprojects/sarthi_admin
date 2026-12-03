import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ComponentType } from 'react';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from './test-utils';
import { ApiError } from '../src/services/api-client';
import BatchDetailPage from '../src/modules/delivery/pages/BatchDetailPage';
import TotPage from '../src/modules/delivery/pages/TotPage';
import TrainerDetailPage from '../src/modules/delivery/pages/TrainerDetailPage';
import ProgressPage from '../src/modules/training/pages/ProgressPage';
import AtRiskPage from '../src/modules/candidates/pages/AtRiskPage';
import AssessmentsPage from '../src/modules/outcomes/pages/AssessmentsPage';
import CertificationPage from '../src/modules/outcomes/pages/CertificationPage';
import { lmsLiveApi, type LiveDataState, type LiveResult } from '../src/modules/lms-live';
import type {
  LmsAssessmentResult,
  LmsBatchDetail,
  LmsCertificate,
  LmsLearner,
  LmsProgressRow,
  LmsTotBatch,
  LmsTrainerDetail,
} from '../src/modules/lms-live/types/lmsLive.types';

/*
 * MT-66 live screens (amrut-kalash-api /lms-reads → lms-api tenant-api.md §2b): ToT, Student Progress, At-Risk,
 * Assessments, Certification, Batch and Trainer detail. Live data off: the screen says so and reads nothing. On: the
 * LMS's rows, "Live from LMS" with the fetch time, a value the LMS does not report as "—" (never 0), names only from
 * Amrut's register, filters sent as the API names them, a missing key scope named. The API is faked with spies.
 */
const OFF: LiveDataState = {
  setting: false,
  masterSwitch: true,
  configured: true,
  canEnable: true,
  blocker: null,
  missing: [],
  live: false,
  source: 'local',
  updatedAt: null,
  updatedByUserId: null,
};
const ON: LiveDataState = { ...OFF, setting: true, live: true, source: 'live' };
const FETCHED = '2026-12-02T09:30:00.000Z';
const page = <T,>(data: T[], total = data.length): LiveResult<T[]> => ({
  data,
  source: 'live',
  fetchedAt: FETCHED,
  meta: { page: 1, limit: 50, total, totalPages: Math.max(1, Math.ceil(total / 50)) },
});
const one = <T,>(data: T): LiveResult<T> => ({ data, source: 'live', fetchedAt: FETCHED });

const STUDENT = '7c1f0a2e-5b6d-4e8f-9a0b-1c2d3e4f5a6b';
const ref = (over: Partial<LmsLearner> = {}) => ({
  entityCode: 'SBX-08',
  externalStudentId: STUDENT,
  learnerCode: 'LRN-0001',
  registerMatch: 'MATCHED' as const,
  studentName: 'Synthetic Learner',
  studentCode: 'STU-0001',
  ...over,
});
const LEARNER: LmsLearner = {
  ...ref(),
  learnerStatus: 'ACTIVE',
  accountStatus: 'ACTIVE',
  activatedAt: null,
  enrolmentStatus: 'IN_PROGRESS',
  enrolledAt: null,
  enrolmentActivatedAt: null,
  enrolmentEndedAt: null,
  batchCode: 'NAG-01-B3',
  centreCode: 'NAG-01',
  trackCode: null,
  courseCode: 'AK-2026',
  atRisk: [{ reasonCode: 'LOW_ATTENDANCE', raisedAt: FETCHED }],
  updatedAt: null,
};
const PROGRESS: LmsProgressRow = {
  entityCode: 'SBX-08',
  batchCode: 'NAG-01-B3',
  centreCode: 'NAG-01',
  trackCode: null,
  moduleNo: 1,
  learners: 25,
  notStarted: 5,
  inProgress: 15,
  completed: 5,
  completionPct: 20,
  avgProgressPct: 41.5,
  avgAttendancePct: null,
  updatedAt: null,
};
const TOT: LmsTotBatch = {
  id: 't-1',
  entityCode: 'SBX-08',
  title: 'Synthetic ToT',
  deliveryMode: 'OFFLINE',
  firstDay: '2026-11-10',
  lastDay: '2026-11-14',
  daysTotal: 5,
  status: 'COMPLETED',
  nominated: 2,
  completed: null,
  notCleared: 1,
  records: [{ trainerCode: 'TR-1', displayName: 'Synthetic Trainer', status: 'COMPLETED', daysDone: 5, score: null, resultSetAt: null }],
  updatedAt: null,
};
const ASSESSMENT: LmsAssessmentResult = {
  ...ref({ registerMatch: 'HIDDEN', studentName: null, studentCode: null }),
  batchCode: 'NAG-01-B3',
  enrolmentStatus: 'IN_PROGRESS',
  moduleNo: 1,
  assessmentsAttempted: 2,
  attemptsSubmitted: 2,
  resultsReleased: null,
  lastSubmittedAt: null,
  competencyBandSummary: { componentsBanded: 3, bands: { band1: 0, band2: 1, band3: 2, band4: 0, band5: null } },
  updatedAt: null,
};
const CERT: LmsCertificate = {
  ...ref({ registerMatch: 'NOT_IN_REGISTER', studentName: null, studentCode: null }),
  batchCode: 'NAG-01-B3',
  centreCode: 'NAG-01',
  districtCode: 'NAG',
  trackCode: null,
  enrolmentStatus: 'COMPLETED',
  state: 'ISSUED',
  completionStatus: 'APPROVED',
  eligibleAt: null,
  approvedAt: null,
  certificateStatus: 'ISSUED',
  certificateNo: 'CERT-0001',
  issueDate: '2026-11-27',
  issuedAt: null,
  updatedAt: null,
};
const BATCH: LmsBatchDetail = {
  id: 'b-1',
  code: 'NAG-01-B3',
  entityCode: 'SBX-08',
  courseCode: 'AK-2026',
  courseTitle: { text: 'Synthetic Course', languages: { en: 'Synthetic Course' } },
  centreCode: 'NAG-01',
  centreName: 'Synthetic Centre',
  trackCode: null,
  startDate: '2026-11-01',
  endDate: null,
  module3StartDate: null,
  deliveryMode: 'OFFLINE',
  status: 'ACTIVE',
  acceptsEnrolment: true,
  capacity: 30,
  learnersEnrolled: 25,
  learnersActive: null,
  learnersCompleted: 0,
  learnersWithdrawn: 1,
  trainers: [{ trainerCode: 'TR-1', displayName: 'Synthetic Trainer', role: 'PRIMARY', assignedAt: null }],
  updatedAt: null,
};
const TRAINER: LmsTrainerDetail = {
  id: 'tr-1',
  code: 'TR-1',
  displayName: 'Synthetic Trainer',
  status: 'ACTIVE',
  entityCode: 'SBX-08',
  centreCodes: ['NAG-01'],
  batchCodes: ['NAG-01-B3'],
  centres: [{ code: 'NAG-01', name: 'Synthetic Centre', districtCode: 'NAG' }],
  batches: [{ batchCode: 'NAG-01-B3', role: 'PRIMARY', status: 'ACTIVE', startDate: '2026-11-01', endDate: null, assignedAt: null }],
  sessions: { taken: 4, upcoming: 2, notHeld: null, cancelled: 1, lastTakenAt: null },
  updatedAt: null,
};

function fake(state: LiveDataState = ON) {
  vi.spyOn(lmsLiveApi, 'state').mockResolvedValue(state);
  return {
    tot: vi.spyOn(lmsLiveApi, 'tot').mockResolvedValue(page([TOT])),
    progress: vi.spyOn(lmsLiveApi, 'progress').mockResolvedValue(page([PROGRESS], 120)),
    learnerProgress: vi
      .spyOn(lmsLiveApi, 'learnerProgress')
      .mockResolvedValue(
        page([
          {
            ...ref(),
            batchCode: 'NAG-01-B3',
            enrolmentStatus: 'IN_PROGRESS',
            moduleNo: 1,
            trackCode: null,
            status: 'IN_PROGRESS',
            progressPct: 40,
            attendancePct: null,
            startedAt: null,
            completedAt: null,
            updatedAt: null,
          },
        ]),
      ),
    learners: vi.spyOn(lmsLiveApi, 'learners').mockResolvedValue(page([LEARNER])),
    assessmentResults: vi.spyOn(lmsLiveApi, 'assessmentResults').mockResolvedValue(page([ASSESSMENT])),
    certificates: vi.spyOn(lmsLiveApi, 'certificates').mockResolvedValue(page([CERT])),
    batch: vi.spyOn(lmsLiveApi, 'batch').mockResolvedValue(one(BATCH)),
    trainer: vi.spyOn(lmsLiveApi, 'trainer').mockResolvedValue(one(TRAINER)),
  };
}
beforeEach(() => vi.restoreAllMocks());

const LIST_SCREENS: [title: string, Page: ComponentType, read: keyof ReturnType<typeof fake>][] = [
  ['Trainer ToT Management', TotPage, 'tot'],
  ['Student Progress', ProgressPage, 'progress'],
  ['At-Risk Engine', AtRiskPage, 'learners'],
  ['Assessment Dashboard', AssessmentsPage, 'assessmentResults'],
  ['Certification', CertificationPage, 'certificates'],
];

describe('live data off: the screen says so and reads nothing', () => {
  it.each(LIST_SCREENS)('%s', async (title, Page, read) => {
    const f = fake(OFF);
    const { container } = renderWithProviders(<Page />);
    expect(await screen.findByText('Live LMS data is switched off')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    expect(f[read]).not.toHaveBeenCalled();
    expect(container.querySelector('table')).toBeNull();
  });
});

describe('live data on', () => {
  it('ToT: rows, nulls as "—", the status filter', async () => {
    const f = fake();
    renderWithProviders(<TotPage />);
    const row = (await screen.findByText('Synthetic ToT')).closest('tr') as HTMLElement;
    expect(screen.getByText('Live from LMS')).toBeInTheDocument();
    expect(within(row).getAllByText('—').length).toBeGreaterThan(0);
    expect(f.tot).toHaveBeenLastCalledWith({ status: undefined, page: 1, limit: 50 });
    await userEvent.selectOptions(screen.getByLabelText('ToT status'), 'COMPLETED');
    await waitFor(() => expect(f.tot).toHaveBeenLastCalledWith({ status: 'COMPLETED', page: 1, limit: 50 }));
  });

  it('Progress: per batch and module with paging, batch filter upper-cased and validated', async () => {
    const f = fake();
    renderWithProviders(<ProgressPage />);
    const row = (await screen.findByText('NAG-01-B3')).closest('tr') as HTMLElement;
    expect(within(row).getByText('20%')).toBeInTheDocument();
    expect(within(row).getByText('—')).toBeInTheDocument(); /* avg attendance not reported */
    expect(screen.getByText('120')).toBeInTheDocument(); /* total from the LMS */
    await userEvent.click(screen.getByLabelText('Next page'));
    await waitFor(() => expect(f.progress).toHaveBeenLastCalledWith({ batchCode: undefined, moduleNo: undefined, page: 2, limit: 50 }));
    const box = screen.getByLabelText('Batch code');
    await userEvent.type(box, 'nag-01-b3{Enter}');
    await waitFor(() => expect(f.progress).toHaveBeenLastCalledWith({ batchCode: 'NAG-01-B3', moduleNo: undefined, page: 1, limit: 50 }));
    await userEvent.clear(box);
    await userEvent.type(box, '-bad{Enter}');
    expect(box).toHaveAttribute('aria-invalid', 'true');
  });

  it('Progress of one learner from ?student=', async () => {
    const f = fake();
    renderWithProviders(
      <Routes>
        <Route path="/progress" element={<ProgressPage />} />
      </Routes>,
      { route: `/progress?student=${STUDENT}` },
    );
    expect(await screen.findByText('40%')).toBeInTheDocument();
    expect(f.learnerProgress).toHaveBeenCalledWith({ externalStudentId: STUDENT, page: 1, limit: 50 });
    expect(await screen.findByText('Synthetic Learner')).toBeInTheDocument();
  });

  it('At-risk: register name and reasons; at-risk filter on by default', async () => {
    const f = fake();
    renderWithProviders(<AtRiskPage />);
    expect(await screen.findByText('Synthetic Learner')).toBeInTheDocument();
    expect(screen.getByText('Low attendance')).toBeInTheDocument();
    expect(f.learners).toHaveBeenCalledWith({
      atRisk: 'true',
      batchCode: undefined,
      enrolmentStatus: undefined,
      accountStatus: undefined,
      page: 1,
      limit: 50,
    });
    await userEvent.selectOptions(screen.getByLabelText('Enrolment status'), 'SUSPENDED');
    await waitFor(() => expect(f.learners).toHaveBeenLastCalledWith(expect.objectContaining({ enrolmentStatus: 'SUSPENDED', page: 1 })));
  });

  it('Assessments: bands, no score or pass / fail; hidden names stay hidden', async () => {
    fake();
    const { container } = renderWithProviders(<AssessmentsPage />);
    expect(await screen.findByText('0 · 1 · 2 · 0 · —')).toBeInTheDocument();
    expect(screen.getByText('Name shown to student register users only')).toBeInTheDocument();
    expect(container.querySelector('table')).not.toHaveTextContent(/\bpass(ed)?\b|\bfail(ed)?\b|score/i);
  });

  it('Certification: state, number and date; a learner not in the register shows the LMS code', async () => {
    const f = fake();
    renderWithProviders(<CertificationPage />);
    expect(await screen.findByText('CERT-0001')).toBeInTheDocument();
    expect(screen.getByText('Not in the student register')).toBeInTheDocument();
    expect(screen.getByText('LRN-0001')).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText('Certificate state'), 'PENDING');
    await waitFor(() => expect(f.certificates).toHaveBeenLastCalledWith({ state: 'PENDING', batchCode: undefined, page: 1, limit: 50 }));
  });

  it('a key without the scope: the screen names the scope', async () => {
    const f = fake();
    f.certificates.mockRejectedValue(new ApiError('x', 503, 'LMS_SCOPE_MISSING', [{ field: 'scope', message: 'learners.read' }]));
    renderWithProviders(<CertificationPage />);
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('The LMS key lacks a scope');
    expect(alert).toHaveTextContent('“learners.read”');
  });

  it('an LMS failure is an error with Retry, never local data', async () => {
    const f = fake();
    f.tot.mockRejectedValue(new ApiError('x', 503, 'LMS_UNAVAILABLE', []));
    renderWithProviders(<TotPage />);
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });
});

describe('detail screens', () => {
  it('batch detail: facts, nulls as "—", trainers', async () => {
    const f = fake();
    renderWithProviders(
      <Routes>
        <Route path="/batches/:id" element={<BatchDetailPage />} />
      </Routes>,
      { route: '/batches/NAG-01-B3' },
    );
    expect(await screen.findByText('Synthetic Course')).toBeInTheDocument();
    expect(f.batch).toHaveBeenCalledWith('NAG-01-B3');
    const learners = screen.getByText('Learners', { selector: 'h3' }).closest('.card') as HTMLElement;
    expect(within(within(learners).getByText('Active').closest('.list-row') as HTMLElement).getByText('—')).toBeInTheDocument();
    expect(within(within(learners).getByText('Completed').closest('.list-row') as HTMLElement).getByText('0')).toBeInTheDocument();
    expect(screen.getByText('Synthetic Trainer')).toBeInTheDocument();
  });

  it('trainer detail: session counts, a missing one as "—"', async () => {
    const f = fake();
    renderWithProviders(
      <Routes>
        <Route path="/trainers/:id" element={<TrainerDetailPage />} />
      </Routes>,
      { route: '/trainers/TR-1' },
    );
    expect(await screen.findByRole('heading', { name: 'Synthetic Trainer' })).toBeInTheDocument();
    expect(f.trainer).toHaveBeenCalledWith('TR-1');
    const sessions = screen.getByText('Class sessions', { selector: 'h3' }).closest('.card') as HTMLElement;
    expect(within(within(sessions).getByText('Taken').closest('.list-row') as HTMLElement).getByText('4')).toBeInTheDocument();
    expect(within(within(sessions).getByText('Not held').closest('.list-row') as HTMLElement).getByText('—')).toBeInTheDocument();
  });

  it('live data off: the detail screen says so and reads nothing', async () => {
    const f = fake(OFF);
    renderWithProviders(
      <Routes>
        <Route path="/batches/:id" element={<BatchDetailPage />} />
      </Routes>,
      { route: '/batches/NAG-01-B3' },
    );
    expect(await screen.findByText('Live LMS data is switched off')).toBeInTheDocument();
    expect(f.batch).not.toHaveBeenCalled();
  });
});
