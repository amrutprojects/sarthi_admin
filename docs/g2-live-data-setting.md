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
- Dashboard / Executive / Today (2 Dec 2026): LMS tiles read `GET /lms-reads/summary` (`useLmsSummary`, `LmsKpi`,
  `LmsSummarySource`) only while live data is on; off, the tile shows "—" with "Live LMS data is off" (no read). A figure
  the summary does not send shows "Not reported by the LMS", never 0. From the summary: Dashboard Training Active
  (`learners.active`), Completed (`learners.completed`, with `outcomes.completionsApproved`), Certified
  (`outcomes.certificatesIssued`); Executive In training, Completed, Certified and Batch status (`batches.*`); Today
  active batches, learners in training, active centres and trainers, and attendance % over all marked records (the
  summary has no per-day figures). Still "No data yet": Total Target, Assessed, the RAG/district/finance cards, mode
  split, the dashboard's 28-day trend card and today's sessions. The summary has no district filter, so the Dashboard
  says so when a district is picked.
- Attendance: a day trend (`GET /lms-reads/attendance?groupBy=day`, the LMS's last 30 days, every day on the axis) and
  self check-in / geo check-in / selfie columns, "—" while the LMS hides how marks were made
  (`REPORTS_HIDE_MARK_SOURCE`). The M3 attendance reports show "—" for them too.
- Not yet: ToT, detail pages, Progress and later screens.
- Kept permanently (user rule, 21 Nov 2026): Amrut's `lms_*` tables and the local data the off path shows; the setting
  only chooses the source, nothing is removed.

## LMS curriculum (dynamic LMS, 25 Nov 2026)

- While the API says `features.dynamicModules` (`GET /auth/me`; `DYNAMIC_MODULES_ENABLED` of amrut-kalash-api, off by default), the
  Course, Module and Track Variant masters are hidden and old links to them open "LMS Curriculum" (`/lms/curriculum`,
  `/lms/curriculum/:courseCode`): the LMS's published courses, live and read only. Off, or on an older API: the other way
  round (`modules/auth/permissions.ts`, `hiddenMenusOf`).
- A 404 of the LMS is an empty state; any other failure is shown as an error, as on every live screen.
- The registration form's tracks come from `GET /student-registrations/tracks`; the built-in list is only the fallback.
- MT-66 screens (2 Dec 2026; amrut-kalash-api `/lms-reads`, lms-api tenant-api.md §2b): Batch detail
  (`/batches/:batchCode`), Trainer detail (`/trainers/:trainerCode`), Trainer ToT (`/tot`), Student Progress (`/progress`,
  one learner with `?student=` → `/learner-progress`), At-Risk Engine (`/learners`, at-risk filter on by default),
  Assessments (`/assessment-results`: attempts and competency bands, no score or pass / fail), Certification
  (`/certificates`), and the Lifecycle "Training stages" card (totals of one-row `/learners` pages per enrolment status).
  Live-only screens (`LiveOnlyPage`): off = "Live LMS data is switched off", no read. Server-paged tables
  (`LivePagedPage` / `LivePagedTable` on `ServerTable`, 50 rows a page) with the API's own filters; a value the LMS does
  not report is "—", never 0. Learner rows show the name and register code from Amrut's register (`registerMatch:
  MATCHED`), else the LMS learner code with "Not in the student register" or, for users without the register's rights,
  "Name shown to student register users only". A key without the read's scope (`LMS_SCOPE_MISSING`) names the scope.
  The Dashboard "Assessed" tile stays "No data yet": no LMS read gives a count of assessed learners. Tests:
  `tests/mt66-live-screens.test.tsx`, `src/modules/candidates/tests/LifecyclePage.test.tsx`.
- Removed (2 Dec 2026): the "LMS menus" drawer of LMS roles (`/lms-access/*`), because the LMS retired the shared
  sign-in it fed. New roles are Admin Panel roles only; an existing LMS role shows "Grants nothing" and can be made an
  Admin Panel role.
