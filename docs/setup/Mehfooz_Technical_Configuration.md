# Mehfooz Technical Configuration

**Purpose:** Record the infrastructure foundations and their Stage 5 implementation
status for the Mehfooz MVP.
**Scope:** Configuration, manual setup, and integration status. The first citizen
report-to-tracking slice is implemented; role-dependent repair/reviewer workflows
remain blocked on the unresolved authorization decision.

## 1. Project technology stack

| Area              | Project baseline                                          |
| ----------------- | --------------------------------------------------------- |
| Application       | Next.js App Router 16.5.3, TypeScript 5.9.3, React 19.3.1 |
| Styling           | Tailwind CSS 4                                            |
| Database and auth | Supabase PostgreSQL and Supabase Auth                     |
| Geospatial        | PostGIS, subject to project/plan verification             |
| Evidence          | Supabase Storage private buckets                          |
| AI                | Google Gemini API through a provider adapter              |
| Email             | Resend through a provider-neutral interface               |
| Mapping           | Leaflet, React Leaflet, OpenStreetMap-compatible tiles    |
| Package manager   | npm                                                       |
| Architecture      | Proposed modular monolith with background processing      |

The SDD architecture and ADR register are still marked proposed; this document
does not change their approval status.

## 2. Installed dependencies

**Configured by OpenCode:** Existing `@supabase/supabase-js` is retained. Added:

- Runtime: `@supabase/ssr`, `@google/genai`, `resend`, `leaflet`,
  `react-leaflet`, and `server-only`.
- Development types: `@types/leaflet`.

The installed SDK versions are recorded in `package.json` and
`package-lock.json`. No additional validation or test framework was installed.

## 3. Supabase configuration

**Configured by OpenCode:**

- `src/lib/supabase/client.ts` uses `createBrowserClient` from `@supabase/ssr`
  with the publishable key.
- `src/lib/supabase/server.ts` creates a per-request cookie-bound client using
  `createServerClient` and the publishable key. It is marked server-only.
- `src/lib/supabase/middleware.ts` updates session cookies using the request
  cookie adapter.
- `src/proxy.ts` is the Next.js 16 Proxy entry point and invokes session
  refresh when the public Supabase URL and key are configured. It does **not**
  implement route authorization.
- `src/lib/supabase/auth.ts` provides server-side session and user retrieval
  helpers, including an authentication-only server guard.
- `src/lib/supabase/admin.ts` contains a server-only administrative client
  factory. It is reserved for the service-only database function that records a
  server-generated AI assessment. Report creation, evidence upload, and public
  incident reads use the cookie-bound client and narrowly scoped database /
  storage policies.
- `src/config/environment.ts` and `src/config/server-environment.ts` centralize
  environment access and validate required values when the corresponding
  client/provider factory is called, without including values in errors.

**Credentials present:** Not checked. `.env.local` was not read or modified.
**External dashboard configuration:** Not completed or verified.
**Connectivity:** Not tested.

## 4. Authentication foundations

**Configured by OpenCode:** The browser client exposes Supabase Auth operations
for registration, login, and logout. Cookie-based server sessions and refresh
are wired; server helpers retrieve a session or a verified user. The
authentication feature defines the four approved role names and a generic role
comparison helper.

No login/registration screens or complete workflows were added. No role is read
from user-editable metadata, and no role is granted by the generic helper.
Role-protected route handling is **not complete**: Proxy refreshes sessions and
the server guard requires an authenticated user, but neither decides which
routes or actions each role may access.

**Requires manual dashboard configuration:** Choose and configure Supabase Auth
providers, site URL, allowed redirect URLs, and email-confirmation behavior
after the deployment origins and registration policy are approved.

**Deferred to implementation:** Establish a trusted role source, server-side
role resolution, the role/action matrix, protected route groups, and database
RLS policies. No application user/profile table was created.

## 5. Storage foundations

**Configured by OpenCode:**

- `src/lib/storage/config.ts` names private buckets `report-photos` and
  `repair-evidence`.
- `src/lib/storage/validation.ts` provides server-usable file-size,
  content-signature, and declared-MIME checks. The report service also decodes
  the image and checks dimensions with `sharp`.
- `src/lib/storage/private-storage.ts` uses the cookie-bound authenticated
  client for upload, download, and expiring signed-URL operations. Uploads
  require and apply an explicit validation policy. Supabase Storage RLS must
  authorize each operation; these helpers do not grant access.

The reporting migration creates the private `report-photos` bucket and an
insert-only anonymous/authenticated storage policy for the single citizen
evidence path shape. It does not add public read, update, or delete access.
The report service applies the current proposed 10 MB JPEG/PNG/WebP policy and
minimum 320 px dimensions; these remain product defaults to confirm, not SDD
approval.

**Requires manual dashboard configuration:** The `repair-evidence` bucket and
its role-specific policies are not created by this migration. Do not add public
read/write policies.

Use a server-authorized request to retrieve evidence. If a signed URL is needed
for display, return only a short-lived URL to the authorized caller; never use
a permanent public object URL or expose evidence in public map responses.

**Credentials present:** Not checked. **Dashboard state:** Unknown.
**Connectivity:** Not tested.

## 6. Database and PostGIS

`supabase/migrations/20261225120000_reporting_foundation.sql` creates the
latitude/longitude incident, report, and incident-history tables, RLS grants,
report intake functions, and the private report bucket. No sample incidents are
seeded. `supabase/config.toml` and `supabase/seed.sql` remain empty.

**Status:** PostGIS is **not verified**. The repository contains no evidence
that it is enabled in a Supabase project.

**Manual verification and enablement:**

1. Open the selected Supabase project dashboard and go to **Database →
   Extensions**.
2. Search for `postgis`. Check whether it is already enabled and whether the
   selected project/plan permits it.
3. If available and not enabled, enable `postgis` from that page.
4. Verify in the SQL Editor:

   ```sql
   select extname, extversion
   from pg_extension
   where extname = 'postgis';
   ```

5. Record the result and extension schema in the decision register before
   designing spatial columns or queries. If migrations later manage the
   extension, use one `CREATE EXTENSION IF NOT EXISTS postgis ...` declaration
   in a version-controlled migration and do not duplicate it.

If PostGIS is unavailable, resolve and document the approved fallback before
implementing geographic queries. Do not claim equivalent spatial indexing or
PostGIS capability for a fallback.

**Requires manual dashboard configuration:** Project provisioning and PostGIS
verification/enablement.
**Implemented for the first slice:** Version-controlled schema migration,
public-safe incident reads, constrained report-intake RPCs, generated database
types, and no seed data.

## 7. Gemini AI configuration

**Configured by OpenCode:** `src/lib/ai/types.ts` defines a provider-neutral
structured-output interface with optional image input. `src/lib/ai/gemini-adapter.ts`
isolates the official `@google/genai` SDK. `src/features/ai-assessment/` now
contains the manhole-image prompt, normalized schema validation, and honest
unavailable/invalid-response handling. The AI outcome remains advisory and
never changes incident status.

`AI_API_KEY` and `AI_MODEL` are server-side settings. The model is required from
configuration and is not hardcoded in the adapter.

**Model recommendation, pending confirmation:** `gemini-2.5-flash` is a
candidate vision-capable model for image input and structured JSON output.
Confirm current availability, model lifecycle, project access, and cost/limits
in the Google AI account before setting `AI_MODEL`. `.env.example` intentionally
leaves it blank.

**Credentials present:** Not checked. No image was sent and no paid API call was
made. **Connectivity:** Not tested.

**Deferred:** Select and calibrate a model against an approved image set.

## 8. Resend email configuration

**Configured by OpenCode:** `src/lib/email/types.ts` defines a provider-neutral
send contract and delivery-event shape. `src/lib/email/resend-adapter.ts` uses
the official `resend` SDK on the server, reads `EMAIL_API_KEY` and
`EMAIL_FROM_EMAIL`, and returns provider acceptance as `accepted` (not as
authority acknowledgement or confirmed delivery). Provider errors are mapped
without exposing credentials.

**Requires external credentials or account access:** A Resend API key, an
approved sender address, and access to the sender's DNS are required.
`EMAIL_FROM_EMAIL` remains blank; no sender was invented.

**Manual Resend setup:**

1. In Resend, add a domain owned by the project team.
2. Publish the SPF/DKIM records shown for that domain at its DNS provider and
   wait for Resend to verify them. Add/align DMARC according to the domain
   owner's mail policy.
3. Select a sender address under the verified domain and record it in
   `EMAIL_FROM_EMAIL`.
4. Create a restricted API key and provide it only through server-side
   deployment secrets or an untracked local environment file.

No email was sent. Signed delivery-webhook verification and persistence are
deferred until a webhook secret/configuration and event-handling decision are
approved. An accepted send request must not be described as delivered or
acknowledged.

## 9. Leaflet, OpenStreetMap, and geolocation

**Configured by OpenCode:** Leaflet, React Leaflet, and Leaflet types are
installed. Leaflet CSS is imported once in `src/app/layout.tsx`.
`src/config/map.config.ts` centralizes the standard OpenStreetMap tile URL and
attribution. `src/lib/geolocation/browser.ts` exposes a browser geolocation
foundation and does not choose a map center.

**Implemented for the first slice:** Responsive report, incident map, and
tracking screens use a Client Component dynamic import with server-side
rendering disabled. The map reads actual incident rows; it has an explicit
empty/unavailable state and no seeded/demo pins.

Standard OpenStreetMap tiles do not require an API key. Display attribution,
follow the tile service usage policy, avoid bulk/offline prefetching, and do not
assume the public tile endpoint is an unrestricted production hosting service.
Geolocation requires browser permission and a secure context in hosted use.

**External map configuration:** No account or key is required for the configured
standard tile URL. Tile availability and production suitability are not
verified.

## 10. Environment variables

`.env.example` now contains the requested template:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=

# AI
AI_API_KEY=
AI_MODEL=

# Email
EMAIL_API_KEY=
EMAIL_FROM_EMAIL=

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Configured by OpenCode:** `.gitignore` already ignores `.env.*` and explicitly
unignores `.env.example`. The workspace is not a Git repository, so tracked-file
status could not be confirmed.

`.env.local` was neither read, printed, nor modified. Credential presence is
unknown. Public settings are kept separate from server-only secret access; no
secret key, AI key, or email key is exported from a client module.

## 11. Security considerations

- Use the publishable key for browser and cookie-bound user-context requests.
- Keep RLS enabled and enforce access in database/storage policies; ordinary
  authenticated operations must not use the admin client.
- Import `src/lib/supabase/admin.ts`, `src/lib/ai/gemini-adapter.ts`,
  `src/lib/email/resend-adapter.ts`, and `src/lib/storage/private-storage.ts`
  only from server-side code.
- Do not trust a client-provided role or expose private evidence, reporter
  contact details, provider errors, or secret values in logs/responses.
- Citizen report intake is public by product specification. Table writes are
  limited to security-definer RPCs; the report storage bucket allows insert-only
  uploads under a constrained path and has no public read policy.
- Repair evidence and reviewer decisions remain disabled until a trusted role
  source and role/action matrix are approved.

## 12. Manual dashboard and external-provider actions

| Action                                                              | Classification                                        | Current status                                       |
| ------------------------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------- |
| Provision Supabase project and safely configure URL/keys            | Requires manual dashboard configuration / credentials | Not verified                                         |
| Configure Supabase Auth provider, site URL, redirects, confirmation | Requires manual dashboard configuration               | Pending policy and deployment origins                |
| Apply reporting migration and create private report bucket          | Requires project SQL access                           | Migration prepared; project application not verified |
| Create private repair-evidence bucket                               | Requires manual dashboard configuration               | Not created/verified                                 |
| Define repair/reviewer object policies                              | Deferred to implementation                            | Blocked on role/ownership decisions                  |
| Verify or enable PostGIS                                            | Requires manual dashboard configuration               | Not verified                                         |
| Provide Gemini API key and select model                             | Requires external credentials or account access       | Not checked; model pending                           |
| Verify Resend domain, DNS, sender, and API key                      | Requires external credentials or account access       | Not configured/verified                              |
| Select production tile strategy and respect OSM policy              | Requires external review                              | Standard tile URL configured; suitability unverified |
| Configure hosting URLs and server secrets                           | Requires external credentials or account access       | Not done                                             |

## 13. Pending architectural decisions

The following remain unresolved in the SDD artifacts and must not be inferred
from the configuration code:

- Role source and action/visibility matrix for citizen, reviewer, worker, and
  administrator; protected-route behavior.
- Anonymous versus authenticated citizen registration, confirmation and
  redirect policy.
- Evidence ownership/path convention, access rules, retention, and deletion.
- Confirmation of report image types, size, dimensions, and count. Current
  report defaults remain proposed until approved.
- PostGIS support and migration ownership.
- Gemini model availability, prompts, confidence calibration, and provider
  failure/retry policy.
- Complaint recipient, sending approval, delivery semantics, webhook
  verification, and acknowledgement definition.
- Pilot geography, authority directory, deployment origin, scheduler, and
  production map-tile strategy.

The requested `docs/decisions/architecture-decisions.md` file is absent. The
existing `docs/decisions/Mehfooz_Architecture_Decision_Record.md` is the
available ADR register; it is marked proposed, with ADR-005 deferred. No
contents were invented for the missing filename.

## 14. Configuration completion checklist

- [x] Inspect requirements, specification, architecture, implementation plan,
      and available ADR register.
- [x] Add provider SDK dependencies and foundational adapters.
- [x] Configure Supabase browser, user-session server, and Next.js 16 Proxy
      session refresh.
- [x] Separate the server-only admin client from normal user-context access.
- [x] Add environment template and centralized validation accessors.
- [x] Prepare private-storage helper and file validation foundation.
- [x] Add Leaflet/OpenStreetMap configuration and browser geolocation helper.
- [ ] Confirm credentials exist in deployment/local secret stores (not inspected).
- [ ] Apply the reporting migration to the selected Supabase project and verify
      bucket/RLS/function behavior.
- [ ] Complete Supabase dashboard Auth and repair-evidence bucket policies;
      verify PostGIS availability or keep using latitude/longitude.
- [ ] Verify Gemini model/account access and Resend domain/sender setup.
- [ ] Approve unresolved authorization, storage, and operational decisions.
- [x] Run TypeScript, ESLint, Prettier, and production-build checks for the
      initial Stage 5 slice.
- [ ] Perform live Supabase/provider checks and SDD Stage 6 validation separately.

The checklist items marked incomplete are not represented as configured merely
because supporting code exists. Type-check, lint, formatting, and production
build pass for the implemented slice. No end-to-end connectivity, provider call,
database migration application, or operational readiness is claimed. There is
no configured automated test runner in the current package scripts.
