import { Link } from 'react-router-dom';
import { GenBadge } from '../../../components/ui';
import type { Column } from '../../../components/tables/DataTable';
import { LiveListPage } from '../components/LiveListPage';
import { LiveOnlyPage } from '../components/LiveOnlyPage';
import { lmsLiveKeys } from '../hooks/useLiveData';
import { lmsLiveApi } from '../services/lmsLiveApi';
import type { LmsCourse } from '../types/lmsLive.types';

const TITLE = 'LMS Curriculum';
const CRUMBS = [{ l: 'Dashboard', link: '#/dashboard' }, { l: 'LMS Admin' }, { l: TITLE }];

const columns: Column<LmsCourse>[] = [
  {
    k: 'code',
    l: 'Course',
    exportVal: (c) => c.code,
    render: (c) => (
      <Link className="mono" to={`/lms/curriculum/${encodeURIComponent(c.code)}`}>
        {c.code}
      </Link>
    ),
  },
  { k: 'entityCode', l: 'Entity', exportVal: (c) => c.entityCode ?? '', render: (c) => c.entityCode ?? '—' },
  { k: 'status', l: 'Status', render: (c) => <GenBadge status={c.status} /> },
];

/* Route page of /lms/curriculum: the published courses of the LMS (live only, read only). */
export default function LmsCurriculumListPage() {
  return (
    <LiveOnlyPage
      title={TITLE}
      crumbs={CRUMBS}
      live={
        <LiveListPage
          title={TITLE}
          crumbs={CRUMBS}
          sub="Courses as the LMS publishes them. They are created and changed in the LMS."
          queryKey={lmsLiveKeys.read('courses')}
          queryFn={lmsLiveApi.courses}
          rows={(d) => d}
          columns={columns}
          search={['code', 'entityCode']}
          exportName="lms-courses"
          emptyMsg="The LMS has no published course yet."
        />
      }
    />
  );
}
