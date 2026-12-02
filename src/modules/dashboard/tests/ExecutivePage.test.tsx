import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../../../tests/test-utils';
import { summaryFixture } from '../../../../tests/fixtures/studentSummary';
import { ApiError } from '../../../services/api-client';
import { studentApi } from '../../students';
import { lmsLiveApi } from '../../lms-live';
import { liveDataOff, liveDataOn, lmsSummaryFixture } from '../../../../tests/fixtures/lmsSummary';
import ExecutivePage from '../pages/ExecutivePage';

function Where() {
  const { pathname, search } = useLocation();
  return <div data-testid="where">{pathname + search}</div>;
}
const renderPage = () =>
  renderWithProviders(
    <Routes>
      <Route path="/executive" element={<ExecutivePage />} />
      <Route path="*" element={<Where />} />
    </Routes>,
    { route: '/executive' },
  );
const kpi = (label: string) => screen.getByText(label, { selector: '.kpi-t' }).closest('.kpi') as HTMLElement;

beforeEach(() => {
  /* "Show live LMS data" is off unless a test switches it on. */
  vi.spyOn(lmsLiveApi, 'state').mockResolvedValue(liveDataOff());
  vi.spyOn(lmsLiveApi, 'summary').mockResolvedValue(lmsSummaryFixture());
});

describe('ExecutivePage — live student figures', () => {
  it('shows Applications / Eligible / Enrolled / Awaiting batch from the summary, with no demo labelling', async () => {
    vi.spyOn(studentApi, 'summary').mockResolvedValue(summaryFixture());
    renderPage();
    await waitFor(() => expect(within(kpi('Applications')).getByText('15,000')).toBeInTheDocument());
    expect(within(kpi('Eligible')).getByText('14,950')).toBeInTheDocument();
    expect(within(kpi('Enrolled')).getByText('0')).toBeInTheDocument();
    expect(within(kpi('Awaiting batch')).getByText('14,950')).toBeInTheDocument();
    expect(screen.getByText('Financial snapshot').closest('h3')).toHaveTextContent(/^Financial snapshot/);
    expect(document.body).not.toHaveTextContent(/demo data|\(demo\)|demo environment/i);
    expect(screen.getAllByText(/Student figures are live as of/).length).toBeGreaterThan(0);
  });

  it('draws the district heatmap from summary.byCentre with links to the filtered list', async () => {
    vi.spyOn(studentApi, 'summary').mockResolvedValue(summaryFixture());
    const { container } = renderPage();
    await screen.findByText(/no students enrolled yet: eligible students/);
    const links = Array.from(container.querySelectorAll('.heat-c[data-go]')).map((e) => e.getAttribute('data-go'));
    expect(links).toContain('#/candidates?bucket=eligible&centre=NAG');
    expect(links).toHaveLength(36);
  });

  it('shows empty states, not invented figures, for everything without a live source', async () => {
    vi.spyOn(studentApi, 'summary').mockResolvedValue(summaryFixture());
    renderPage();
    await waitFor(() => expect(within(kpi('Applications')).getByText('15,000')).toBeInTheDocument());
    const emptyTiles = ['Target'].concat(['GREEN', 'AMBER', 'RED', 'GREY'].map((r) => 'Districts ' + r));
    for (const label of emptyTiles) {
      expect(within(kpi(label)).getByText('—')).toBeInTheDocument();
      expect(within(kpi(label)).getByTestId('no-data')).toHaveTextContent('No data yet');
    }
    /* Live LMS data off: the LMS tiles and the batch status say so; the LMS is not read. */
    for (const label of ['In training', 'Completed', 'Certified']) {
      expect(await within(kpi(label)).findByTestId('no-data')).toHaveTextContent('Live LMS data is off');
    }
    const batchCard = screen.getByText('Batch status').closest('.card') as HTMLElement;
    expect(within(batchCard).getByTestId('no-data')).toHaveTextContent('Turn on “Show live LMS data”');
    expect(lmsLiveApi.summary).not.toHaveBeenCalled();
    const emptyCards = ['Overall programme health', 'Centre health', 'Trainer availability', 'Batch status', 'Critical alerts'];
    for (const title of emptyCards.concat('Financial snapshot')) {
      const card = screen.getByText(title).closest('.card') as HTMLElement;
      expect(within(card).getByTestId('no-data')).toHaveTextContent('No data yet');
    }
    expect(document.body).not.toHaveTextContent(
      /760|Programme Health Indicator|Indicative|Rate per student|Committed to centres|Released to date|due \d/,
    );
    expect(document.body).toHaveTextContent('अद्याप माहिती नाही');
  });

  it('opens the enrolled list from the Enrolled tile', async () => {
    vi.spyOn(studentApi, 'summary').mockResolvedValue(summaryFixture());
    renderPage();
    await waitFor(() => expect(within(kpi('Enrolled')).getByText('0')).toBeInTheDocument());
    await userEvent.click(kpi('Enrolled'));
    expect(screen.getByTestId('where')).toHaveTextContent('/candidates?bucket=enrolled');
  });

  it('shows "—" and Retry when the summary fails', async () => {
    vi.spyOn(studentApi, 'summary').mockRejectedValue(new ApiError('boom', 500, 'ERROR'));
    renderPage();
    expect(await screen.findByText('Could not load the live student figures.', { selector: 'b' })).toBeInTheDocument();
    expect(within(kpi('Applications')).getByText('—')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument();
  });
});

describe('ExecutivePage — LMS figures (live data on)', () => {
  it('fills In training, Completed, Certified and the batch status from the LMS summary', async () => {
    vi.spyOn(lmsLiveApi, 'state').mockResolvedValue(liveDataOn());
    vi.spyOn(studentApi, 'summary').mockResolvedValue(summaryFixture());
    renderPage();
    await waitFor(() => expect(within(kpi('In training')).getByText('987')).toBeInTheDocument());
    expect(within(kpi('Completed')).getByText('203')).toBeInTheDocument();
    expect(within(kpi('Certified')).getByText('181')).toBeInTheDocument();
    expect(within(kpi('Target')).getByTestId('no-data')).toHaveTextContent('No data yet');
    const batchCard = screen.getByText('Batch status').closest('.card') as HTMLElement;
    const kv = Array.from(batchCard.querySelectorAll('.kv')).map((e) => e.textContent);
    expect(kv).toEqual(['Active38', 'Planned5', 'Completed2', 'Cancelled1', 'Total46']);
    expect(screen.getByTestId('lms-summary-source')).toHaveTextContent('Live from LMS');
    /* Refresh reloads both sources (and toasts). */
    if (!document.getElementById('toast-root')) document.body.insertAdjacentHTML('beforeend', '<div id="toast-root"></div>');
    await userEvent.click(screen.getByRole('button', { name: /Refresh/ }));
    await waitFor(() => expect(lmsLiveApi.summary).toHaveBeenCalledTimes(2));
  });
});
