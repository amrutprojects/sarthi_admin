import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { LiveBatchDetailPage, LiveOnlyPage } from '../../lms-live';

/* One batch, read live from the LMS (GET /lms-reads/batches/:batchCode). Live data off: says so, reads nothing. */
export default function BatchDetailPage() {
  const { id = '' } = useParams();
  useEffect(() => {
    document.title = 'Batch — SARTHI Admin';
  }, []);
  return (
    <LiveOnlyPage
      title="Batch"
      crumbs={[{ l: 'Dashboard', link: '#/dashboard' }, { l: 'Batches', link: '#/batches' }, { l: id || 'Batch' }]}
      live={<LiveBatchDetailPage batchCode={id} />}
    />
  );
}
