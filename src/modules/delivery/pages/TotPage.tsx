import { useEffect } from 'react';
import { LiveOnlyPage, LiveTotPage } from '../../lms-live';

/* Trainer ToT batches and records, read live from the LMS (GET /lms-reads/tot, key scope delivery.read). */
export default function TotPage() {
  useEffect(() => {
    document.title = 'Trainer ToT — SARTHI Admin';
  }, []);
  return (
    <LiveOnlyPage
      title="Trainer ToT Management"
      crumbs={[{ l: 'Dashboard', link: '#/dashboard' }, { l: 'Trainers', link: '#/trainers' }, { l: 'ToT management' }]}
      live={<LiveTotPage />}
    />
  );
}
