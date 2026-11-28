import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RequireAccess from '../src/app/routing/RequireAccess';
import { ADMIN_ROUTES, SIDEBAR_NAV, isNavGroup } from '../src/constants/navigation';
import { canOpen, featureHiddenMenus } from '../src/modules/auth/permissions';
import { lmsLiveApi, type LiveDataState } from '../src/modules/lms-live';
import LmsCurriculumListPage from '../src/modules/lms-live/pages/LmsCurriculumListPage';
import LmsCurriculumPage from '../src/modules/lms-live/pages/LmsCurriculumPage';
import { ApiError } from '../src/services/api-client';
import { CURRICULUM } from './fixtures/lmsCurriculum';
import { renderWithProviders } from './test-utils';

/* Dynamic LMS, wave 9: the curriculum comes from the LMS; the panel's own curriculum masters are hidden. */
const auth = { permissions: new Set<string>(), hiddenMenus: new Set<string>(), portal: 'admin', primaryRole: null };
vi.mock('../src/modules/auth/auth-context', () => ({ useAuth: () => auth }));
vi.mock('../src/modules/auth/components/Can', () => ({ useHome: () => ({ k: 'dashboard', l: 'Dashboard', r: '/dashboard' }) }));

const MASTERS = ['lms-courses', 'lms-course-modules', 'lms-track-variants'];
const LIVE = { setting: true, masterSwitch: true, configured: true, live: true, source: 'live' } as LiveDataState;
const FETCHED = '2026-11-25T09:30:00.000Z';
const at = (path: string) =>
  renderWithProviders(
    <Routes>
      <Route path="/lms/curriculum" element={<LmsCurriculumListPage />} />
      <Route path="/lms/curriculum/:courseCode" element={<LmsCurriculumPage />} />
    </Routes>,
    { route: path },
  );

beforeEach(() => {
  vi.restoreAllMocks();
  vi.spyOn(lmsLiveApi, 'state').mockResolvedValue(LIVE);
});

describe('the menus of the switch', () => {
  const codes = new Set(MASTERS.map((m) => `${m}.view`));
  it.each([
    ['off (or a server without the switch)', false],
    ['on', true],
  ])('%s: masters and LMS curriculum are never both shown', (_name, on) => {
    const hidden = new Set(featureHiddenMenus(on));
    for (const m of MASTERS) expect(canOpen(codes, m, hidden)).toBe(!on);
    expect(canOpen(codes, 'lms-curriculum', hidden)).toBe(on);
  });

  it('needs a curriculum view right or LMS Integration, and never opens for a Website Admin', () => {
    const on = new Set(featureHiddenMenus(true));
    expect(canOpen(new Set(['lms-entities.view', 'centres.view']), 'lms-curriculum', on)).toBe(false);
    expect(canOpen(new Set(['lms.view']), 'lms-curriculum', on)).toBe(true);
    expect(canOpen(codes, 'lms-curriculum', on, 'website')).toBe(false);
  });

  it('stands in the sidebar right before the Course Master, and every page of it is guarded by its own menu', () => {
    const keys = SIDEBAR_NAV.filter((n) => !isNavGroup(n)).map((n) => (n as { k: string }).k);
    expect(keys.indexOf('lms-curriculum')).toBe(keys.indexOf('lms-courses') - 1);
    expect(ADMIN_ROUTES.filter((r) => r[2] === 'lms-curriculum').map((r) => r[0])).toEqual([
      '/lms/curriculum',
      '/lms/curriculum/:courseCode',
    ]);
  });

  it.each([
    [true, 'LMS curriculum page'],
    [false, 'Course Master page'],
  ])('an old link to the Course Master, switch on = %s, opens: %s', async (on, expected) => {
    auth.permissions = codes;
    auth.hiddenMenus = new Set(featureHiddenMenus(on));
    renderWithProviders(
      <Routes>
        <Route
          path="/lms/courses"
          element={
            <RequireAccess navKey="lms-courses">
              <p>Course Master page</p>
            </RequireAccess>
          }
        />
        <Route path="/lms/curriculum" element={<p>LMS curriculum page</p>} />
      </Routes>,
      { route: '/lms/courses' },
    );
    expect(await screen.findByText(expected)).toBeInTheDocument();
  });
});

describe('<LmsCurriculumListPage>', () => {
  it('lists the courses with a link to each curriculum', async () => {
    vi.spyOn(lmsLiveApi, 'courses').mockResolvedValue({
      data: [{ code: 'SYN/COURSE', entityCode: 'SBX-02', status: 'PUBLISHED' }],
      source: 'live',
      fetchedAt: FETCHED,
    });
    at('/lms/curriculum');
    expect(await screen.findByRole('link', { name: 'SYN/COURSE' })).toHaveAttribute('href', '/lms/curriculum/SYN%2FCOURSE');
    expect(screen.getByText('SBX-02')).toBeInTheDocument();
  });

  it('reads nothing while live LMS data is off', async () => {
    vi.spyOn(lmsLiveApi, 'state').mockResolvedValue({ ...LIVE, live: false, source: 'local' });
    const courses = vi.spyOn(lmsLiveApi, 'courses');
    at('/lms/curriculum');
    expect(await screen.findByText('Live LMS data is switched off')).toBeInTheDocument();
    expect(courses).not.toHaveBeenCalled();
  });
});

describe('<LmsCurriculumPage>', () => {
  it('shows every part of a module, in all its languages, and nothing to edit', async () => {
    const read = vi.spyOn(lmsLiveApi, 'curriculum').mockResolvedValue({ data: CURRICULUM, source: 'live', fetchedAt: FETCHED });
    at('/lms/curriculum/SYN-COURSE');
    const first = within(await screen.findByRole('region', { name: 'Module 1' }));
    expect(read).toHaveBeenCalledWith('SYN-COURSE');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Synthetic Course');
    expect(screen.getByText('कृत्रिम अभ्यासक्रम')).toHaveAttribute('lang', 'mr');
    expect(first.getByText('Mandatory')).toBeInTheDocument();
    expect(first.getByText('60 core hours · 10–20 training hours')).toBeInTheDocument();
    for (const text of [
      'U-1',
      'First unit',
      'Welcome',
      'Video',
      'Document · optional',
      'OJT-1',
      'On the job · 5 hours',
      'Unit test',
      'Formal',
    ])
      expect(first.getByText(text)).toBeInTheDocument();
    expect(first.getByText('Ready to begin')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /edit|delete|create|retire|save/i })).not.toBeInTheDocument();
  });

  it('shows only the parts a module has, and survives one with none', async () => {
    vi.spyOn(lmsLiveApi, 'curriculum').mockResolvedValue({ data: CURRICULUM, source: 'live', fetchedAt: FETCHED });
    at('/lms/curriculum/SYN-COURSE');
    const track = within(await screen.findByRole('region', { name: 'Module 7 T-NEW' }));
    expect(track.getByText('Track T-NEW')).toBeInTheDocument();
    expect(track.getByText('Optional')).toBeInTheDocument();
    expect(track.queryByText('Units and lessons')).not.toBeInTheDocument();
    expect(track.getByText('Untitled')).toBeInTheDocument();
    expect(
      within(screen.getByRole('region', { name: 'Module' })).getByText('The LMS lists no content for this module.'),
    ).toBeInTheDocument();
  });

  it('a course without modules says so', async () => {
    vi.spyOn(lmsLiveApi, 'curriculum').mockResolvedValue({ data: { ...CURRICULUM, modules: [] }, source: 'live', fetchedAt: FETCHED });
    at('/lms/curriculum/SYN-COURSE');
    expect(await screen.findByText('No modules')).toBeInTheDocument();
  });

  it('a 404 of the LMS is an empty state, not an error, and can be tried again', async () => {
    const read = vi
      .spyOn(lmsLiveApi, 'curriculum')
      .mockRejectedValueOnce(new ApiError('The LMS has no such read', 404, 'LMS_NOT_FOUND'))
      .mockResolvedValue({ data: CURRICULUM, source: 'live', fetchedAt: FETCHED });
    at('/lms/curriculum/SYN-COURSE');
    expect(await screen.findByText('No curriculum from the LMS')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: 'Module 1' })).toBeInTheDocument();
    expect(read).toHaveBeenCalledTimes(2);
  });

  it.each([
    ['LMS_UNREACHABLE', 503, 'The LMS cannot be reached right now.'],
    ['LMS_KEY_REJECTED', 503, 'The LMS did not accept the connection from this panel.'],
    ['DYNAMIC_MODULES_DISABLED', 404, 'The LMS curriculum is not switched on yet.'],
  ])('%s is shown as an error', async (code, status, text) => {
    vi.spyOn(lmsLiveApi, 'curriculum').mockRejectedValue(new ApiError('x', status, code));
    at('/lms/curriculum/SYN-COURSE');
    expect(await screen.findByRole('alert')).toHaveTextContent(text);
  });
});
