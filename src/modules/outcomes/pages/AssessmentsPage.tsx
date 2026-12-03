import { useEffect } from 'react';
import { LiveAssessmentsPage, LiveOnlyPage } from '../../lms-live';

/* Assessment results per learner and module, read live from the LMS (key scope learners.read). No score, no pass / fail. */
export default function AssessmentsPage() {
  useEffect(() => {
    document.title = 'Assessments — SARTHI Admin';
  }, []);
  return (
    <LiveOnlyPage
      title="Assessment Dashboard"
      crumbs={[{ l: 'Dashboard', link: '#/dashboard' }, { l: 'Assessments' }]}
      live={<LiveAssessmentsPage />}
    />
  );
}
