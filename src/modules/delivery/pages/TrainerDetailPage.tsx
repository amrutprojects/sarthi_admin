import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { LiveOnlyPage, LiveTrainerDetailPage } from '../../lms-live';

/* One trainer, read live from the LMS (GET /lms-reads/trainers/:trainerCode). Live data off: says so, reads nothing. */
export default function TrainerDetailPage() {
  const { id = '' } = useParams();
  useEffect(() => {
    document.title = 'Trainer — SARTHI Admin';
  }, []);
  return (
    <LiveOnlyPage
      title="Trainer"
      crumbs={[{ l: 'Dashboard', link: '#/dashboard' }, { l: 'Trainers', link: '#/trainers' }, { l: id || 'Trainer' }]}
      live={<LiveTrainerDetailPage trainerCode={id} />}
    />
  );
}
