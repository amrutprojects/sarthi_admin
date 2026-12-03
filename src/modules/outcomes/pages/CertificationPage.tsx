import { useEffect } from 'react';
import { LiveCertificationPage, LiveOnlyPage } from '../../lms-live';

/* Course-completion certificates per learner, read live from the LMS (key scope learners.read). */
export default function CertificationPage() {
  useEffect(() => {
    document.title = 'Certification — SARTHI Admin';
  }, []);
  return (
    <LiveOnlyPage
      title="Certification"
      crumbs={[{ l: 'Dashboard', link: '#/dashboard' }, { l: 'Certification' }]}
      live={<LiveCertificationPage />}
    />
  );
}
