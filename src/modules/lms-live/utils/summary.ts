import type { BiText } from '../../../components/ui';
import type { LmsSummary } from '../types/lmsLive.types';

/* Short markers for a tile whose figure comes from the LMS summary but cannot be shown. */
export const LMS_SUMMARY_TEXT = {
  off: { en: 'Live LMS data is off', mr: 'LMS चा थेट डेटा बंद आहे' },
  notReported: { en: 'Not reported by the LMS', mr: 'LMS ने हा आकडा दिलेला नाही' },
  error: { en: 'Could not load from the LMS', mr: 'LMS मधून माहिती मिळाली नाही' },
} satisfies Record<string, BiText>;

/*
 * One count of the LMS summary's open-ended objects (learners, batches, outcomes). null when the LMS did not send it:
 * a missing figure is shown as "not reported", never as 0.
 */
export const summaryCount = (group: Record<string, unknown> | undefined, key: string): number | null => {
  const v = group?.[key];
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
};

/* The figures the Panel reads from the summary (lms-api GET /tenant/v1/summary). */
export const lmsFigures = (s: LmsSummary) => ({
  learnersEnrolled: summaryCount(s.learners, 'enrolled'),
  learnersActive: summaryCount(s.learners, 'active'),
  learnersCompleted: summaryCount(s.learners, 'completed'),
  completionsApproved: summaryCount(s.outcomes, 'completionsApproved'),
  certificatesIssued: summaryCount(s.outcomes, 'certificatesIssued'),
  certificatesRevoked: summaryCount(s.outcomes, 'certificatesRevoked'),
  batchesTotal: summaryCount(s.batches, 'total'),
  batchesPlanned: summaryCount(s.batches, 'planned'),
  batchesActive: summaryCount(s.batches, 'active'),
  batchesCompleted: summaryCount(s.batches, 'completed'),
  batchesCancelled: summaryCount(s.batches, 'cancelled'),
  centresActive: s.centresActive,
  trainersActive: s.trainersActive,
  sessionsScheduled: s.attendance.sessionsScheduled,
  recordsMarked: s.attendance.recordsMarked,
  attended: s.attendance.attended,
  attendancePercent: s.attendance.attendancePercent,
});
export type LmsFigures = ReturnType<typeof lmsFigures>;
