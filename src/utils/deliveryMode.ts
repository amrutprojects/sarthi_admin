/*
 * Batch delivery modes across the Panel and the LMS (user decision 28 Nov 2026). The Batch Master stores BLENDED; the
 * LMS sends HYBRID for the same mode. Both read as one mode, shown to users as "Hybrid". A hybrid batch counts as both
 * online and offline. Class sessions keep their own mode (OFFLINE or ONLINE) and are never hybrid.
 */
export const HYBRID_LABEL = 'Hybrid';

/* True for the hybrid batch mode, whichever system's spelling (LMS HYBRID, Batch Master BLENDED). */
export function isHybridMode(mode: string | null | undefined): boolean {
  const m = (mode ?? '').toUpperCase();
  return m === 'HYBRID' || m === 'BLENDED';
}

/* Whether a row of this batch-level mode belongs on the Online or the Offline screen: its own mode, or hybrid. */
export function matchesDeliveryMode(mode: string | null | undefined, wanted: 'OFFLINE' | 'ONLINE'): boolean {
  return (mode ?? '').toUpperCase() === wanted || isHybridMode(mode);
}
