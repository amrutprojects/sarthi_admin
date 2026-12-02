import { useEffect } from 'react';
import { Card, LinkButton, NoData, PageHead, fmt } from '../../../components/ui';
import { LmsKpi, LmsSummarySource, useLmsSummary } from '../../lms-live';

/*
 * Today's Control Room. The LMS summary gives the programme's current counts (batches, learners, centres, trainers
 * running now, and attendance over all marked records); it has no per-day figures, so today's sessions, today's
 * attendance and open items keep the honest empty state. Nothing is invented.
 */
export default function TodayPage() {
  useEffect(() => {
    document.title = "Today's Operations — AMRUT × SUMAGO Admin";
  }, []);
  const lms = useLmsSummary();

  return (
    <div className="page">
      <PageHead
        crumbs={[{ l: 'Dashboard', link: '#/dashboard' }, { l: "Today's Operations" }]}
        title="Today's Control Room"
        sub={
          <>
            Sessions, attendance and open items for the day · <span lang="mr">दिवसभरातील सत्रे, उपस्थिती आणि प्रलंबित कामे</span>
          </>
        }
        actions={
          <>
            <LinkButton to="#/live">Live training monitor</LinkButton>
            <LinkButton to="#/attendance" className="btn primary">
              Attendance
            </LinkButton>
          </>
        }
      />

      <Card title="Programme now" sub="Current counts from the LMS · not limited to today">
        <div className="grid g5">
          <LmsKpi label="Active batches" tone="b" summary={lms} pick={(x) => x.batchesActive} sub={() => 'Batches running'} />
          <LmsKpi label="Learners in training" tone="b" summary={lms} pick={(x) => x.learnersActive} sub={() => 'Active enrolments'} />
          <LmsKpi label="Active centres" summary={lms} pick={(x) => x.centresActive} sub={() => 'Training centres'} />
          <LmsKpi label="Active trainers" summary={lms} pick={(x) => x.trainersActive} sub={() => 'Trainers'} />
          <LmsKpi
            label="Attendance to date"
            tone="g"
            summary={lms}
            pick={(x) => x.attendancePercent}
            format={(n) => n + '%'}
            sub={(x) => fmt(x.attended) + ' of ' + fmt(x.recordsMarked) + ' marked records present or late'}
          />
        </div>
        <div className="mt10">
          <LmsSummarySource summary={lms} figures="These counts" />
        </div>
      </Card>

      <div className="mt14">
        <Card title="Today's sessions, attendance and open items">
          <NoData />
        </Card>
      </div>
    </div>
  );
}
