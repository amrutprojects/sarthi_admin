import { LiveAssessmentsPage, LiveOnlyPage } from '../../lms-live';

/* Assessment results per learner and module, read live from the LMS (key scope learners.read). No score, no pass / fail. */
export default function AssessmentsPage() {
  return (
    <LiveOnlyPage
      title="Assessment Dashboard"
      crumbs={[{ l: 'Dashboard', link: '#/dashboard' }, { l: 'Assessments' }]}
      live={<LiveAssessmentsPage />}
    />
  );
}
