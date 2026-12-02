import type { PageMeta } from '../../../services/api-client';

/*
 * G-2 "Show live LMS data" (amrut-kalash-api docs/mt-g2-live-data-setting.md, docs/lms-reads/README.md).
 * Shapes of GET /lms-reads/live-data and of the live reads the screens use.
 */
export type LiveDataBlocker = 'MASTER_SWITCH_OFF' | 'LMS_NOT_CONFIGURED';

export interface LiveDataState {
  /* What an administrator chose (default false). */
  setting: boolean;
  /* Server master switch LMS_READS_ENABLED. */
  masterSwitch: boolean;
  /* LMS API host, tenant key and tenant code entered on the server. */
  configured: boolean;
  canEnable: boolean;
  blocker: LiveDataBlocker | null;
  /* Names of the missing server variables (never values). */
  missing: string[];
  /* The screens show live data. */
  live: boolean;
  source: 'live' | 'local';
  updatedAt: string | null;
  updatedByUserId: string | null;
}

/* One live answer: always one source, with the instant the LMS produced it. */
export interface LiveResult<T> {
  data: T;
  meta?: PageMeta;
  source: 'live';
  fetchedAt: string | null;
}

type Ts = string | null;

export interface LmsCentre {
  code: string;
  name: string;
  districtCode: string | null;
  districtName: string | null;
  centreTypeName: string | null;
  status: string;
  isActive: boolean;
  sourceUpdatedAt: Ts;
  /* Entity-owned reference data (lms-api ERD-1): the owning LMS entity and the centre's details. */
  entityCode: string | null;
  taluka: string | null;
  readinessStatus: string | null;
  maxSeating: number | null;
  computerSystems: number | null;
  tracksOffered: string[];
  divisionCode: string | null;
  divisionName: string | null;
}

export interface LmsTrack {
  entityCode: string;
  code: string;
  name: string;
  nameMr: string | null;
  sortOrder: number | null;
  status: string;
  isActive: boolean;
  updatedAt: Ts;
}

export interface LmsDistrict {
  entityCode: string;
  code: string;
  nameEn: string;
  nameMr: string | null;
  divisionCode: string | null;
  divisionName: string | null;
  status: string;
  isActive: boolean;
  updatedAt: Ts;
}

/* A course the LMS offers (its catalogue). */
export interface LmsCourse {
  code: string;
  entityCode: string | null;
  status: string;
}

/* A text of the LMS in the languages it has: `text` is the English one, else the first. */
export interface LmsText {
  text: string;
  languages: Record<string, string>;
}

/* The newest published version of a course (GET /lms-reads/courses/:courseCode/curriculum). */
export interface LmsCurriculum {
  courseCode: string;
  entityCode: string | null;
  title: LmsText | null;
  languages: string[];
  versionNo: number | null;
  publishedAt: Ts;
  modules: LmsCurriculumModule[];
}

export interface LmsCurriculumModule {
  moduleNo: number | null;
  trackCode: string | null;
  title: LmsText | null;
  mandatory: boolean | null;
  hours: { core: number | null; trainingMin: number | null; trainingMax: number | null };
  units: {
    code: string | null;
    title: LmsText | null;
    lessons: { title: LmsText | null; type: string | null; required: boolean | null }[];
  }[];
  training: { code: string | null; title: LmsText | null; kind: string | null; hoursMin: number | null; hoursMax: number | null }[];
  assessments: { title: LmsText | null; type: string | null }[];
  gates: { no: number | null; title: LmsText | null }[];
}

export interface LmsBatch {
  id: string;
  code: string;
  entityCode: string;
  courseCode: string;
  centreCode: string;
  centreName: string;
  trackCode: string | null;
  startDate: string | null;
  endDate: string | null;
  deliveryMode: string | null;
  status: string;
  capacity: number | null;
  learnersEnrolled: number;
  learnersActive: number;
  learnersCompleted: number;
  learnersWithdrawn: number;
  updatedAt: Ts;
}

export interface LmsSession {
  id: string;
  batchCode: string;
  centreCode: string;
  entityCode: string;
  title: string | null;
  moduleNo: number | null;
  startsAt: Ts;
  endsAt: Ts;
  deliveryMode: string | null;
  attendanceMode: string | null;
  status: string;
  trainerCode: string | null;
  attendance: { present: number; late: number; absent: number; excused: number };
  updatedAt: Ts;
}

export interface LmsLiveSession {
  id: string;
  batchCode: string;
  centreCode: string;
  deliveryMode: string | null;
  trainerCode: string | null;
  trainerName: string | null;
  topic: string | null;
  startsAt: Ts;
  endsAt: Ts;
  status: string;
  inProgress: boolean;
  enrolled: number;
  present: number;
  late: number;
}
export interface LmsLiveSessions {
  asOf: Ts;
  date: string | null;
  items: LmsLiveSession[];
}

export interface LmsTrainer {
  id: string;
  code: string;
  displayName: string;
  status: string;
  entityCode: string;
  centreCodes: string[];
  batchCodes: string[];
  updatedAt: Ts;
}

export type AttendanceGroupBy = 'district' | 'division' | 'centre' | 'batch';
export interface LmsAttendanceRow {
  /* The group's code; for the day trend (groupBy=day) the day, YYYY-MM-DD. */
  code: string;
  batches: number;
  sessionsHeld: number;
  present: number;
  late: number;
  absent: number;
  excused: number;
  /* How the marks were made: null while the LMS hides it (REPORTS_HIDE_MARK_SOURCE). Hidden is not zero: shown as "—". */
  selfCheckIns: number | null;
  geoCheckIns: number | null;
  selfies: number | null;
  groupPhotos: number;
}
export interface LmsAttendance {
  groupBy: string;
  dateFrom: string | null;
  dateTo: string | null;
  items: LmsAttendanceRow[];
}

/*
 * GET /lms-reads/summary (lms-api GET /tenant/v1/summary): counts over the tenant's entities. `learners`, `batches` and
 * `outcomes` are open-ended on the LMS side (keys camelCased by the Panel API), so a figure is read with `summaryCount`
 * and may be missing (null), never assumed. Keys the LMS sends today: learners { enrolled, pendingActivation, active,
 * completed, suspended, withdrawn }, batches { total, planned, active, completed, cancelled }, outcomes
 * { completionsApproved, certificatesIssued, certificatesRevoked }.
 */
export interface LmsSummary {
  tenant: { code: string; name: string } | null;
  entity: { code: string; name: string } | null;
  entities: { code: string; name: string }[];
  generatedAt: Ts;
  learners: Record<string, unknown>;
  batches: Record<string, unknown>;
  centresActive: number;
  trainersActive: number;
  attendance: { sessionsScheduled: number; recordsMarked: number; attended: number; attendancePercent: number | null };
  outcomes: Record<string, unknown>;
  byCentre: Record<string, unknown>[];
  byTrack: Record<string, unknown>[];
  byBatch: Record<string, unknown>[];
}

/*
 * MT-66 reads (amrut-kalash-api /lms-reads, lms-api tenant-api.md §2b "Changed 2 Dec 2026"). Every count, percentage
 * and date is null when the LMS does not report it: shown as "—", never as 0.
 */
type N = number | null;
type S = string | null;

/* GET /lms-reads/batches/:batchCode */
export interface LmsBatchDetail {
  id: S;
  code: S;
  entityCode: S;
  courseCode: S;
  courseTitle: LmsText | null;
  centreCode: S;
  centreName: S;
  trackCode: S;
  startDate: S;
  endDate: S;
  module3StartDate: S;
  deliveryMode: S;
  status: S;
  acceptsEnrolment: boolean | null;
  capacity: N;
  learnersEnrolled: N;
  learnersActive: N;
  learnersCompleted: N;
  learnersWithdrawn: N;
  trainers: { trainerCode: S; displayName: S; role: S; assignedAt: Ts }[];
  updatedAt: Ts;
}

/* GET /lms-reads/trainers/:trainerCode */
export interface LmsTrainerDetail {
  id: S;
  code: S;
  displayName: S;
  status: S;
  entityCode: S;
  centreCodes: string[];
  batchCodes: string[];
  centres: { code: S; name: S; districtCode: S }[];
  batches: { batchCode: S; role: S; status: S; startDate: S; endDate: S; assignedAt: Ts }[];
  sessions: { taken: N; upcoming: N; notHeld: N; cancelled: N; lastTakenAt: Ts } | null;
  updatedAt: Ts;
}

/* GET /lms-reads/tot */
export interface LmsTotBatch {
  id: S;
  entityCode: S;
  title: S;
  deliveryMode: S;
  firstDay: S;
  lastDay: S;
  daysTotal: N;
  status: S;
  nominated: N;
  completed: N;
  notCleared: N;
  records: { trainerCode: S; displayName: S; status: S; daysDone: N; score: N; resultSetAt: Ts }[];
  updatedAt: Ts;
}

/* GET /lms-reads/progress (per batch and module) */
export interface LmsProgressRow {
  entityCode: S;
  batchCode: S;
  centreCode: S;
  trackCode: S;
  moduleNo: N;
  learners: N;
  notStarted: N;
  inProgress: N;
  completed: N;
  completionPct: N;
  avgProgressPct: N;
  avgAttendancePct: N;
  updatedAt: Ts;
}

/*
 * A learner as the LMS identifies it (external_student_id = Amrut students.id, learner code) plus the Panel's own
 * register entry: MATCHED (name and code from the register), NOT_IN_REGISTER, HIDDEN (the user may not open the
 * student register). The LMS never sends a name.
 */
export type RegisterMatch = 'MATCHED' | 'NOT_IN_REGISTER' | 'HIDDEN';
export interface LmsLearnerRef {
  entityCode: S;
  externalStudentId: S;
  learnerCode: S;
  registerMatch: RegisterMatch;
  studentName: S;
  studentCode: S;
}

/* GET /lms-reads/learner-progress */
export interface LmsLearnerProgressRow extends LmsLearnerRef {
  batchCode: S;
  enrolmentStatus: S;
  moduleNo: N;
  trackCode: S;
  status: S;
  progressPct: N;
  attendancePct: N;
  startedAt: Ts;
  completedAt: Ts;
  updatedAt: Ts;
}

/* GET /lms-reads/learners */
export interface LmsLearner extends LmsLearnerRef {
  learnerStatus: S;
  accountStatus: S;
  activatedAt: Ts;
  enrolmentStatus: S;
  enrolledAt: Ts;
  enrolmentActivatedAt: Ts;
  enrolmentEndedAt: Ts;
  batchCode: S;
  centreCode: S;
  trackCode: S;
  courseCode: S;
  atRisk: { reasonCode: S; raisedAt: Ts }[];
  updatedAt: Ts;
}

/* GET /lms-reads/assessment-results */
export interface LmsAssessmentResult extends LmsLearnerRef {
  batchCode: S;
  enrolmentStatus: S;
  moduleNo: N;
  assessmentsAttempted: N;
  attemptsSubmitted: N;
  resultsReleased: N;
  lastSubmittedAt: Ts;
  competencyBandSummary: { componentsBanded: N; bands: Record<string, N> } | null;
  updatedAt: Ts;
}

/* GET /lms-reads/certificates */
export interface LmsCertificate extends LmsLearnerRef {
  batchCode: S;
  centreCode: S;
  districtCode: S;
  trackCode: S;
  enrolmentStatus: S;
  state: S;
  completionStatus: S;
  eligibleAt: Ts;
  approvedAt: Ts;
  certificateStatus: S;
  certificateNo: S;
  issueDate: S;
  issuedAt: Ts;
  updatedAt: Ts;
}

/* Filter values the API accepts (amrut-kalash-api lms-reads.validation.ts). */
export const TOT_STATUSES = ['SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;
export const ENROLMENT_STATUSES = [
  'PENDING_ACTIVATION',
  'ACTIVE',
  'IN_PROGRESS',
  'COMPLETED',
  'CERTIFICATE_ELIGIBLE',
  'CERTIFIED',
  'SUSPENDED',
  'TRANSFERRED',
  'WITHDRAWN',
] as const;
export const ACCOUNT_STATUSES = ['PENDING_ACTIVATION', 'ACTIVE', 'LOCKED', 'SUSPENDED', 'WITHDRAWN'] as const;
export const CERTIFICATE_STATES = ['ISSUED', 'PENDING', 'ELIGIBLE', 'NOT_ELIGIBLE', 'REVOKED'] as const;
