import { useEffect } from 'react';
import { LiveOnlyPage, LiveProgressPage } from '../../lms-live';

/* Student progress per batch and module (and one learner's), read live from the LMS (key scope learners.read). */
export default function ProgressPage() {
  useEffect(() => {
    document.title = 'Student progress — SARTHI Admin';
  }, []);
  return (
    <LiveOnlyPage
      title="Student Progress"
      crumbs={[{ l: 'Dashboard', link: '#/dashboard' }, { l: 'Student progress' }]}
      live={<LiveProgressPage />}
    />
  );
}
