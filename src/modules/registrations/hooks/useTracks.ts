import { useQuery } from '@tanstack/react-query';
import { TRACKS } from '../constants';
import { registrationApi } from '../services/registrationApi';

type Track = { code: string; name: string };

/*
 * The tracks of the registration form: the API's list, else (an older server, an error) the built-in one. The student
 * being edited keeps a track that is no longer on offer, under its own name, so the form shows and saves it.
 */
export function useTracks(student?: { trackCode: string | null; trackName: string | null }): Track[] {
  const q = useQuery({ queryKey: ['registrations', 'tracks'], queryFn: registrationApi.tracks, retry: false, staleTime: 60_000 });
  const offered: Track[] = q.isPending ? [] : (q.data ?? TRACKS);
  const own = student?.trackCode;
  if (!own || offered.some((t) => t.code === own)) return offered;
  return [...offered, { code: own, name: student.trackName ?? own }];
}
