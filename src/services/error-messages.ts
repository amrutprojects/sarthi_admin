/*
 * What the admin shows for a failed request: one plain sentence per error code that amrut-kalash-api can send
 * (its ERROR_CODES, the LMS_* codes and the module codes), plus a fallback per status class. Each sentence says what
 * happened and what to do, and where to go when that helps. Codes, HTTP statuses, paths and library wording are
 * never shown.
 *
 * The API's generic codes (BAD_REQUEST, VALIDATION_ERROR, CONFLICT, NOT_FOUND, FORBIDDEN and the module codes it
 * words itself) carry a sentence written for the exact case ("A centre with this code already exists"). For those
 * the server's sentence is kept (as it is for a 4xx code this catalogue does not know); every other code, every 5xx
 * and every network failure uses the catalogue.
 */

const TRY_LATER = 'Try again in a few minutes. If it keeps happening, contact support.';
const ASK_ADMIN = 'Ask your system administrator to set it up.';

export const ERROR_MESSAGES: Readonly<Record<string, string>> = {
  /* Client-side. */
  NETWORK_ERROR: 'The server cannot be reached. Check your internet connection and try again.',
  DOWNLOAD_FAILED: `The file could not be downloaded. ${TRY_LATER}`,
  ERROR: `Something went wrong. ${TRY_LATER}`,

  /* amrut-kalash-api ERROR_CODES. */
  BAD_REQUEST: 'The request could not be processed. Check the details and try again.',
  VALIDATION_ERROR: 'Some details are missing or not valid. Correct the highlighted fields and try again.',
  UNAUTHORIZED: 'Your session has ended. Sign in again to continue.',
  FORBIDDEN: 'You do not have permission to do this. Ask your administrator for access.',
  CSRF_INVALID: 'Your session could not be verified. Reload the page and try again.',
  SELF_PRIVILEGE_CHANGE: 'You cannot change your own role or access. Ask another administrator to do it.',
  PRIVILEGE_ESCALATION: 'You cannot give access that you do not have yourself. Ask an administrator with that access to do it.',
  PROTECTED_ROLE: 'This role is protected by the system and cannot be changed.',
  NOT_FOUND: 'The record was not found. It may have been removed. Reload the page and try again.',
  ROUTE_NOT_FOUND: 'This page or action is not available. Reload the page and try again.',
  CONFLICT: 'This change conflicts with existing data. Reload the page, check the details and try again.',
  IDEMPOTENCY_KEY_REUSED: 'This form was already sent with different details. Reload the page and send it again.',
  IDEMPOTENCY_IN_PROGRESS: 'This request is still being processed. Wait a moment, then reload the page to see the result.',
  PAYLOAD_TOO_LARGE: 'The data or file is too large. Use a smaller file or send less at a time.',
  RATE_LIMITED: 'Too many requests in a short time. Wait a minute and try again.',
  INTERNAL_ERROR: `Something went wrong on our side. ${TRY_LATER}`,
  SERVICE_UNAVAILABLE: `This service is not available right now. ${TRY_LATER}`,
  NO_LMS_ACCESS: 'Your account has no access to the LMS. Ask your administrator to give you LMS access.',
  SIGNATURE_INVALID: 'The connected service could not be verified. Ask your system administrator to check the LMS connection.',
  API_KEY_INVALID: 'The connected service key is not valid. Go to LMS Integration and check the API keys.',

  /* Live LMS reads. */
  LMS_TIMEOUT: 'The LMS took too long to answer. Try again in a minute.',
  LMS_UNREACHABLE: `The LMS cannot be reached right now. ${TRY_LATER}`,
  LMS_UNAVAILABLE: 'The LMS is not available right now. Try again in a few minutes.',
  LMS_RATE_LIMITED: 'The LMS is busy. Wait a minute and try again.',
  LMS_KEY_REJECTED:
    'The LMS did not accept the connection from this panel. Ask your system administrator to check the LMS connection settings.',
  LMS_SCOPE_MISSING:
    'The LMS key of this panel lacks a scope this screen needs. Ask the LMS administrator to add it to the Sarthi tenant key.',
  LMS_NOT_FOUND: 'The LMS has no data for this item. It may not be published yet. Check it in the LMS and try again.',
  LMS_QUERY_REJECTED: 'The LMS could not answer this search. Change the filters and try again.',
  LMS_BAD_ANSWER: `The LMS sent an answer this panel could not read. ${TRY_LATER}`,
  LMS_ERROR: `The LMS could not complete the request. ${TRY_LATER}`,
  LMS_NOT_CONFIGURED: `The LMS connection is not set up on this server yet. ${ASK_ADMIN}`,
  LMS_READS_DISABLED: 'Live LMS data is not available on this server. Ask your system administrator to switch it on.',
  DYNAMIC_MODULES_DISABLED: 'The LMS curriculum is not switched on yet. Ask your system administrator to switch it on.',
  LMS_LIVE_DATA_OFF: 'Live LMS data is switched off. Go to System Settings to switch it on, then reload the page.',
  LMS_LIVE_DATA_UNAVAILABLE: `Live LMS data cannot be switched on yet, because the LMS connection is not ready. ${ASK_ADMIN}`,
  MASTER_SWITCH_OFF: 'Live LMS data is not available on this server. Ask your system administrator to switch it on.',

  /* Sending students to the LMS. */
  LMS_SYNC_DISABLED: 'Sending students to the LMS is switched off on this server. Ask your system administrator to switch it on.',
  LMS_SYNC_FAILED: `Sending students to the LMS did not finish. ${TRY_LATER}`,
  LMS_TENANT_NOT_CONFIGURED: `Students cannot be sent to the LMS yet, because the LMS connection is not set up. ${ASK_ADMIN}`,
  LMS_CURRICULUM_READ_ONLY: 'The curriculum is now managed in the LMS, so it cannot be changed here. Make the change in the LMS.',
  MISSING_REQUIRED_FIELDS: 'The student is missing details the LMS needs. Open the student, fill in the missing details and send again.',
  LMS_REJECTED_FIELDS: 'The LMS did not accept some of the student’s details. Open the student, correct them and send again.',
  NOT_ELIGIBLE: 'The student is not approved or active any more, so they were not sent to the LMS.',
  LMS_DUPLICATE_SUSPECT: 'The LMS may already have this student. Go to LMS Integration and decide whether it is the same person.',

  /* Configurable form fields. */
  FIELD_HAS_VALUES: 'This field cannot be deleted because records already have a value in it. Archive the field instead.',
  FIELD_STANDARD: 'This is a standard field, so only its visibility can be changed. Hide the field instead.',
  FIELD_TYPE_LOCKED: 'The data type cannot be changed once records have values in this field. Create a new field instead.',
  FIELD_SYSTEM_LOCKED: 'This field is required by the system, so it must stay visible and compulsory.',

  /* Student registration portal (EDP). */
  OTP_INCORRECT: 'The OTP is not correct. Check it and try again.',
  OTP_EXPIRED: 'The OTP has expired. Request a new OTP.',
  OTP_NOT_PENDING: 'No OTP is waiting for this account. Request a new OTP.',
  OTP_TOO_MANY_ATTEMPTS: 'Too many incorrect attempts. Request a new OTP when the current one expires.',
  OTP_RESEND_TOO_SOON: 'Please wait a little before asking for another OTP.',
  EMAIL_NOT_VERIFIED: 'The email address is not verified yet. Verify it first, then try again.',
  EMAIL_NOT_REGISTERED: 'No account uses this email address. Check it, or register first.',
  EMAIL_UNAVAILABLE: 'The email could not be sent right now. Try again in a few minutes.',
  SMS_UNAVAILABLE: 'The OTP SMS could not be sent right now. Try again in a few minutes.',
  ALREADY_SUBMITTED: 'This form has already been submitted, so it cannot be changed.',
  RESET_LINK_INVALID: 'This password reset link is not valid. Request a new link.',
  RESET_LINK_EXPIRED: 'This password reset link has expired. Request a new link.',
  RESET_TOO_SOON: 'A reset link was sent a moment ago. Wait a minute before asking for another one.',
  SIGNUP_PASSWORD_MISMATCH: 'The passwords do not match. Enter the same password in both boxes.',
};

/* Codes whose server sentence is written for the exact case and is safe to show as it is. */
const SERVER_WORDED = new Set([
  'BAD_REQUEST',
  'UNAUTHORIZED',
  'VALIDATION_ERROR',
  'CONFLICT',
  'NOT_FOUND',
  'FORBIDDEN',
  'FIELD_HAS_VALUES',
  'FIELD_STANDARD',
  'FIELD_TYPE_LOCKED',
  'FIELD_SYSTEM_LOCKED',
  'LMS_LIVE_DATA_UNAVAILABLE',
]);

/* The sentence for a status when the code is unknown. */
export function messageForStatus(status: number): string {
  if (status === 0) return ERROR_MESSAGES.NETWORK_ERROR;
  if (status === 401) return ERROR_MESSAGES.UNAUTHORIZED;
  if (status === 403) return ERROR_MESSAGES.FORBIDDEN;
  if (status === 404) return ERROR_MESSAGES.NOT_FOUND;
  if (status === 409) return ERROR_MESSAGES.CONFLICT;
  if (status === 413) return ERROR_MESSAGES.PAYLOAD_TOO_LARGE;
  if (status === 422) return ERROR_MESSAGES.VALIDATION_ERROR;
  if (status === 429) return ERROR_MESSAGES.RATE_LIMITED;
  if (status >= 500) return ERROR_MESSAGES.INTERNAL_ERROR;
  if (status >= 400) return ERROR_MESSAGES.BAD_REQUEST;
  return ERROR_MESSAGES.ERROR;
}

/* The catalogue sentence for a code, else the status-class sentence. */
export function messageForCode(code: string | undefined, status: number): string {
  /* "ERROR" is the client's own placeholder for an answer without a code: the status says more. */
  return (code && code !== 'ERROR' && ERROR_MESSAGES[code]) || messageForStatus(status);
}

/*
 * The whole-request sentence shown for a failure: the server's own sentence for the codes it words per case and for
 * unknown codes (below 500 only), otherwise the catalogue.
 */
export function userMessage(serverMessage: string | undefined | null, code: string | undefined, status: number): string {
  const text = serverMessage?.trim();
  const catalogued = !!code && code in ERROR_MESSAGES && !SERVER_WORDED.has(code);
  if (text && !catalogued && status > 0 && status < 500) return text;
  return messageForCode(code, status);
}

/* "date_of_birth" / "dateOfBirth" / "body.date_of_birth" → "Date of birth", for naming a field without its key. */
export function fieldName(key: string): string {
  const last =
    key
      .split('.')
      .filter((p) => !/^\d+$/.test(p))
      .pop() ?? key;
  const words = last
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
  if (words.length > 1 && words[words.length - 1] === 'id') words.pop();
  const text = words.join(' ');
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : 'A field';
}
