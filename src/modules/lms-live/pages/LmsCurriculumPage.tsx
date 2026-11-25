import { useQuery } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';
import { useParams } from 'react-router-dom';
import { Badge, Card, EmptyState, KvList, PageHead } from '../../../components/ui';
import { ApiError } from '../../../services/api-client';
import { DataSourceBadge } from '../components/DataSource';
import { LiveError } from '../components/LiveListPage';
import { LiveOnlyPage } from '../components/LiveOnlyPage';
import { lmsLiveKeys } from '../hooks/useLiveData';
import { lmsLiveApi } from '../services/lmsLiveApi';
import type { LmsCurriculum, LmsCurriculumModule, LmsText } from '../types/lmsLive.types';

const TITLE = 'LMS Curriculum';
const crumbs = (courseCode: string) => [
  { l: 'Dashboard', link: '#/dashboard' },
  { l: 'LMS Admin' },
  { l: TITLE, link: '#/lms/curriculum' },
  { l: courseCode },
];

const range = (min: number | null, max: number | null): string | null => {
  if (min === null && max === null) return null;
  if (min === null || max === null || min === max) return String(min ?? max);
  return `${min}–${max}`;
};
/* "Online quiz" from ONLINE_QUIZ: kinds and types are the LMS's configuration, so any code can come. */
const label = (code: string | null): string | null =>
  code ? code.charAt(0).toUpperCase() + code.slice(1).toLowerCase().replace(/_/g, ' ') : null;

/* A text of the LMS: the English one (or the first), with the other languages under it. */
function Text({ value, fallback = 'Untitled' }: { value: LmsText | null; fallback?: string }) {
  if (!value) return <span className="muted">{fallback}</span>;
  const others = Object.entries(value.languages).filter(([, v]) => v !== value.text);
  return (
    <span>
      {value.text}
      {others.map(([lang, v]) => (
        <span key={lang} className="muted" lang={lang} style={{ display: 'block', fontSize: 12 }}>
          {v}
        </span>
      ))}
    </span>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt8">
      <h4 className="fs13" style={{ margin: '10px 0 4px' }}>
        {title}
      </h4>
      {children}
    </section>
  );
}

const moduleName = (m: LmsCurriculumModule) => (m.moduleNo === null ? 'Module' : `Module ${m.moduleNo}`);

/* One module with only the parts it has: no part of a module is expected to exist. */
function ModuleCard({ m }: { m: LmsCurriculumModule }) {
  const training = range(m.hours.trainingMin, m.hours.trainingMax);
  const facts = [
    m.hours.core === null ? null : `${m.hours.core} core hours`,
    training === null ? null : `${training} training hours`,
  ].filter(Boolean);
  const empty = !m.units.length && !m.training.length && !m.assessments.length && !m.gates.length;
  return (
    <section aria-label={`${moduleName(m)}${m.trackCode ? ` ${m.trackCode}` : ''}`} className="mb14">
      <Card
        title={moduleName(m)}
        sub={m.trackCode ? `Track ${m.trackCode}` : undefined}
        action={
          m.mandatory === null ? undefined : <Badge tone={m.mandatory ? 'blue' : 'grey'}>{m.mandatory ? 'Mandatory' : 'Optional'}</Badge>
        }
      >
        <b>
          <Text value={m.title} fallback={moduleName(m)} />
        </b>
        {facts.length ? <p className="muted fs12">{facts.join(' · ')}</p> : null}
        {m.units.length ? (
          <Section title="Units and lessons">
            {m.units.map((u, i) => (
              <div key={u.code ?? i} className="mb14">
                <div>
                  {u.code ? <span className="mono fs12">{u.code}</span> : null} <Text value={u.title} />
                </div>
                {u.lessons.length ? (
                  <ul style={{ margin: '4px 0 0 18px' }}>
                    {u.lessons.map((l, n) => (
                      <li key={n} className="fs13">
                        <Text value={l.title} />{' '}
                        <span className="muted fs12">
                          {[label(l.type), l.required === false ? 'optional' : null].filter(Boolean).join(' · ')}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </Section>
        ) : null}
        {m.training.length ? (
          <Section title="Training">
            <ul style={{ margin: '4px 0 0 18px' }}>
              {m.training.map((t, i) => {
                const hours = range(t.hoursMin, t.hoursMax);
                return (
                  <li key={t.code ?? i} className="fs13">
                    {t.code ? <span className="mono fs12">{t.code}</span> : null} <Text value={t.title} />{' '}
                    <span className="muted fs12">
                      {[label(t.kind), hours === null ? null : `${hours} hours`].filter(Boolean).join(' · ')}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Section>
        ) : null}
        {m.assessments.length ? (
          <Section title="Assessments">
            <ul style={{ margin: '4px 0 0 18px' }}>
              {m.assessments.map((a, i) => (
                <li key={i} className="fs13">
                  <Text value={a.title} /> <span className="muted fs12">{label(a.type)}</span>
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {m.gates.length ? (
          <Section title="Gates">
            <ul style={{ margin: '4px 0 0 18px' }}>
              {m.gates.map((g, i) => (
                <li key={i} className="fs13">
                  {g.no === null ? null : <b>{g.no}. </b>}
                  <Text value={g.title} />
                </li>
              ))}
            </ul>
          </Section>
        ) : null}
        {empty ? <p className="muted fs12">The LMS lists no content for this module.</p> : null}
      </Card>
    </section>
  );
}

function Curriculum({ data }: { data: LmsCurriculum }) {
  const published = data.publishedAt ? new Date(data.publishedAt).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : null;
  return (
    <>
      <div className="mb14">
        <Card title="Course">
          <KvList
            pairs={[
              ['Title', <Text key="title" value={data.title} fallback={data.courseCode} />],
              [
                'Code',
                <span key="code" className="mono">
                  {data.courseCode}
                </span>,
              ],
              ['Entity', data.entityCode ?? '—'],
              ['Version', data.versionNo ?? '—'],
              ['Published', published ?? '—'],
              ['Languages', data.languages.length ? data.languages.join(', ') : '—'],
              ['Modules', data.modules.length],
            ]}
          />
        </Card>
      </div>
      {data.modules.length ? (
        data.modules.map((m, i) => <ModuleCard key={i} m={m} />)
      ) : (
        <EmptyState title="No modules" msg="The published version of this course has no modules." />
      )}
    </>
  );
}

const isNotFound = (e: unknown) => e instanceof ApiError && e.code === 'LMS_NOT_FOUND';

function LiveCurriculum({ courseCode }: { courseCode: string }) {
  const q = useQuery({
    queryKey: lmsLiveKeys.read('curriculum', courseCode),
    queryFn: () => lmsLiveApi.curriculum(courseCode),
    retry: false,
  });
  useEffect(() => {
    document.title = `${courseCode} — ${TITLE} — AMRUT × SUMAGO Admin`;
  }, [courseCode]);
  return (
    <div className="page">
      <PageHead
        crumbs={crumbs(courseCode)}
        title={q.data?.data.title?.text ?? courseCode}
        sub="The newest published version, as the LMS has it. It is changed in the LMS."
        actions={<DataSourceBadge source="live" fetchedAt={q.data?.fetchedAt} />}
      />
      {q.isPending ? (
        <p className="muted" role="status">
          Loading live data from the LMS…
        </p>
      ) : q.isError ? (
        isNotFound(q.error) ? (
          <EmptyState
            title="No curriculum from the LMS"
            msg="The LMS has no published version of this course for Amrut, or it does not offer curricula yet (its dynamic modules are switched off)."
          >
            <button type="button" className="btn" onClick={() => void q.refetch()}>
              Try again
            </button>
          </EmptyState>
        ) : (
          <LiveError error={q.error} onRetry={() => void q.refetch()} />
        )
      ) : (
        <Curriculum data={q.data.data} />
      )}
    </div>
  );
}

/* Route page of /lms/curriculum/:courseCode: one course's curriculum (live only, read only). */
export default function LmsCurriculumPage() {
  const { courseCode = '' } = useParams();
  return <LiveOnlyPage title={TITLE} crumbs={crumbs(courseCode)} live={<LiveCurriculum courseCode={courseCode} />} />;
}
