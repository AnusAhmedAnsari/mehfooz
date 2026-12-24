# Mehfooz Stage 5 — Initial Core Slice

**Status:** Implemented in source; external Supabase/provider setup is not
verified.

## Delivered

- Responsive public landing, citizen report form, incident map, and tracking
  page.
- Citizen report intake with required image, server-side byte signature/MIME
  validation, `sharp` decode/dimension validation, GPS or manually selected
  coordinates, optional short description, and a retry-safe submission key.
- Private report image upload. The storage bucket has no public read policy.
- Database-backed incident, report, and audit-history persistence. Reports
  start at `NEEDS_REVIEW`; AI does not accept, reject, or resolve them.
- Server-side Gemini image assessment with semantic response validation.
  Missing credentials, provider failures, and invalid responses do not create a
  fabricated classification.
- Real public-safe map and tracking reads, including empty and unavailable
  states. No sample reports are inserted or displayed.
- Resolved/rejected status labels are supported by the public tracking
  projection; rejected incidents are excluded from the public map list.

## Data and security boundary

Migration: `supabase/migrations/20261225120000_reporting_foundation.sql`

The migration creates `incidents`, `reports`, and `incident_history`, enables
RLS, grants public-safe incident reads, and exposes narrow report lookup/submit
functions to `anon` and `authenticated`. Report table writes are not granted
directly. A separate assessment function is executable only by `service_role`;
the server-only admin client is used only to record its server-generated AI
result.

The `report-photos` bucket is private. Its insert-only Storage policy permits
the public report flow to upload beneath the constrained citizen path. It does
not grant public read, update, or delete access. The evidence path is not
returned by public incident APIs.

Coordinates use numeric latitude/longitude fields; PostGIS is not assumed.
There is no seed data.

## Manual setup before live use

1. Apply the migration in the intended Supabase project (SQL Editor or a
   correctly linked Supabase CLI project). Do not apply it to an unintended
   project.
2. Confirm the `report-photos` bucket is private and inspect the resulting
   policies and function grants.
3. Configure `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and server-only `SUPABASE_SECRET_KEY`.
   The secret key is only needed to record AI results; it must never reach the
   browser.
4. To enable AI, configure server-only `AI_API_KEY` and an explicitly selected
   `AI_MODEL`. No model is hardcoded; the documented Gemini candidate still
   requires project/account confirmation.
5. Confirm the proposed report image defaults (JPEG/PNG/WebP, 10 MB, minimum
   320 px) before public deployment.
6. Use HTTPS for hosted geolocation. Confirm the selected OpenStreetMap tile
   service is suitable for the intended traffic.

No project credentials, migration execution, database connectivity, Gemini
request, or email delivery were verified during this implementation.

## Checks run

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run format:check` — passed.
- `npm run build` — passed.
- Automated application tests and live integration checks — not run; no test
  runner is configured in `package.json`.

## Remaining blocker: repair and review authorization

The repair-evidence and reviewer-resolution workflow is not enabled yet. The
SDD artifacts do not settle a trusted role source or the role/action matrix.
The existing role-name list is not an authorization mechanism, and no role is
inferred from client-editable metadata. Before implementing repair submission
or reviewer-only approval, the project owner must confirm how trusted worker
and reviewer permissions are assigned and checked. Until then, no user can
submit repair evidence or approve a resolution through this slice.
