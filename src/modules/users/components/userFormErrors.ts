import { ApiError } from '../../../services/api-client';
import type { UserFormValues } from '../schemas/userSchema';

const FIELDS = ['name', 'email', 'password'] as const;

/* Field errors from a 422 / 409 response, mapped onto the form by each detail's field (never by matching text). */
export function serverFieldErrors(err: unknown): Partial<Record<keyof UserFormValues, string>> {
  if (!(err instanceof ApiError) || (err.code !== 'VALIDATION_ERROR' && err.code !== 'CONFLICT')) return {};
  const out: Partial<Record<keyof UserFormValues, string>> = {};
  for (const d of err.details) {
    const f = d.field?.replace(/^body\./, '');
    if (f && (FIELDS as readonly string[]).includes(f)) out[f as keyof UserFormValues] = d.message;
  }
  return out;
}
