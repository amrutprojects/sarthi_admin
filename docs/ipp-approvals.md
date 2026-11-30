# IPP approvals

Sidebar group **IPP Approvals**, module `src/modules/ipp-approvals`. Student forms of IPP (the 3 Month Internship Placement Program, a separate
project) that its Auditor approved and sent in batches are decided here: Divisional Officer → COEP → Head Office, or the Super Admin while Head
Office approval is off. API: sarthi-api `docs/ipp-approvals.md` (`/api/v1/ipp-approvals`).

## Screens

| Path | Menu key | What it does |
|---|---|---|
| `/ipp-approvals/dashboard` | `ipp-dashboard` | The dashboard of the user's level (`GET /dashboard`): Head Office (statewide: Applications, Approved, Batches with how many are ongoing and ended, Avg. attendance, Certified, Placed; approval pipeline; certified vs placed by division; placement vs the 80% target), COEP (Batches ongoing, Candidates in training, Assessments done, Avg. score, Certified, Pending; enrolled vs certified by course; attendance by month; certification status) or Divisional Officer (the Head Office's figures for their districts, by district). A user of several levels switches (`?as=HO\|COEP\|DO`); one who decides at none gets the Head Office's. Then how many applications each list holds and where they are, every figure a link to its list. What SARTHI does not record (attendance, assessments and scores, certification, placement) shows 0, with a note |
| `/ipp-approvals` | `ipp-approvals` | Applications: To decide · Sent on · Sent back · All; search, stage, district, batch; select and approve several; approve or reject one |
| `/ipp-approvals/applications/:id` | `ipp-approvals` | Form by step, documents (preview, download), corrections, history, Approve / Reject, Previous / Next in the list it was opened from |
| `/ipp-approvals/batches`, `/ipp-approvals/batches/:id` | `ipp-approvals` | Batches with where their students are now; one batch with its applications and "Approve all that wait for me" |
| `/ipp-officers` | `ipp-officers` | Districts of each Divisional Officer; warning for districts with waiting applications and no officer |
| `/settings` | `settings` | Cards "Head Office approval" and "IPP connection" (hidden on 403 / 404; changing needs `settings.update`) |

## Rules

- What a user sees and decides comes from the API: `summary.stages` (none = read-only: the whole list, no tabs, checkboxes or decisions) and each
  row's `canDecide`. Permissions only open the menus (`ipp-approvals.view`, `ipp-officers.view`), allow editing officers (`ipp-officers.update`) and
  word the read-only note.
- The selection stays across pages and is cleared when the tab or a filter changes. "Select all in this batch" (with a batch filter) uses
  `POST /batches/:id/approve`, so the search and the other filters do not limit it; the confirmation says so.
- The approval confirmation names the next approval authority from the stage the application is at (`labels.ts`): Divisional Officer → "will be
  forwarded to the COEP for further review and approval"; COEP → "… to the Head Officer (HO) for final review and approval", or "… to the Super
  Admin …" while Head Office approval is off; Head Office or Super Admin → "this will be its final approval". Several at one stage get that stage's
  sentence; at several stages, each stage's next authority is named. A second approval still asks the reason.
- Divisional Officers, COEP and Head Officers (`GET /auth/me` → `portal: 'ipp'`) see IPP Approvals only: IPP Dashboard (their start screen)
  and Applications; no programme Dashboard, Outcomes, Certificate Verification or public site links, and every other screen shows the access
  notice or "Page not found" by direct URL (`modules/auth/permissions.ts` `IPP_OFFICER_MENUS`).
- IPP Dashboard (`ipp-dashboard`) has no permission or Menu Visibility row of its own: it opens and closes with Applications
  (`MENU_GROUPS`). The breadcrumb starts with the programme Dashboard only for those who may open it.
- Divisional Officers, COEP and Head Officers (portal `ipp`) see who decided by role only: "Approved by COEP", "Sent back by
  Divisional Officer", "verified by IPP Auditor", never the person's name (`hooks/useShowNames.ts`). The full panel (Super Admin,
  administrators) sees the name with the role, as the Auditor does in IPP.
- The dashboards count the ongoing batches as IPP sends them: its Auditor starts a batch once every student is final approved,
  then ends it (Batches tile: "N ongoing · N ended"; COEP: Batches ongoing; Candidates in training = final approved in an
  ongoing batch).
- Every figure and bar SARTHI records opens its list: Applications and the pipeline bars the applications (All, filtered by
  `stage`, or `past=AUDITOR|DIVISION|COEP` for "approved by a level, wherever it is now"), Batches the batches (Batches ongoing:
  `?status=ONGOING`), Candidates in training and Pending the final approved of ongoing batches (`batchStatus=ONGOING`), a course
  its enrolled (`course=…`). What SARTHI does not record (attendance, assessments, certification, placement) opens nothing.
  When the user sees only part of a figure (a Head Officer sees a form once it reaches the final level), the tile says
  "N you see" and the hover says so (`GET /dashboard` → `open`).
- Applications: the Stage filter also offers "approved by a level" (`past`), with a Batch status filter, and a course filter
  (from the dashboard) shown as a chip to remove. Batches: a Batch status column (Not started / Ongoing since … / Ended on …)
  and filter.
- A rejection concerns one application and needs a reason of 3–500 characters.
- A 409 (the application has moved on) shows the API's message, and every query of the module is read again, as after each write.
- Filters, sorting and the page are in the URL. Documents are streamed from IPP through the API and shown through an object URL of the document's
  own type (PDF, image, video); anything else can only be downloaded.
- The counts on the tabs and the dashboard are the ones the API gives (`summary.views`). An API without `views` gives To decide (`toDecide`)
  and All (sum of `counts`) only; Sent on and Sent back then show no count.

## Tests

`src/modules/ipp-approvals/tests/`: dashboard, list, application, batches, officer districts, settings cards, menu and permissions, API paths and wording.
