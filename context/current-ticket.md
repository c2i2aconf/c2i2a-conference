# Current Ticket — Vercel Deployment Pipeline

## Status

IN PROGRESS on `fix/vercel-deployment-pipeline` — repository and Vercel deployment configuration under audit; not committed or pushed.

## Goal

Determine why Vercel can serve an older successful deployment than current `main`, then make the smallest safe repository-side changes needed for reliable production and preview deployments.

## Scope

- Verify the GitHub-to-Vercel production deployment flow and distinguish repository facts from dashboard-only state.
- Audit `vercel.json`, `npm run ci`, deployment migration execution, and failure modes that leave an older successful deployment live.
- Reconcile Production and Preview requirements for Neon/Postgres, private Vercel Blob, Resend, the durable email outbox, cron authentication, and the canonical server URL.
- Confirm the email-outbox cron schedule is represented in deployment configuration.
- Reconcile deployment documentation and environment examples with actual build/runtime requirements.
- Implement only the smallest safe repository-side fixes and verify configuration, lint, TypeScript, build, and `git diff --check`.

## Out of scope

- UI or business-workflow redesign.
- Running production migrations without explicit owner approval.
- Committing, pushing, changing Vercel dashboard state, or guessing unobservable dashboard configuration.

## Constraints

Keep inspection limited to the deployment-focused files named by the owner and deployment/migration scripts directly involved in the Vercel build. Preserve the existing embedded Payload/Next.js architecture, migration-first deployment flow, private uploads, and access controls.

## Initial repository facts

- The working branch is `fix/vercel-deployment-pipeline`.
- Local `main`, `origin/main`, and this branch started at commit `649d8c4c424b3448baea12bc5d5ed1914330e4ef`.
- `vercel.json` selects Next.js and runs `npm run ci` as the build command.
- `npm run ci` runs `scripts/migrate-ci.ts` before `npm run build`.
- The migration wrapper always answers yes to Payload's dev-mode schema-push reconciliation prompt; this can make a non-interactive deployment proceed with an unsafe or unintended reconciliation instead of failing for operator review.
- `.env.example` documents a pooled Neon `DATABASE_URL`, but does not provide a direct connection variable for migrations; Neon recommends a direct connection for ORM/schema migrations.
- `.env.example` defines `TEST_DATABASE_URL` twice with different placeholder database names.
- `vercel.json` has no cron entry. The tracked Vercel-compatible worker route is `/internal/email-outbox/run`.
- The README deployment section implies a manual migration followed by a deployment that migrates again, and also presents production seeding as a normal deployment step; both need clearer operator-safe wording.
- The durable email-outbox ticket is merged/completed; production secrets and scheduled worker execution remain deployment concerns.

## Dashboard facts still to verify

- Connected GitHub repository, production branch, current production deployment SHA, latest attempted deployment status/logs, environment-variable scopes, Vercel plan, linked private Blob store, domains, and cron state/history cannot be established from repository files alone.
- The Vercel plan determines whether a frequent outbox schedule is valid: Hobby cron expressions may run only once daily, while other plans can run within the configured minute.
- Production and Preview must identify their intended Neon branch/database and whether both pooled runtime and direct migration connection strings are available; secret values must not be copied into this ticket or chat.

## 2027 public content implementation

- Update the 2027 edition and FR/EN calendar to the dates published by Sciencesconf, including 20–21 May 2027, while removing superseded milestones from the old import.
- Publish six localized tracks, the four organizing institutions, and the official edition-specific email and phone information.
- Keep both local intake gates closed and expose registration contact information without a form or an intake link.
- Verify the existing-record upgrade and idempotency against the isolated test database. The Vercel dashboard investigation remains open.
