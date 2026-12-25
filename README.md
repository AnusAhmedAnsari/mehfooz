# Mehfooz

**Mehfooz — Detect Early. Report Instantly. Verify Resolution.**

Mehfooz is an AI-assisted public-safety reporting MVP for uncovered manholes and hazardous road openings. Citizens can submit photographic evidence and locations, receive advisory Gemini assessment, track incidents on a live map, and follow repair verification.

## Problem statement

Open manholes and road hazards are difficult to report consistently and can remain unresolved without clear evidence or status visibility.

## Proposed solution

Mehfooz provides a structured citizen report flow, private evidence storage, AI-assisted image triage, incident tracking, worker repair evidence, and reviewer approval. It is designed to support human review rather than replace official safety decisions.

## Key features

- Citizen photo reporting with GPS or manual coordinates
- Private report evidence storage
- Gemini-assisted image assessment with transparent unavailable/error states
- Public incident map and tracking by tracking ID
- Reviewer triage of submitted reports, with private photo access and an audit reason
- Worker repair evidence submission with notes and optional repair coordinates
- Reviewer approve, reject, and request-more decisions for repair evidence
- Server-managed role authorization and incident status history
- Responsive Next.js public and dashboard interfaces

## How the platform works

1. A citizen submits a photograph, location, and optional note.
2. The server validates the image and creates or deduplicates an incident.
3. Gemini produces advisory classification and confidence where configured.
4. An authorized reviewer inspects the private report photo and accepts the report into the open-incident workflow or rejects it with a reason.
5. The incident status is available by tracking ID and the public map.
6. An authorized worker submits repair evidence, notes, and optional coordinates.
7. An authorized reviewer approves or rejects the evidence or requests more evidence.
8. Approval resolves the incident; rejection returns it to an open status for further work.

## Technology stack

- Next.js 16, React 19, and TypeScript
- Tailwind CSS 4 and custom responsive CSS
- Supabase Auth, Postgres, Storage, RPCs, and RLS
- Google Gemini through `@google/genai`
- Leaflet and React Leaflet
- Sharp image validation
- GitHub Actions-compatible Node tooling

## System architecture

The browser submits reports to Next.js API routes. Server services validate evidence, call Gemini, and use Supabase RPCs for transactional incident creation and status changes. Public incident views use RLS-safe reads; private evidence and role actions use authenticated Supabase sessions and database policies.

## Folder structure

```text
src/app/               Next.js pages and API routes
src/components/        Shared navigation and layout components
src/features/          Reporting, incidents, map, AI, and repairs domains
src/lib/               Supabase, storage, AI, maps, and auth helpers
src/server/            Server permissions, policies, and jobs
supabase/migrations/   Database migrations
supabase/seed.sql      Optional seed data
tests/                 Unit, integration, and E2E test suites
docs/                  Requirements and architecture records
```

## Prerequisites

- Node.js 20.9 or later
- npm
- A Supabase project
- An optional Google Gemini API key

## Local installation

```powershell
cd C:\Users\hp\Desktop\mehfooz
npm install
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

Copy `.env.example` and fill only the values you use:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=
AI_API_KEY=
AI_MODEL=
EMAIL_API_KEY=
EMAIL_FROM_EMAIL=
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Keep secret keys out of client code and never commit `.env.local`. The publishable key is public, while `SUPABASE_SECRET_KEY` and `AI_API_KEY` are server-only.

## Supabase setup

1. Create a Supabase project.
2. Apply migrations from `supabase/migrations` using the Supabase CLI or SQL editor.
3. Apply every migration in timestamp order. The migrations create both storage buckets as private and install their access policies.
4. Assign operational roles to trusted accounts through Supabase Auth Admin or a trusted server-side admin tool using `app_metadata` only:

```text
app_metadata.role = worker
app_metadata.role = reviewer
```

For example, set the auth user's app metadata to `{"role":"worker"}` or `{"role":"reviewer"}` from a trusted administrator context. Never expose a service key or create a public role-assignment endpoint. New registrations do not assign either role. Do not trust `user_metadata` for authorization. Review the migration RLS and storage policies before deployment.

## Gemini configuration

Set `AI_API_KEY` and, optionally, `AI_MODEL`. If Gemini is unavailable or not configured, the application records an unavailable assessment and continues with human review. AI output is advisory and must not be presented as a confirmed safety determination.

## Commands

```powershell
npm run dev
npm run typecheck
npm run lint
npm run format:check
npm run build
npm start
```

## Security considerations

- Supabase app_metadata roles are used for worker and reviewer authorization.
- RLS and private Storage policies remain enabled.
- Citizen and repair evidence are not public records in this MVP.
- Review prevents a submitter from approving their own repair evidence.
- Server-only secret keys are never placed in browser bundles.
- Submissions are deduplicated using submission keys.

## Current MVP limitations

- Supabase and Gemini credentials may not be configured in a local checkout.
- Email delivery is not required for the core report workflow.
- Worker and reviewer interfaces require live Supabase authentication and assigned roles.
- No fabricated incident, authority, or government integration is included.
- The live public map reflects only database-backed incidents.

## Future scope

- Authority routing and complaint workflows
- Push and email status notifications
- Duplicate-hazard clustering
- Operational monitoring and analytics
- Broader field deployment and formal safety processes

## Screenshots

Screenshots will be added after a deployment or demo capture is available. No illustrative screenshots are included here.

## Contributing

Contributions are welcome after repository setup and local validation. Do not commit secrets or private reporter evidence.

## License

No license is currently claimed. A license should only be added after explicit approval of the project's ownership and usage terms.
