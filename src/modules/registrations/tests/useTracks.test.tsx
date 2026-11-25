import { renderHook, waitFor } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { testQueryClient } from '../../../../tests/test-utils';
import { ApiError } from '../../../services/api-client';
import { TRACKS } from '../constants';
import { useTracks } from '../hooks/useTracks';
import { registrationApi } from '../services/registrationApi';

/* The registration form's track list comes from the API; the built-in list is only its fallback. */
const LMS = [
  { code: 'T03', name: 'Web Design & Development', nameMr: null },
  { code: 'AGRI-1', name: 'Agri Tech', nameMr: 'कृषी तंत्रज्ञान' },
];
const run = (student?: { trackCode: string | null; trackName: string | null }) => {
  const client = testQueryClient();
  return renderHook(() => useTracks(student), {
    wrapper: ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>,
  });
};

describe('useTracks', () => {
  beforeEach(() => vi.restoreAllMocks());

  it("gives the API's list, nothing before it came", async () => {
    vi.spyOn(registrationApi, 'tracks').mockResolvedValue(LMS);
    const { result } = run();
    expect(result.current).toEqual([]);
    await waitFor(() => expect(result.current.map((t) => t.code)).toEqual(['T03', 'AGRI-1']));
  });

  it('gives the built-in list when the API cannot say (an older server, an error)', async () => {
    vi.spyOn(registrationApi, 'tracks').mockRejectedValue(new ApiError('Validation failed', 422, 'VALIDATION_ERROR'));
    const { result } = run();
    await waitFor(() => expect(result.current).toEqual(TRACKS));
  });

  it('keeps the track of the student being edited, under its own name, once', async () => {
    vi.spyOn(registrationApi, 'tracks').mockResolvedValue(LMS);
    const withdrawn = run({ trackCode: 'T05', trackName: 'IT Infrastructure' });
    await waitFor(() => expect(withdrawn.result.current).toHaveLength(3));
    expect(withdrawn.result.current[2]).toEqual({ code: 'T05', name: 'IT Infrastructure' });
    const offered = run({ trackCode: 'T03', trackName: 'Web Design & Development' });
    await waitFor(() => expect(offered.result.current).toEqual(LMS));
  });
});
