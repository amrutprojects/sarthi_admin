/*
 * Public API of the lms-live module (G-2 "Show live LMS data"). Other modules import only from here.
 * Off (default): the LMS screens render their current local data under a "Local data" badge.
 * On: they render the live views of this module, read from /api/v1/lms-reads, under "Live from LMS".
 */
export { DataSourceBadge, LmsDataSource } from './components/DataSource';
export { fetchedAtLabel } from './utils/format';
export { LiveDataSettingCard } from './components/LiveDataSettingCard';
export { LIVE_DATA_TEXT } from './utils/liveDataText';
export { LiveError } from './components/LiveListPage';
export { useLiveDataSource, useLiveDataState, useSetLiveData, useLmsSummary, lmsLiveKeys } from './hooks/useLiveData';
export type { LmsSummaryState } from './hooks/useLiveData';
export { LmsKpi, LmsSummarySource } from './components/LmsSummary';
export { LMS_SUMMARY_TEXT, lmsFigures, summaryCount, type LmsFigures } from './utils/summary';
export {
  LiveAttendancePage,
  LiveBatchesPage,
  LiveCentresPage,
  LiveDistrictsPage,
  LiveSessionsByModePage,
  LiveSessionsTodayPage,
  LiveTrainersPage,
  LiveTracksPage,
} from './pages/LiveScreens';
export { LiveOnlyPage } from './components/LiveOnlyPage';
export { LmsEnrolmentStages } from './components/LmsEnrolmentStages';
/* MT-66 live screens (ToT, progress, at-risk, assessments, certification, batch and trainer detail). */
export {
  LearnerCell,
  LiveAssessmentsPage,
  LiveAtRiskPage,
  LiveBatchDetailPage,
  LiveCertificationPage,
  LiveProgressPage,
  LiveTotPage,
  LiveTrainerDetailPage,
} from './pages/LiveLearnerScreens';
export { lmsLiveApi } from './services/lmsLiveApi';
export type { LiveDataState, LiveResult, LmsSummary } from './types/lmsLive.types';
