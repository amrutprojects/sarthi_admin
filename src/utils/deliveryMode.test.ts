import { describe, expect, it } from 'vitest';
import { DELIVERY_MODE_LABELS } from '../features/cms/batch/types/batch.types';
import { HYBRID_LABEL, isHybridMode, matchesDeliveryMode } from './deliveryMode';

/* Batch delivery modes (user decision 28 Nov 2026): Batch Master BLENDED and LMS HYBRID are one mode, shown as "Hybrid". */
describe('delivery modes', () => {
  it('reads HYBRID and BLENDED as the hybrid mode, in any case', () => {
    expect(['HYBRID', 'BLENDED', 'hybrid', 'Blended'].map(isHybridMode)).toEqual([true, true, true, true]);
    expect(['OFFLINE', 'ONLINE', '', null, undefined].map(isHybridMode)).toEqual([false, false, false, false, false]);
  });

  it('a hybrid batch belongs on both the Online and the Offline screen; others only on their own', () => {
    for (const m of ['HYBRID', 'BLENDED']) {
      expect(matchesDeliveryMode(m, 'ONLINE')).toBe(true);
      expect(matchesDeliveryMode(m, 'OFFLINE')).toBe(true);
    }
    expect(matchesDeliveryMode('ONLINE', 'ONLINE')).toBe(true);
    expect(matchesDeliveryMode('online', 'ONLINE')).toBe(true);
    expect(matchesDeliveryMode('ONLINE', 'OFFLINE')).toBe(false);
    expect(matchesDeliveryMode('OFFLINE', 'ONLINE')).toBe(false);
    expect(matchesDeliveryMode(null, 'OFFLINE')).toBe(false);
  });

  it('the Batch Master keeps the stored value BLENDED but labels it Hybrid', () => {
    expect(DELIVERY_MODE_LABELS.BLENDED).toBe(HYBRID_LABEL);
    expect(HYBRID_LABEL).toBe('Hybrid');
  });
});
