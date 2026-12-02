/* Codes of the LMS shown on the live screens. */

/* "IN_PROGRESS" → "In progress". */
export const labelOf = (code: string | null | undefined): string =>
  code ? code.charAt(0) + code.slice(1).toLowerCase().replace(/_/g, ' ') : '—';

/* The API's own patterns (amrut-kalash-api lms-reads.validation.ts). */
export const BATCH_CODE_RE = /^[A-Z0-9][A-Z0-9-]{0,39}$/;
export const upper = (v: string) => v.trim().toUpperCase();
