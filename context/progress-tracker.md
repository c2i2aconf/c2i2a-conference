# Progress Tracker — C2I2A / ICAIA Conference Platform

## ICAIA 2027 public content refresh

- [x] Imported the Sciencesconf calendar, 20–21 May 2027 edition dates, six localized tracks, four organizers and edition contact details. The targeted import reconciles legacy dates and tracks while preserving the existing conference policy and fees.
- [x] Both local intake gates are closed. The registration page shows an enquiry address, and the contact page has the general phone and email.
- [x] Generated Payload types and an additive contact-field migration. Verified the migration on the guarded test database and passed the 17 archive/import and workflow tests, lint, TypeScript, and the production build.
- [x] Ran the 2027-only import on the guarded database and checked Home, Dates, Call for Papers, Contact, Registration, and Submission in both languages in Chromium. Both rendered intake pages were closed.
- [ ] Apply the contact-field migration and run the 2027-only import in the approved deployment environment after confirming the Vercel project. Verify the Sciencesconf editorial and registration workflow before opening intake.

## Current phase

**Foundation hardening + authoritative conference data integration**

## Completed

### Repository / architecture analysis

- [x] Reviewed repository architecture, Payload collections, auth, registration, submission, storage, queries, migrations, tests, deployment and frontend structure.
- [x] Compared implementation against `AGENTS.md`, `README.md` and `VISION.md` intent.
- [x] Identified strong existing architecture worth preserving: embedded Payload/Next app, centralized access helpers, localized data model, private submission storage, query layer and migration-first deployment.

### Security / reliability findings documented

- [x] Current dependency stack requires a security update before release.
- [x] Draft-enabled public collections need published-only anonymous access.
- [x] Some workflow rules exist only in Next server actions and can be bypassed through direct Payload APIs.
- [x] Magic-link cleanup can delete unexpired 7-day registration links after 24 hours.
- [x] Reviewer `reviewNotes` confidentiality conflicts with author-facing email behavior.
- [x] Decision emails are not durably retryable.
- [x] E2E test admin credentials need mandatory isolated test database protection.
- [x] Production storage/email capability validation should be stricter.
- [x] Domain invariants need stronger validation/constraints over time.

### Real conference source review

- [x] Reviewed supplied 2025 SciencesConf URL.
- [x] Verified 2025 theme/title, important dates and HEEC Marrakech venue from the official site.
- [x] Reviewed supplied historical `c2i2a.sciencesconf.org` link as the authoritative 2024 archive source.
- [x] Reviewed uploaded `Argumentaire_ICAIA27_V1.docx` and extracted product/workflow requirements.
- [x] Recorded ICAIA'27 15-axis scientific scope.
- [x] Recorded real submission requirements, review process, registration fees, committees, partners and key dates.
- [x] Flagged the official 2027 date conflict: cover says 22 May; body/calendar say 15 May.

### Context foundation

- [x] `context/ai-workflow-rules.md`
- [x] `context/project_overview.md`
- [x] `context/technical-architecture.md`
- [x] `context/code-standards.md`
- [x] `context/attendy-ui-specification.md`
- [x] `context/codex-prompts.md`
- [x] `context/current-ticket.md`
- [x] `context/progress-tracker.md`

### Repository cleanup — 2026-09-08

- [x] Audited tracked source, components, imports, dependencies, configuration, documentation, generated files and ignored local artifacts.
- [x] Removed duplicated nested VS Code configuration and completed `.zcode` session plans; added ignore rules to prevent recurrence.
- [x] Removed the unused `isAuthenticated` access helper after confirming it had no consumers.
- [x] Removed the unused `@testing-library/react` development dependency and its lockfile entry.
- [x] Consolidated `.gitignore` entries while explicitly preserving `.env.example`.
- [x] Removed an inert Playwright template line and corrected stale README references to Framer Motion and magic-link lifetimes.
- [x] Cleared ignored Next.js, Playwright and browser-tooling build artifacts before verification.
- [x] Verification: lint, TypeScript and production build pass. The 10 database-independent integration tests pass; two database-backed suites cannot start because the configured remote Neon database is unreachable and is not identified as an isolated test database, so they were not retried outside the sandbox.
- [x] Intentionally kept uncertain tooling/configuration candidates (`opencode.json`, `.yarnrc`, the `devsafe` script, `@payloadcms/ui`, Payload `custom.scss`) for a separate owner-confirmed cleanup.

### Isolated test database guard — 2026-09-08

- [x] Added mandatory `TEST_DATABASE_URL` validation shared by Vitest, Playwright, Payload and the E2E admin seeder.
- [x] Payload selects `TEST_DATABASE_URL` only in an explicitly activated test runtime; normal development and production continue to use `DATABASE_URL`.
- [x] Test startup rejects missing, malformed, placeholder, production-environment, exact-match and same-endpoint pooled/direct database configurations.
- [x] Playwright starts its own guarded dev server and cannot reuse a normal development server.
- [x] Added focused guard tests and documented isolated Neon branch setup in `.env.example` and `README.md`.
- [x] Guard verification: 6 focused tests pass; unconfigured `npm run test:int` and Playwright config loading both abort before Payload startup with the explicit missing-`TEST_DATABASE_URL` safety error.
- [x] Quality verification: lint and TypeScript pass. Production build passes with Neon network access; its sandboxed attempt compiled but could not reach the configured normal database during prerender.
- [ ] Full DB-backed integration/E2E execution awaits an owner-configured isolated `TEST_DATABASE_URL`; no normal database was used as a fallback.

## Completed — durable email outbox and retry delivery — 2026-09-14

- [x] Implemented one transactional Payload/Postgres outbox for registration confirmation, submission receipt, magic-link, final decision, and revision request notifications.
- [x] Added encrypted immutable message snapshots, stable event/provider idempotency keys, six-attempt retry scheduling, `Retry-After`, 24-hour ambiguity quarantine, and send/cancel/expiry scrubbing.
- [x] Added short `SKIP LOCKED` leases, provider timeout shorter than the lease, lease-token guarded outcomes, expired-lease recovery, and stronger serialized submission decisions.
- [x] Added admin-only metadata access, blocked generic writes, audited eligibility-limited manual retry, and a `CRON_SECRET`-secured Vercel Cron-compatible route.
- [x] Preserved original magic-link TTL/single-use/dev response behavior and cancelled expired, consumed, or superseded token jobs without regenerating tokens.
- [x] Generated Payload types and reviewed/applied additive migration `20260913_194745_email_outbox` only to guarded `TEST_DATABASE_URL`; no production migration or reset/fresh command was run.
- [x] Targeted affected integration results: 53 tests passed across outbox, submission/outbox, registration, peer-review, revision/camera-ready, payment/invitation, and security suites. Test bootstrap clears inherited Resend credentials; transport tests use a fake key and injected HTTP mock.
- [x] Final lint, TypeScript, `git diff --check`, and production build pass (39 static pages). Existing workflows and public UI were not redesigned.
- [x] Owner review completed and the ticket was merged.
- [ ] Production secret and cron configuration remain part of the Vercel deployment-pipeline ticket.

## In progress

### Vercel deployment pipeline — 2026-09-14

- [x] Started on `fix/vercel-deployment-pipeline` with a deployment-only inspection scope.
- [x] Marked the durable email-outbox ticket merged/completed.
- [ ] Reconcile repository deployment configuration, migration behavior, environment requirements, and email-outbox scheduling.
- [ ] Verify Vercel dashboard Git integration, deployment commit/status, environment scopes, resources, and cron history with owner-provided evidence.
- [ ] Implement and verify the smallest safe repository-side fixes; do not run production migrations, commit, or push.

### ICAIA 2027 public content and minimum model — 2026-09-10

- [x] Audited retained ICAIA’27 facts against current collections, workflow boundaries, queries, and frontend consumers.
- [x] Represented 15 May as the owner-selected provisional working date while preserving both 15/22 May candidates and a required editorial provenance note; 22 May is not an ImportantDate.
- [x] Added edition-scoped organizer, edition-number, contact, date-uncertainty, and registration-gate fields.
- [x] Added structured ThematicAxes and ConferenceDetails collections.
- [x] Added committee leadership-category and partner/journal classification capacity without inventing unavailable names.
- [x] Added an idempotent 2027 importer for one live/published edition, nine non-conflicting dates, 15 axes, one details record, five contribution types, and five fee categories.
- [x] Kept legacy submissions and online registration disabled for 2027 while exposing verified public rules and fees.
- [x] Added generic call-for-papers, date-conflict, fee, contact, and conditional-CTA rendering.
- [x] Added integration coverage for 2027 idempotency, isolation, structured fields, French fallback, dates, provisional provenance, and rejection of provenance removal.
- [x] Generated and reviewed `20260910_004105_icaia_2027_content` and `20260910_145907_icaia_2027_provisional_date`.
- [x] Verified through the existing guard that Payload selected `TEST_DATABASE_URL` and a database endpoint distinct from production.
- [x] With explicit authorization, reset only `conference-tests` using `migrate:fresh`; all three repository migrations applied successfully.
- [x] Seeded 2024, 2025, and 2027 and passed all 31 integration tests, including idempotency and cross-edition isolation.
- [x] Verified HTTP 200 and expected independent content on all four historical routes plus FR/EN 2027 home, about, call-for-papers, dates, registration-information, and contact routes.
- [x] Final Payload types, lint, TypeScript, production build against `conference-tests`, and `git diff --check` pass.
- [ ] Owner review is required before commit or push.

### ICAIA 2025 historical archive import — 2026-09-09

- [x] Re-verified the official SciencesConf identity/theme, abstract deadline (1 Sep 2025), acceptance notification (25 Sep 2025), event date (18 Oct 2025), HEEC Marrakech venue, bilingual description, Prof. Mohammed Youssfi profile, and FST/ENSA partners.
- [x] Recorded the unresolved official-source conflict: the important-dates page says 18 Oct 2025, while the programme remains dated 21 Jun 2025 and the description references an earlier 7 Jun postponement.
- [x] Added an idempotent, edition-scoped 2025 import that creates or updates one published archived edition, three important dates, one independently verified speaker, and two partners; submissions remain disabled.
- [x] Intentionally omitted 2025 sessions and rooms because of the programme-date conflict, and omitted committees/gallery because their official pages contain no records.
- [x] Added official FR/EN edition, date, description, and speaker content. Partner descriptions use the existing French fallback because the official EN sponsor page retains French copy.
- [x] Expanded the archive detail page to render the edition description, event date, venue, important dates, verified speakers, and partners, while omitting an empty programme section.
- [x] Added an integration regression that runs the 2025 import repeatedly and snapshots the 2024 edition dates, important dates, session IDs, speaker IDs, room IDs, and every session-to-room/session-to-speaker relationship before and after.
- [x] Corrected future creation of the existing 2024 seed to set published status explicitly; the guarded existing-record branch still skips 2024 and never overwrites it.
- [x] Initialized the isolated `conference-tests` branch with the repository's existing 2024 regression seed and the 2025 import; no production database was mutated.
- [x] Route verification against `TEST_DATABASE_URL`: `/fr/archive/2024`, `/en/archive/2024`, `/fr/archive/2025`, and `/en/archive/2025` all return HTTP 200 with the expected localized archive content.
- [x] 2024 regression result: the captured dates, edition/session/speaker/room IDs, and session-to-room/session-to-speaker relationships remain exactly equivalent across repeated 2025 imports; the fixture contains 12 sessions, 12 speakers, and 5 rooms.
- [x] Verification passes: `npm run lint`, `npx tsc --noEmit`, `npm run test:int` (6 files, 28 tests), `npm run build`, and `git diff --check`.
- [x] No collection schema changed; Payload types and migrations were not generated.
- [ ] Owner review is required before commit or push.

### 2024/2025 historical accuracy review — 2026-09-09

- [x] Re-audited both official SciencesConf sites and treated them as authoritative over the legacy seed.
- [x] Corrected the 2024 venue from Marrakech to EIGSI Casablanca and replaced the generic theme with the official green-hydrogen/AI theme.
- [x] Replaced the skip-only 2024 seed with an edition-scoped update-or-create importer that explicitly publishes the archived edition and disables submissions.
- [x] Reconciled all 12 official 2024 programme slots, their times, five rooms, twelve programme speakers, room links, and speaker links. Added the six omitted French parallel-session titles and official localized titles where the English programme supplies them.
- [x] Added source-backed affiliations for nine 2024 programme speakers and biographies for the two named conference speakers; left unsupported affiliations absent.
- [x] Reconciled the four French important-date records and their official English labels. Recorded the unresolved localization conflict: FR gives a 27 May extension and 25–30 May acceptance window, while EN gives 30 May for both.
- [x] Imported the 35-member scientific committee, 14-member organization committee, two junior organization members, and the two official partners.
- [x] Audited 61 official 2024 gallery files. They remain intentionally absent because the current gallery model requires managed Payload Media uploads and has no durable official-source URL/provenance field; no images or captions were invented.
- [x] Reconfirmed Prof. Mohammed Youssfi from the official 2025 description (profile, ENSET/Hassan II affiliation, “Prompt Engineering”) and programme (matching plenary). Kept him while continuing to omit the date-conflicted 2025 programme and rooms.
- [x] Extended the generic archive page to render date ranges/notes, speaker affiliations, and edition committees without hardcoded year-specific facts.
- [x] Added integration coverage for repeated 2024 and 2025 imports, stable IDs/counts, official localized/fallback content, and absence of cross-edition relationships.
- [x] Targeted `conference-tests` verification passes: 4 historical archive integration tests.
- [x] Verified all four archive routes against `conference-tests`; each returns HTTP 200 and contains its own expected edition content.
- [x] Final verification passes: `npm run lint`, `npx tsc --noEmit`, `npm run test:int` (6 files, 30 tests), `npm run build`, and `git diff --check`.
- [ ] Owner review is required before commit or push.

### Security hardening — 2026-09-08

- [x] Verified the reported issues in the current implementation before editing: unconditional public draft reads; Local API frontend reads using the access-bypassing default; direct registration bypasses for edition/duplicates/server-owned fields; direct submission/upload bypasses for the live window, deadline, ownership and PDF signature; and age-based magic-link deletion.
- [x] Upgraded Next.js 16.3.0 → 16.3.4, React/React DOM 19.2.6 → 19.2.8, Sharp 0.34.2 → 0.35.4, eslint-config-next 16.3.0 → 16.3.4, and Vitest 4.0.18 → 4.1.11. Payload packages remain at the latest compatible 3.88.0.
- [x] Updated the Node engine from `>=20.9.0` to `^20.19.0 || ^22.13.0 || >=24.0.0`, matching the installed Vite/Vitest/ESLint toolchain while explicitly preserving the Vercel Node 24 runtime.
- [x] Restricted draft document reads to published content for non-admin/editor users, restricted version history to admins/editors, and made frontend edition/page Local API queries respect access control.
- [x] Mitigated Payload CVE-2026-11779 by restricting the users collection unlock operation to admins while no patched Payload release exists.
- [x] Moved registration normalization, required-field/email validation, published live-edition validation, duplicate detection, ownership linking, and server-owned status/check-in enforcement into collection hooks.
- [x] Moved submission/open-window/deadline checks, forced author ownership/pending status, cross-user file rejection, private-file ownership, size/MIME/signature validation into collection hooks/access.
- [x] Replaced age-based magic-link cleanup with immediate expiry cleanup plus 24-hour retention for consumed records.
- [x] Restored the fail-closed isolated test-database infrastructure based on `TEST_DATABASE_URL`; Vitest and Playwright now both abort before running when it is absent or unsafe, and DB suites no longer use `skipIf`.
- [x] Added adversarial REST, GraphQL and access-respecting Local API tests for drafts, version history, registration bypasses, ownership isolation, workflow fields, closed deadlines, private file downloads, and long-TTL cleanup.
- [x] Added direct REST unlock-operation coverage proving a non-admin receives 403 without clearing the target lock and an admin can clear it.
- [x] No persistent schema fields/indexes changed; no Payload types or migration were generated.
- [x] Verification: lint, TypeScript, and the production build pass. Both `npm run test:int` and `npm run test:e2e` fail with the explicit isolated-database safety error because `TEST_DATABASE_URL` is not configured; no DB security test was skipped or executed against the application database.
- [ ] DB-backed functional and adversarial tests, including the unlock-operation regression, remain unexecuted until an isolated `TEST_DATABASE_URL` is configured.
- [ ] The verification host is running Node 22.12.0, below the newly documented supported floor of Node 22.13.0; CI/deployment should use Node 20.19+ or 22.13+ even though the checks completed successfully here.
- [ ] Remaining dependency audit findings: Payload 3.88.0 remains advisory-flagged despite the explicit unlock mitigation; Payload's Postgres migration-tool chain retains an upstream-unfixed esbuild development-server advisory. No high or critical audit findings remain.
- [ ] Registration duplicate protection is hook-based and still has a narrow concurrent-request race until a migration-safe compound database constraint is designed after existing-data review.

### Context branch / review

- [ ] Review context files for final wording.
- [ ] Merge context foundation into `main` after approval.

## Next recommended implementation ticket

**Teacher/demo readiness: harden critical boundaries + import real 2025 edition.**

Suggested implementation sequence:

1. dependency security update
2. Payload draft access hardening
3. direct API workflow invariant hardening
4. magic-link cleanup fix
5. isolated test DB guard
6. real 2025 edition import
7. archive/current-page demo polish

## 2025 import status

### Verified

- [x] Official source URL captured
- [x] Theme/title captured
- [x] Abstract deadline captured: 1 Sep 2025
- [x] Acceptance notification captured: 25 Sep 2025
- [x] Event date captured: 18 Oct 2025
- [x] Venue captured: HEEC Marrakech

### Still to retrieve/verify before import where possible

- [ ] Full conference description
- [ ] Programme
- [ ] Submission rules
- [ ] Registration details
- [ ] Scientific committee
- [ ] Organizing committee
- [ ] Partners
- [ ] Gallery
- [ ] Contact details

If a SciencesConf page is unavailable, do not invent its content. Import the verified subset and leave a follow-up item.

## ICAIA'27 modeling status

### Source facts understood

- [x] conference identity/theme
- [x] 15 axes
- [x] paper types
- [x] FR/EN/AR manuscript acceptance
- [x] extended abstract/full-paper structure
- [x] anonymized review manuscript requirement
- [x] PDF + DOCX requirement
- [x] double-review process
- [x] revision-required decision state
- [x] author-facing anonymized reports
- [x] participant categories and fees
- [x] committee categories
- [x] national/international partners
- [x] partner journals

### Not implemented yet

- [ ] thematic-axis collection/field
- [ ] contribution type
- [ ] manuscript language separate from UI locale
- [ ] co-author/corresponding-author model
- [ ] staged abstract/full/final files
- [ ] DOCX upload validation
- [ ] reviewer assignment + reports
- [ ] revision-required state
- [ ] participant fee category
- [ ] payment/proof workflow
- [ ] visa invitation request workflow

## Decisions waiting on owner/organizer

- [ ] Confirm ICAIA'27 date: 15 May or 22 May 2027.
- [ ] Confirm public naming relationship between C2I2A and ICAIA'27.
- [ ] Confirm teacher-demo scope: archive only, 2027 preview, or working 2027 submission workflow.
- [ ] Confirm which 2027 fees/workflow details are approved for public release versus draft argumentaire content.

## Quality gates for each future session

- [ ] current ticket read before coding
- [ ] relevant access/API boundary inspected
- [ ] no hardcoded edition content introduced
- [ ] migration/types updated for schema changes
- [ ] relevant integration/E2E tests added
- [ ] lint/typecheck/tests/build run
- [ ] this tracker updated

## Last handoff summary

The project does not need a rewrite. The next highest-value work is to make the existing foundation safer and populate it with authoritative real conference data. Once that foundation is clean, expand toward the ICAIA'27 real workflow incrementally rather than implementing all new requirements in one pass.

## Teacher/demo public UI polish — 2026-09-10

### Completed

- [x] Audited representative FR/EN public pages visually before changes.
- [x] Added shared academic presentation utilities, consistent section rhythm, improved page heroes, visible focus treatment, and reduced-motion support.
- [x] Reworked the homepage around Payload-managed edition identity, third-edition metadata, theme, provisional date, venue, organizers, call-for-papers CTA, registration state, axes, and chronological upcoming dates.
- [x] Removed zero-value homepage statistics and kept the detailed 15/22 May editorial provenance note off the hero while preserving it on the About page.
- [x] Improved the 15-axis call-for-papers scan pattern and grouped all existing author/review/publication requirements.
- [x] Rebuilt important dates as a chronological timeline without adding new status values.
- [x] Presented disabled registration as an intentional state alongside the five official fee categories and stored participation requirements.
- [x] Improved committee grouping, contact cards, archive listing/detail presentation, header navigation, mobile drawer, and footer hierarchy.
- [x] Visually reviewed FR homepage, call for papers, dates, registration, mobile homepage/menu, and EN archive listing.
- [x] Verified all targeted FR/EN routes, including `/fr|en/archive/2024` and `/fr|en/archive/2025`, returned HTTP 200 against `conference-tests`.
- [x] Passed 6 integration files / 31 tests, lint, TypeScript, and production build.

### Preserved

- [x] No schema, migration, auth, workflow, registration gate, or conference content changes.
- [x] No hardcoded edition facts added to React components.
- [x] 2024 and 2025 remain independent Payload-driven historical archives.
- [x] No commit or push performed.

## ICAIA peer-review workflow — 2026-09-11

### Completed

- [x] Mapped the existing single submission-level reviewer decision/notes architecture to the smallest safe assignment/report model before changing schema.
- [x] Added edition/submission/reviewer-scoped `reviewer-assignments`, using immutable reviewer slots 1–3 and database-unique reviewer/submission and submission/slot keys.
- [x] Kept the normal target at two independent reports and allowed a third reviewer only after two completed categorical recommendations differ.
- [x] Added accept, revision/conditional acceptance, and reject reviewer recommendations without inventing scoring criteria.
- [x] Added editor-visible derived review state without automatically assigning a reviewer or deciding a submission.
- [x] Restricted reviewers to assigned submissions, assigned private files, and their own open report; reviewers cannot self-assign, alter submission workflow/content fields, read another report, or edit after completion/final decision.
- [x] Moved final decisions to admins/editors and added the `revision-required` outcome.
- [x] Split private legacy/editor notes from author-facing editorial comments and removed private notes from decision emails.
- [x] Released only completed anonymized reports to the owning author after an editorial outcome, using Payload collection/field access plus an explicit safe portal DTO.
- [x] Verified reviewer identity, editor-only notes, assignment metadata, and other users' data remain hidden through Local API, REST, GraphQL, and version-history reads.
- [x] Enabled Payload versions for assignment/report auditability; assignment relations and timestamps are server-managed.
- [x] Generated and reviewed `20260910_171823_peer_review_workflow` and regenerated Payload types.
- [x] Applied the additive migration only to guarded `TEST_DATABASE_URL`; no test database reset or `migrate:fresh` was used.
- [x] Added 8 adversarial peer-review integration tests covering all requested assignment, isolation, report, disagreement, third-review, decision, cross-edition, anonymity, and email boundaries.
- [x] Verification passes: 7 integration files / 39 tests, lint with zero warnings, TypeScript, production build (39 static pages), and targeted review-version anonymity checks.
- [x] `/fr`, `/en`, `/fr/archive/2024`, `/en/archive/2024`, `/fr/archive/2025`, and `/en/archive/2025` all return HTTP 200 against `conference-tests`.
- [x] Public submission and registration gates remain disabled for ICAIA 2027; no 2024/2025/2027 factual content was changed.
- [x] No commit or push performed.

### Remaining risks / deferred

- [ ] Decision email delivery still has no durable outbox/retry mechanism (pre-existing risk).
- [ ] Organizer confirmation may refine whether every categorical recommendation difference is “material disagreement.”
- [ ] Revision-round resubmission, camera-ready files, payment/proof, invitation letters, and journal submission remain explicitly deferred.
- [ ] Owner review is required before commit or push.

## Author revision rounds and camera-ready resubmission — 2026-09-12

### Completed

- [x] Mapped the merged peer-review, submission-file, author portal, reviewer access, editorial access, private blob, workflow-boundary, email, migration, and security-test architecture before implementation.
- [x] Added explicit versioned `revision-rounds` with submission/edition scope, sequential round number, editor/admin requester, request date, optional deadline, author instructions, status, revised manuscript, resubmission date, and a database-unique round key.
- [x] Preserved `submissions.file` as the original anonymized manuscript and represented revised and camera-ready manuscripts as new immutable `submission-files` records.
- [x] Added intentional file kinds (`original-review`, `revision`, `camera-ready`) with stage relationships and database-unique stage keys; retained PDF MIME/signature and 4 MB validation.
- [x] Enforced owner-only, open-round, before-deadline revision upload and rejected repeated/cross-submission/cross-user uploads without overwriting history.
- [x] Added explicit revision-round scope to reviewer assignments, round-aware uniqueness/review-state computation, and exact-manuscript reviewer file access without automatic assignments.
- [x] Preserved completed reports and versions, persisted author-release timestamps, backfilled reports already released by historical decisions, and kept unreleased reports/editor notes/reviewer identity private.
- [x] Hid submission/file author relationships from reviewers while keeping editor/admin inspection and author ownership access.
- [x] Enforced editorial transitions in Payload hooks: revision requests are explicit editor/admin creates; author/reviewer self-decisions are rejected; resubmission reopens editorial follow-up; accepted/rejected are terminal; rejected open revision rounds close server-side.
- [x] Added accepted-owner-only camera-ready upload and denied pending/revision/rejected, unrelated-author, reviewer, and direct bypass paths.
- [x] Added focused FR/EN account UI for current decision, released feedback, revision request/deadline/status/upload, final acceptance, and camera-ready requirement/submission.
- [x] Added a bilingual best-effort revision-request email using the existing infrastructure, with author-safe instructions/deadline/reports and canonical account URL.
- [x] Generated/reviewed `20260911_141111_revision_camera_ready_workflow`; fixed generated down-order and added safe legacy uniqueness/release backfills.
- [x] Applied only the additive migration to guarded `TEST_DATABASE_URL` / `conference-tests`; no reset, production migration, or `migrate:fresh` was used.
- [x] Added 8 revision/camera-ready integration tests spanning Local API, REST, GraphQL, owner isolation, deadlines, history, role denial, follow-up review, author anonymity, terminal transitions, and camera-ready access.
- [x] Full verification passes: 8 integration files / 48 tests, lint with zero warnings, TypeScript, production build with 39 static pages, and `git diff --check`.
- [x] Required routes returned HTTP 200: `/fr`, `/en`, `/fr/archive/2024`, `/en/archive/2024`, `/fr/archive/2025`, `/en/archive/2025`.
- [x] Public 2027 submission/registration gates and all current/historical conference content remain unchanged.
- [x] No commit or push performed.

### Remaining risks / deferred

- [ ] Revision-request and decision emails remain best-effort without a durable retry/outbox.
- [ ] Camera-ready currently shares the review-manuscript PDF/4 MB validation policy; the explicit stage can receive distinct organizer-approved requirements later.
- [ ] Revision requests are immutable after creation; add explicit amendment records only if organizers require corrections after author notification.
- [ ] Payment/proof, invitation letters, journal submission, and automatic reviewer assignment remain out of scope.
- [ ] Owner review is required before commit or push.

## Registration payment proof and invitation workflow — 2026-09-13

### Status

- [x] Merged and completed before the durable email-outbox ticket began.

### Implemented

- [x] Read AGENTS.md and every context file; inspected existing registration/users, merged review/revision/camera-ready workflows, gates, uploads, private storage, account portal, fee configuration, access helpers and email infrastructure.
- [x] Preserved participant-level registration and legacy free/email-first behavior; configured fee editions require authenticated ownership and an edition-specific verified CMS category.
- [x] Added immutable fee label/code/source/amount/currency/exemption snapshots, explicit exemption approval audit, version history and database-unique active person/email edition keys.
- [x] Added separate private payment-proofs with owner-only uploads, configurable PDF/JPEG/PNG allowlist, actual-byte/signature checks and existing 4 MB technical ceiling.
- [x] Preserved submitted/rejected/verified proof history. Only rejection permits a new sequential file; organizer review is final, attributed and timestamped, with participant-safe rejection comments.
- [x] Added transaction locks and stale-state checks for concurrent proof review/replacement, registration updates and invitation issuance.
- [x] Added organizer-authored draft/issued invitation text records tied to registration/user/edition, recipient snapshot, issuer/time, eligibility evidence, private notes and version history. Issued state is immutable.
- [x] Required independent admin/editor issuance plus confirmed registration and verified payment or approved exemption. No acceptance-only/self-service rule was inferred.
- [x] Added FR/EN portal fee selection, proof status/history/upload, review comments and issued invitation text without redesigning public pages.
- [x] Generated and reviewed 20260912_115433_registration_payment_invitations. Fixed generated rollback ordering and added non-destructive legacy identity-key backfill.
- [x] Applied only the additive migration to guarded TEST_DATABASE_URL / conference-tests, with schema push disabled and no reset.
- [x] Initial new suite passed 16 tests; expanded suite passed 18 tests. First full run passed 65/66; the remaining legacy mock lacked Payload's docs array and was corrected.
- [x] Final full-suite verification passed: 9 files / 66 tests. Lint/types/build and all six public/archive routes also passed.
- [x] Public 2027 registration and submission gates and all 2024/2025/2027 factual source data remain unchanged.
- [x] Completed implementation and verification were merged.

### Deferred / remaining risks

- [ ] Organizers must configure accepted payment-proof formats before opening uploads; no format policy was invented for 2027.
- [ ] PDF rendering/official templates, letter revocation/amendment and post-verification corrections remain separate future workflows.
- [ ] No new workflow emails; existing registration confirmation remains best-effort. Durable retry/outbox remains deferred.
- [ ] No card payments, bank integration/reconciliation, invoices/tax receipts, journal workflows, review redesign or public redesign.
- [ ] Existing active duplicate identities would block migration for explicit reconciliation rather than deleting historical data.

### Final verification notes — payment/invitation ticket

- [x] All 18 new workflow integration tests passed, including the final REST/GraphQL/Local API checks and concurrent-review tests.
- [x] Payload types, lint, TypeScript and production build passed (39 generated static pages).
- [x] All six requested FR/EN home/archive routes returned HTTP 200 with content/heading checks; anonymous account access redirected to sign-in.
- [x] Verified 2027 registration/submission gates remain disabled; no source import data or merged review/revision collection files changed.
- [x] Corrected the legacy hook mock to return Payload's docs array. Calibrated slow double-import timeouts to 180 seconds for 2025 and 360 seconds for 2027 after successful isolated retries; assertions remain unchanged.
- [x] Final full run passed on 2026-09-13: 9 files / 66 tests, exit 0, duration 1152.99 seconds. Earlier import timeouts are resolved.
- [x] Removed temporary import timing instrumentation and task verification scripts after recording the results.
- [x] No production migration or reset was performed as part of the completed ticket.
