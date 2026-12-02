import { screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../../../tests/test-utils';
import { liveDataOff, liveDataOn, lmsSummaryFixture } from '../../../../tests/fixtures/lmsSummary';
import { ApiError } from '../../../services/api-client';
import { lmsLiveApi } from '../../lms-live';
import TodayPage from '../pages/TodayPage';

const kpi = (label: string) => screen.getByText(label, { selector: '.kpi-t' }).closest('.kpi') as HTMLElement;
const LMS_TILES = ['Active batches', 'Learners in training', 'Active centres', 'Active trainers', 'Attendance to date'];

beforeEach(() => {
  vi.spyOn(lmsLiveApi, 'state').mockResolvedValue(liveDataOff());
  vi.spyOn(lmsLiveApi, 'summary').mockResolvedValue(lmsSummaryFixture());
});

describe('TodayPage', () => {
  it('live data off: the LMS tiles say so; today’s sessions keep the honest empty state; nothing invented', async () => {
    renderWithProviders(<TodayPage />);
    expect(screen.getByRole('heading', { name: /Today's Control Room/ })).toBeInTheDocument();
    for (const l of LMS_TILES) {
      expect(await within(kpi(l)).findByTestId('no-data')).toHaveTextContent('Live LMS data is off');
      expect(within(kpi(l)).getByText('—')).toBeInTheDocument();
    }
    const today = screen.getByText("Today's sessions, attendance and open items").closest('.card') as HTMLElement;
    expect(within(today).getByTestId('no-data')).toHaveTextContent('No data yet');
    expect(document.body).toHaveTextContent('अद्याप माहिती नाही');
    expect(document.body).not.toHaveTextContent(/Operational snapshot|2026|Sessions today|Students present|Session schedule|LIVE/);
    expect(lmsLiveApi.summary).not.toHaveBeenCalled();
    expect(document.title).toBe("Today's Operations — AMRUT × SUMAGO Admin");
  });

  it('live data on: current counts from the LMS summary, labelled as not limited to today', async () => {
    vi.mocked(lmsLiveApi.state).mockResolvedValue(liveDataOn());
    renderWithProviders(<TodayPage />);
    await waitFor(() => expect(within(kpi('Active batches')).getByText('38')).toBeInTheDocument());
    expect(within(kpi('Learners in training')).getByText('987')).toBeInTheDocument();
    expect(within(kpi('Active centres')).getByText('31')).toBeInTheDocument();
    expect(within(kpi('Active trainers')).getByText('57')).toBeInTheDocument();
    expect(within(kpi('Attendance to date')).getByText('90%')).toBeInTheDocument();
    expect(within(kpi('Attendance to date')).getByText('8,143 of 9,050 marked records present or late')).toBeInTheDocument();
    expect(screen.getByText(/not limited to today/)).toBeInTheDocument();
    expect(screen.getByTestId('lms-summary-source')).toHaveTextContent('Live from LMS');
    /* The summary has no per-day figures. */
    const today = screen.getByText("Today's sessions, attendance and open items").closest('.card') as HTMLElement;
    expect(within(today).getByTestId('no-data')).toBeInTheDocument();
  });

  it('attendance % the LMS cannot compute (nothing marked) is "not reported", not 0%', async () => {
    vi.mocked(lmsLiveApi.state).mockResolvedValue(liveDataOn());
    vi.mocked(lmsLiveApi.summary).mockResolvedValue(
      lmsSummaryFixture({ attendance: { sessionsScheduled: 0, recordsMarked: 0, attended: 0, attendancePercent: null } }),
    );
    renderWithProviders(<TodayPage />);
    await waitFor(() => expect(within(kpi('Active batches')).getByText('38')).toBeInTheDocument());
    expect(within(kpi('Attendance to date')).getByTestId('no-data')).toHaveTextContent('Not reported by the LMS');
  });

  it('an LMS error is shown with Retry', async () => {
    vi.mocked(lmsLiveApi.state).mockResolvedValue(liveDataOn());
    vi.mocked(lmsLiveApi.summary).mockRejectedValue(new ApiError('boom', 503, 'LMS_UNAVAILABLE'));
    renderWithProviders(<TodayPage />);
    expect(await screen.findByText('Live LMS data could not be loaded')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });

  it('keeps the real navigation links', () => {
    renderWithProviders(<TodayPage />);
    expect(screen.getByText('Live training monitor')).toBeInTheDocument();
    expect(screen.getByText('Attendance')).toBeInTheDocument();
  });
});
