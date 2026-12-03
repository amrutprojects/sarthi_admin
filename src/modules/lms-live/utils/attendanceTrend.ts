import type { LmsAttendance } from '../types/lmsLive.types';

const DAY_MS = 86_400_000;
const isDay = (s: string | null | undefined): s is string => !!s && /^\d{4}-\d{2}-\d{2}$/.test(s);
const shortDay = (iso: string) =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

/* Upper bound of points: the LMS allows at most 366 days per read. */
const MAX_DAYS = 366;

/*
 * The LMS's day rows (groupBy=day: code = the day, only days with a counted fact) laid out over every day of the period,
 * so the axis is even. A day with no row had nothing marked: 0 attended and 0 absent is what the LMS counted, not a guess.
 */
export function dayTrend(a: LmsAttendance) {
  const byDay = new Map(a.items.filter((i) => isDay(i.code)).map((i) => [i.code, i]));
  const known = [...byDay.keys()].sort();
  const from = isDay(a.dateFrom) ? a.dateFrom : known[0];
  const to = isDay(a.dateTo) ? a.dateTo : known[known.length - 1];
  const days: string[] = [];
  if (from && to)
    for (let t = Date.parse(from + 'T00:00:00Z'); t <= Date.parse(to + 'T00:00:00Z') && days.length < MAX_DAYS; t += DAY_MS)
      days.push(new Date(t).toISOString().slice(0, 10));
  const attended = days.map((d) => (byDay.get(d)?.present ?? 0) + (byDay.get(d)?.late ?? 0));
  const absent = days.map((d) => byDay.get(d)?.absent ?? 0);
  const marked = a.items.reduce((n, i) => n + i.present + i.late + i.absent + i.excused, 0);
  return { from: from ?? null, to: to ?? null, days, labels: days.map(shortDay), attended, absent, marked };
}
