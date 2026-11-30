# G-2: "Show live LMS data" on the Panel screens

Full note (setting, master switch, API, tests, what stays for later): amrut-kalash-api `docs/mt-g2-live-data-setting.md`.

- Module `src/modules/lms-live`: state hook (`GET /lms-reads/live-data`), `LmsDataSource` wrapper, the badge
  ("Local data" / "Live from LMS" + fetch time), live views of the screens, and the System Settings card (en + mr).
- Covered screens: Batches, Training Centres, Trainers, Live Training Monitor, Offline Training, Online Training,
  Attendance. Each page's existing component is unchanged (renamed `Local…Page`); the default export picks the source.
- Off (default, or any error of the state call): the local page exactly as before, no live read.
  On: one live answer per screen; an LMS error is an error state with Retry, never local data.
- Tests: `tests/g2-live-data.test.tsx`, `tests/api-client.test.ts`.
- Hybrid batches (28 Nov 2026, lms-api decision `2026-11-28-hybrid-batch-delivery-mode.md`): the LMS `HYBRID` and the
  Batch Master's stored `BLENDED` are one mode, shown as "Hybrid" (`utils/deliveryMode`, `ModeTag`). A row whose batch
  is Hybrid appears on both Online Training and Offline Training, with a Mode column; a class session keeps its own
  mode (online or offline).
- Not yet: Dashboard / Executive / Today, ToT, detail pages, Progress and later screens.
- Kept permanently (user rule, 21 Nov 2026): Amrut's `lms_*` tables and the local data the off path shows; the setting
  only chooses the source, nothing is removed.

## LMS curriculum (dynamic LMS, 25 Nov 2026)

- While the API says `features.dynamicModules` (`GET /auth/me`; `DYNAMIC_MODULES_ENABLED` of amrut-kalash-api, off by default), the
  Course, Module and Track Variant masters are hidden and old links to them open "LMS Curriculum" (`/lms/curriculum`,
  `/lms/curriculum/:courseCode`): the LMS's published courses, live and read only. Off, or on an older API: the other way
  round (`modules/auth/permissions.ts`, `hiddenMenusOf`).
- A 404 of the LMS is an empty state; any other failure is shown as an error, as on every live screen.
- The registration form's tracks come from `GET /student-registrations/tracks`; the built-in list is only the fallback.
