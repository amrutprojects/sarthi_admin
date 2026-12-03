import { useEffect } from 'react';
import { LiveAtRiskPage, LiveOnlyPage } from '../../lms-live';

/*
 * At-risk engine: the learners with the LMS's at-risk indicators in force (GET /lms-reads/learners, key scope
 * learners.read). Names come from Amrut's own student register. Live data off: says so, reads nothing.
 */
export default function AtRiskPage() {
  useEffect(() => {
    document.title = 'At-risk engine — SARTHI Admin';
  }, []);
  return (
    <LiveOnlyPage
      title="At-Risk Engine"
      crumbs={[{ l: 'Dashboard', link: '#/dashboard' }, { l: 'At-risk engine' }]}
      live={<LiveAtRiskPage />}
    />
  );
}
