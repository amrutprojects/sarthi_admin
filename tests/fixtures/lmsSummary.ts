import type { LiveDataState, LiveResult, LmsSummary } from '../../src/modules/lms-live';

/* "Show live LMS data" off (the default) and on, as GET /lms-reads/live-data answers them. */
export const liveDataOff = (): LiveDataState => ({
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
});
export const liveDataOn = (): LiveDataState => ({ ...liveDataOff(), setting: true, live: true, source: 'live' });

export const LMS_FETCHED_AT = '2026-12-02T04:30:00.000Z';

/* A synthetic GET /lms-reads/summary answer, in the keys the LMS sends today (lms-api tenant-reads summary). */
export function lmsSummaryFixture(over: Partial<LmsSummary> = {}): LiveResult<LmsSummary> {
  return {
    source: 'live',
    fetchedAt: LMS_FETCHED_AT,
    data: {
      tenant: { code: 'TN02', name: 'Synthetic tenant' },
      entity: { code: 'SBX-02', name: 'Synthetic entity' },
      entities: [{ code: 'SBX-02', name: 'Synthetic entity' }],
      generatedAt: LMS_FETCHED_AT,
      learners: { enrolled: 1210, pendingActivation: 4, active: 987, completed: 203, suspended: 2, withdrawn: 14 },
      batches: { total: 46, planned: 5, active: 38, completed: 2, cancelled: 1 },
      centresActive: 31,
      trainersActive: 57,
      attendance: { sessionsScheduled: 640, recordsMarked: 9050, attended: 8143, attendancePercent: 90 },
      outcomes: { completionsApproved: 196, certificatesIssued: 181, certificatesRevoked: 1 },
      byCentre: [],
      byTrack: [],
      byBatch: [],
      ...over,
    },
  };
}
