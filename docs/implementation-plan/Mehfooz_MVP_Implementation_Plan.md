# Mehfooz — MVP Implementation Plan

**Project:** Mehfooz  
**Positioning:** AI-Powered Public Hazard Detection & Resolution Network  
**Tagline:** Detect Early. Report Instantly. Verify Resolution.  
**SDD Stage:** 4 — Create Implementation Plan  
**Status:** Proposed implementation baseline; approval required before execution  
**Scope:** Phase 1 Core MVP (12 capabilities) + Phase 2 Advanced MVP (6 capabilities)

---

## Document Control

| Field | Value |
|---|---|
| Document | Mehfooz MVP Implementation Plan |
| Upstream artifacts | Requirements, Specification, Architecture |
| Architecture style | Modular monolith with background processing |
| Frontend/backend | Next.js App Router + TypeScript |
| Database | Supabase PostgreSQL; PostGIS availability to confirm |
| Evidence storage | Private Supabase Storage |
| Map | Leaflet + OpenStreetMap |
| Delivery approach | Incremental, dependency-driven, test-first where practical |

## 1. Purpose

This document translates the Mehfooz Requirements, Specification, and Architecture into an ordered and testable implementation programme. It defines work packages, dependencies, outputs, testing activities, and completion criteria.

It does not replace the upstream SDD artifacts:
- **Requirements** define what the product must achieve.
- **Specification** defines detailed behaviour, inputs, outputs, states, validations, permissions, and failure handling.
- **Architecture** defines system structure, technology boundaries, modules, data model, integrations, and deployment.
- **Implementation Plan** defines how the approved design will be built, integrated, tested, and demonstrated.

If implementation reveals a change to expected behaviour, data, permissions, interfaces, or architecture, update the affected SDD document, tests, and traceability before treating the change as approved.

## 2. Product Scope

Mehfooz lets citizens report suspected open manholes and related hazards, supports AI-assisted assessment, routes incidents against a limited pilot-area authority directory, tracks complaints and repair evidence, and requires human review before verified resolution.

### 2.1 Phase 1 — Core MVP (12 capabilities)

1. Citizen photo upload.
2. AI hazard detection.
3. Confidence-based handling: proceed, human review, or request clearer evidence.
4. GPS coordinate capture.
5. Manual map-pin placement/correction.
6. Structured complaint generation.
7. Pilot-area authority mapping.
8. Live incident map with status indicators.
9. Incident ID and status tracking.
10. Repair evidence submission and human verification.
11. Basic duplicate detection.
12. Safety warning at the reporting point.

### 2.2 Phase 2 — Advanced MVP (6 capabilities)

13. AI-assisted before/after repair image comparison.
14. Citizen repair confirmation.
15. Recurring hotspot analytics.
16. Automatic complaint escalation.
17. Multiple-authority routing.
18. Advanced duplicate detection using image similarity.

All 18 capabilities remain in the agreed hackathon MVP scope. Phase 2 follows stabilization of the core workflow; it is not removed from MVP scope.

### 2.3 Exclusions

- Official government/KWSC API integration unless separately authorized and available.
- Guaranteed official complaint registration, authority response, repair, or emergency dispatch.
- Karachi-wide complete authority mapping.
- Production-scale microservices, Kubernetes, and city-wide operations infrastructure.
- Native mobile applications unless separately approved.

Demo/test recipients and channels must be clearly labelled. Generated, queued, sent, failed, and acknowledged complaint states must not be conflated.

## 3. Source Documents and Baseline

| Source artifact | Implementation use |
|---|---|
| `Mehfooz_MVP_Requirements.md` | Scope, users, functional/non-functional requirements, risks, acceptance criteria |
| `Mehfooz_MVP_Specifications.md` | Detailed workflows, states, validation, permissions, errors, test scenarios |
| `Mehfooz_MVP_Architecture.md` | Modules, technology, data model, API boundaries, integrations, security, deployment |

Confirm that the repository copies are the approved versions before coding. Update filenames/version details here if the actual baseline differs.

## 4. Implementation Principles

1. **Dependency-first:** build foundations before dependent capabilities.
2. **Vertical workflows:** complete connected user journeys rather than isolated screens.
3. **Modular monolith:** separate domain modules within one deployable application.
4. **Server-side enforcement:** validate permissions, uploads, and status transitions on the server.
5. **AI is advisory:** AI cannot independently declare a hazard safe, approve repair, or close an incident.
6. **Preserve evidence:** duplicate reports remain separate submissions linked to one canonical incident.
7. **Separate lifecycles:** incident status and complaint-delivery status remain distinct.
8. **Fail safely:** external failures must not create false success or silently discard reports.
9. **Configurable policy:** thresholds, pilot mappings, duplicate settings, and escalation rules are not scattered constants.
10. **Traceability:** map requirements and acceptance criteria to tasks and tests.
11. **Continuous validation:** test modules as they are built, then run integrated end-to-end tests.
12. **Honest demonstration:** distinguish test, simulated, pending, failed, sent, and acknowledged outcomes.

## 5. Target Technical Baseline

| Layer | Proposed technology | Implementation note |
|---|---|---|
| Frontend | Next.js App Router + TypeScript | Responsive browser application |
| Styling | Tailwind CSS | Shared, accessible UI |
| Server/API | Next.js Route Handlers + server services | Keep business logic out of UI |
| Database | Supabase PostgreSQL | Relational persistence and migrations |
| Geospatial | PostGIS | Confirm extension availability |
| Authentication | Supabase Auth | Role-aware sessions |
| Authorization | Server-side RBAC + RLS/policies | Hiding UI controls is not authorization |
| Image storage | Supabase Storage, private buckets | Store references in DB, not image bytes |
| Map | Leaflet + OpenStreetMap | Respect tile usage policy |
| AI | Provider-independent vision adapter | Normalize and validate structured output |
| Email | Provider-neutral configured adapter | Use demo recipient until authorized |
| Jobs | Scheduled worker/job runner | Escalation, retries, aggregation |
| Tests | Unit, integration, API, E2E | Choose libraries during setup |

### 5.1 Folder structure alignment

- `src/app/`: pages, layouts, API route handlers.
- `src/components/`: reusable presentation components.
- `src/features/`: reporting, AI assessment, incidents, duplicate detection, authority routing, complaints, repairs, confirmations, escalation, analytics, map, authentication, audit.
- `src/lib/`: Supabase clients, storage, email, maps, AI, utilities.
- `src/server/`: jobs, policies, permissions, server configuration.
- `src/types/`: database, API, and shared types.
- `src/config/`: validated app and integration configuration.
- `supabase/migrations/`: version-controlled schema changes.
- `tests/`: unit, integration, and E2E tests.
- `docs/`: SDD documents and architecture decisions.

Create files when the corresponding task is ready; do not create empty placeholders for every module on day one.

## 6. Delivery Workflow and Quality Gates

For each work package:
1. Confirm requirement and specification references.
2. Confirm inputs, outputs, states, permissions, and error cases.
3. Identify dependencies and affected modules.
4. Implement the smallest complete increment.
5. Add or update tests.
6. Run relevant checks.
7. Review security, privacy, and failure behaviour.
8. Update documentation and traceability.
9. Mark complete only when exit criteria pass.

| Gate | Timing | Exit condition |
|---|---|---|
| G0 — Baseline | Before coding | Upstream documents and blocking decisions reviewed |
| G1 — Foundation | After Phase 1 | App, DB, auth, storage, migrations, policies work |
| G2 — Reporting | After Phases 2–4 | Report becomes a persisted, assessed, correctly associated incident |
| G3 — Routing/map | After Phases 5–6 | Routing, complaint states, map, tracking work truthfully |
| G4 — Resolution | After Phase 7 | Repair evidence reviewed; only authorized approval resolves |
| G5 — Advanced MVP | After Phase 8 | Advanced capabilities work and are tested |
| G6 — Demo release | After Phase 9 | Acceptance, security, deployment, rehearsal pass |

## 7. Pre-Implementation Decisions

These are decisions to approve or explicitly defer, not values to guess. Record each in `docs/decisions/architecture-decisions.md`.

| ID | Decision | Required handling | Blocks |
|---|---|---|---|
| PD-01 | Pilot neighbourhoods/boundaries | Approve small testable area | Authority/map |
| PD-02 | Authority directory and channels | Verify area, asset type, channel, source, status | Routing/complaints |
| PD-03 | AI provider/model and test set | Select provider; prepare labelled examples | AI assessment |
| PD-04 | AI confidence thresholds | Calibrate and retain human-review path | Assessment policy |
| PD-05 | Image formats/size/dimensions/count | Approve limits; validate server-side | Upload |
| PD-06 | Duplicate radius/lookback | Approve configurable values after testing | Basic duplicates |
| PD-07 | Image-similarity method/threshold | Treat as supporting signal only | Advanced duplicates |
| PD-08 | Complaint preview/delivery policy | Define approval and demo channel | Complaint sending |
| PD-09 | Delivery success/acknowledgement | Define per-channel evidence | Tracking |
| PD-10 | Escalation timing/recipients/retries | Use verified test recipients and bounded retries | Escalation |
| PD-11 | Role permissions/data visibility | Approve role/action matrix | Auth/API |
| PD-12 | Repair submitter/self-approval | Enforce separation of duties | Repair |
| PD-13 | Citizen confirmation eligibility | Define eligibility and abuse controls | Confirmation |
| PD-14 | Hotspot windows/clustering | Approve grouping method | Analytics |
| PD-15 | Emergency contact content | Publish only verified information | Safety UI |
| PD-16 | Data retention/deletion | Define before public deployment | Privacy |
| PD-17 | Hosting/scheduler/environments | Confirm deployment and job mechanism | Deployment |
| PD-18 | Performance targets | Measure in actual demo environment | Validation |

**Proposed values are not approvals.** The Specification includes example values such as 30 m duplicate radius, 30-day lookback, 0.80/0.50 AI confidence bands, 50 m repair-location flag, 24-hour escalation, and 7/30/90-day hotspot windows. Keep them configurable and marked proposed until reviewed and validated.

## 8. Detailed Implementation Phases

### Phase 0 — Planning and Technical Readiness

**Objective:** remove avoidable ambiguity before implementation.

- [ ] P0-01 Verify approved Requirements, Specification, and Architecture versions.
- [ ] P0-02 Confirm the 18-feature scope and exclusions.
- [ ] P0-03 Resolve or explicitly defer pre-implementation decisions.
- [ ] P0-04 Confirm runtime, package manager, and development tools.
- [ ] P0-05 Provision development Supabase project; verify PostGIS.
- [ ] P0-06 Select AI provider and prepare labelled test images.
- [ ] P0-07 Prepare pilot authority records and verify channels.
- [ ] P0-08 Define role/action and data-visibility matrix.
- [ ] P0-09 Define demo scenarios, test accounts, and demo recipient.
- [ ] P0-10 Record decisions and update affected SDD documents.

**Dependencies:** approved upstream documents.  
**Deliverables:** decision register, environment checklist, test dataset, pilot data, approved baseline.  
**Exit:** no unresolved decision silently blocks work; deferred items have safe fallbacks.

### Phase 1 — Project Foundation, Database, Authentication, Storage

**Objective:** establish a secure, deployable application foundation.

- [ ] P1-01 Initialize and verify Next.js App Router + TypeScript.
- [ ] P1-02 Configure Tailwind, linting, formatting, and TypeScript checks.
- [ ] P1-03 Establish agreed repository structure and root scripts.
- [ ] P1-04 Create `.env.example` and validate server environment variables.
- [ ] P1-05 Configure safe Supabase browser/server clients.
- [ ] P1-06 Implement authentication and session handling.
- [ ] P1-07 Define roles and server-side authorization helpers.
- [ ] P1-08 Set up version-controlled database migrations.
- [ ] P1-09 Create core tables and relationships.
- [ ] P1-10 Enable/verify PostGIS if supported.
- [ ] P1-11 Create private storage buckets and access policies.
- [ ] P1-12 Add development seed data and test users.
- [ ] P1-13 Add database type-generation/update workflow.
- [ ] P1-14 Add connectivity smoke tests.

**Core data areas:** user profiles/roles, incidents, reports, AI assessments, authorities/areas, incident-authority assignments, complaints/deliveries, repair evidence/comparisons, review decisions, citizen confirmations, escalation rules/events, incident history. Final schema follows Architecture and Specification.

**Dependencies:** Phase 0; Supabase project.  
**Deliverables:** app shell, migrations, auth, role enforcement, private storage, seed data.  
**Exit:** migrations are reproducible; authorized/unauthorized access tests pass; secrets are not exposed to browser code.

### Phase 2 — Core Incident Domain and Lifecycle

**Objective:** implement canonical incident records and controlled status transitions.

- [ ] P2-01 Define domain types and validated status enums.
- [ ] P2-02 Implement incident data-access/repository functions.
- [ ] P2-03 Implement report data-access/repository functions.
- [ ] P2-04 Implement incident creation and unique ID generation.
- [ ] P2-05 Implement report-to-incident relationship.
- [ ] P2-06 Implement allowed status-transition service.
- [ ] P2-07 Separate incident status from complaint delivery status.
- [ ] P2-08 Implement incident history/audit events.
- [ ] P2-09 Implement public-safe incident response projection.
- [ ] P2-10 Add status, timestamp, and geospatial indexes.
- [ ] P2-11 Add unit and DB integration tests.

**Dependencies:** Phase 1.  
**Deliverables:** incident services, lifecycle, audit/history, integration tests.  
**Exit:** invalid transitions are rejected, history is preserved, public responses omit private reporter data.

### Phase 3 — Citizen Reporting, Location, AI Assessment

**Objective:** complete the first citizen-to-assessment workflow.

- [ ] P3-01 Build responsive report page and safety guidance.
- [ ] P3-02 Implement image selection and preview.
- [ ] P3-03 Validate file signature, MIME, decoding, dimensions, and size server-side.
- [ ] P3-04 Upload evidence to private storage; persist object reference.
- [ ] P3-05 Implement browser geolocation, timeout, and denial handling.
- [ ] P3-06 Implement map-pin selection and manual correction.
- [ ] P3-07 Validate coordinates and require confirmed location before routing.
- [ ] P3-08 Implement report API and safe retry/idempotency behaviour.
- [ ] P3-09 Define provider-independent AI assessment interface.
- [ ] P3-10 Implement provider adapter and structured response validation.
- [ ] P3-11 Persist outcome, confidence, provider/model metadata, and failures.
- [ ] P3-12 Implement configurable confidence handling.
- [ ] P3-13 Route ambiguous/failed assessments to pending or manual review.
- [ ] P3-14 Test valid, invalid, unclear, and AI-outage scenarios.

**Dependencies:** Phases 1–2; PD-03 to PD-05.  
**Deliverables:** report form, private evidence, GPS/manual pin, AI assessment, review fallback.  
**Exit:** AI outage does not mark a hazard safe; report data is preserved where feasible; user sees truthful pending/error feedback.

### Phase 4 — Basic and Advanced Duplicate Detection

**Objective:** avoid map/analytics inflation while preserving submissions.

- [ ] P4-01 Search nearby incident candidates using geospatial queries.
- [ ] P4-02 Filter candidates by approved time window and status.
- [ ] P4-03 Implement configurable proximity matching.
- [ ] P4-04 Add category/context checks and candidate explanation.
- [ ] P4-05 Implement approved duplicate decision flow.
- [ ] P4-06 Link new report to canonical incident where policy allows.
- [ ] P4-07 Preserve every report, image, reporter reference, and timestamp.
- [ ] P4-08 Record link/merge decisions in history.
- [ ] P4-09 Implement image-similarity adapter.
- [ ] P4-10 Combine similarity with location/time/context.
- [ ] P4-11 Route ambiguous candidates to reviewer.
- [ ] P4-12 Test radius/time boundaries and ambiguous matches.

**Dependencies:** Phase 2, Phase 3, PD-06, PD-07.  
**Deliverables:** basic duplicate detection and similarity-assisted matching.  
**Exit:** duplicate reports do not create inflated canonical hazard counts; evidence remains traceable.

### Phase 5 — Authority Directory, Routing, Complaints

**Objective:** route only where configured data supports the decision and track complaint delivery honestly.

- [ ] P5-01 Define authority/area data validation.
- [ ] P5-02 Seed approved pilot-area authority directory.
- [ ] P5-03 Record asset category, area, channel, source, verification status, notes.
- [ ] P5-04 Match authority by geography and asset/hazard type.
- [ ] P5-05 Implement no-match and ambiguous-match review.
- [ ] P5-06 Implement multiple-authority assignment model.
- [ ] P5-07 Generate structured complaint from incident data.
- [ ] P5-08 Implement complaint preview/approval policy.
- [ ] P5-09 Implement provider-neutral email/test delivery adapter.
- [ ] P5-10 Persist recipient-level delivery attempts and results.
- [ ] P5-11 Distinguish draft/generated, queued, sent, failed, retry-pending, acknowledged where supported.
- [ ] P5-12 Implement bounded, idempotent retries.
- [ ] P5-13 Clearly label demo/test recipients and non-official channels.
- [ ] P5-14 Test no-match, partial delivery, retry, and duplicate-send prevention.

**Dependencies:** Phases 1–3; PD-01, PD-02, PD-08, PD-09, PD-11.  
**Deliverables:** pilot directory, routing, complaint generator, delivery records, multi-authority routing.  
**Exit:** no unsupported authority is guessed; failed delivery is not shown as sent; generated complaints are not represented as official registrations.

### Phase 6 — Public Map, Incident Detail, Tracking

**Objective:** expose safe incident status and location to citizens and authorized users.

- [ ] P6-01 Integrate Leaflet and configured OpenStreetMap tiles.
- [ ] P6-02 Implement bounded/paginated map queries and filters.
- [ ] P6-03 Implement public-safe map API.
- [ ] P6-04 Implement status markers with text labels.
- [ ] P6-05 Implement marker detail with permitted evidence.
- [ ] P6-06 Implement incident tracking by ID.
- [ ] P6-07 Display complaint state separately from incident state.
- [ ] P6-08 Display routing uncertainty honestly.
- [ ] P6-09 Implement resolved history and filters.
- [ ] P6-10 Implement map-provider failure fallback.
- [ ] P6-11 Test marker states, privacy, pagination, and outage.

**Dependencies:** Phase 2; Phase 5; map configuration.  
**Deliverables:** public map, incident detail, ID tracking, status filters.  
**Exit:** statuses include text as well as colour; public endpoints hide reporter contacts; map outage does not erase stored report/location data.

### Phase 7 — Repair Evidence, AI Comparison, Human Review, Citizen Confirmation

**Objective:** complete the evidence-to-verified-resolution workflow.

- [ ] P7-01 Build field-worker incident/evidence interface.
- [ ] P7-02 Enforce repair-submission permissions.
- [ ] P7-03 Implement after-photo upload and server-side validation.
- [ ] P7-04 Persist evidence and metadata against the correct incident.
- [ ] P7-05 Implement configurable location mismatch flag.
- [ ] P7-06 Implement before/after AI comparison adapter.
- [ ] P7-07 Persist comparison output, uncertainty, and failure state.
- [ ] P7-08 Build reviewer queue and evidence detail.
- [ ] P7-09 Implement approve, reject, request-more-evidence actions.
- [ ] P7-10 Enforce reviewer authorization and self-approval prohibition.
- [ ] P7-11 Resolve incident only after authorized approval.
- [ ] P7-12 Implement citizen confirmation and eligibility.
- [ ] P7-13 Ensure citizen confirmation cannot independently close incident.
- [ ] P7-14 Implement reviewer reopening with reason and history.
- [ ] P7-15 Test mismatch, inconclusive AI, unauthorized approval, and reopening.

**Dependencies:** Phases 1–3 and 6; PD-11 to PD-13.  
**Deliverables:** repair submission, AI-assisted comparison, reviewer workflow, citizen feedback, reopening.  
**Exit:** AI/citizen feedback cannot close an incident; reviewer decision is auditable; evidence/history remain available to authorized roles.

### Phase 8 — Escalation and Hotspot Analytics

**Objective:** implement scheduled and analytical advanced capabilities.

- [ ] P8-01 Define configurable escalation rules and eligible complaint states.
- [ ] P8-02 Configure scheduler/job runner and secure invocation.
- [ ] P8-03 Implement escalation eligibility query.
- [ ] P8-04 Implement idempotent escalation event creation.
- [ ] P8-05 Implement recipient-level delivery and bounded retries.
- [ ] P8-06 Persist attempts, outcomes, and next eligible action.
- [ ] P8-07 Define hotspot time windows and geographic grouping.
- [ ] P8-08 Aggregate over distinct canonical incidents.
- [ ] P8-09 Exclude merged reports from independent hazard counts.
- [ ] P8-10 Implement hotspot API and dashboard/map layer.
- [ ] P8-11 Test job retries, duplicate execution, time boundaries, and counts.

**Dependencies:** Phase 2, Phase 5, Phase 6; PD-10 and PD-14.  
**Deliverables:** escalation job/history, hotspot aggregation/visualization.  
**Exit:** repeated jobs do not create duplicate sends/events; hotspots count canonical incidents correctly.

### Phase 9 — Integration, Security, Validation, Deployment, Demo

**Objective:** validate the complete product and prepare a repeatable demonstration.

- [ ] P9-01 Run lint, type-check, and production build.
- [ ] P9-02 Run all unit tests.
- [ ] P9-03 Run database/service integration tests.
- [ ] P9-04 Run API validation and authorization tests.
- [ ] P9-05 Run citizen report-to-map E2E workflow.
- [ ] P9-06 Run duplicate report/canonical incident E2E workflow.
- [ ] P9-07 Run authority/complaint delivery-state workflow.
- [ ] P9-08 Run repair-to-review-to-resolution workflow.
- [ ] P9-09 Run escalation and hotspot workflows.
- [ ] P9-10 Test AI, storage, email, map, and DB failure paths.
- [ ] P9-11 Review role permissions, public data, and private evidence access.
- [ ] P9-12 Verify upload validation and secret handling.
- [ ] P9-13 Check responsive behaviour and accessibility basics.
- [ ] P9-14 Verify HTTPS and environment configuration.
- [ ] P9-15 Apply migrations to demo environment.
- [ ] P9-16 Deploy and run smoke tests.
- [ ] P9-17 Prepare demo users, sample images, pilot data, and demo recipient.
- [ ] P9-18 Rehearse success and failure scenarios.
- [ ] P9-19 Record known limitations and test results.
- [ ] P9-20 Update README and affected SDD artifacts.

**Dependencies:** Phases 0–8.  
**Deliverables:** validated build, test report, deployed demo, demo script, limitations register.  
**Exit:** acceptance criteria pass or are explicitly recorded as known limitations with safe demo fallback; no critical privacy, authorization, or false-success defect remains.

## 9. Cross-Cutting Engineering Requirements

### 9.1 Security and authorization
- Enforce roles on server and database/storage boundaries.
- Do not treat hidden UI controls as authorization.
- Keep service keys and AI/email secrets server-side.
- Validate file content, not just filename or browser MIME.
- Restrict private evidence to authorized users.
- Limit public API fields to approved data.
- Audit privileged decisions and state transitions.
- Prevent repair submitters from approving their own evidence under the approved policy.

### 9.2 Privacy and safety
- Explain why location permission is requested.
- Collect only information needed for reporting.
- Never expose reporter contact details on public pages.
- Show: **“Do not approach, touch, or attempt to cover an open manhole. Report it from a safe distance.”**
- Use only verified emergency contacts; do not imply Mehfooz dispatches emergency services.
- Approve retention/deletion rules before public deployment.

### 9.3 Reliability and observability
- Record report processing, AI outcomes, duplicate decisions, routing, delivery, repair review, and scheduled job outcomes.
- Never log secrets or unnecessary personal data.
- Use bounded retries and idempotency.
- Preserve report records when downstream operations fail where feasible.
- Display pending, failed, and retry states truthfully.

### 9.4 Central configuration
Keep AI provider/model, confidence policy, upload limits, pilot boundaries, authority directory, duplicate settings, repair mismatch flag, complaint delivery/retries, escalation rules, hotspot windows, emergency information, and credentials centrally validated and environment-specific.

## 10. Database Implementation Sequence

Use small, version-controlled migrations. Exact columns, constraints, enums, and row-level security policies must follow Architecture and Specification.

| Order | Data area | Purpose |
|---|---|---|
| DB-01 | User profiles and roles | Identity and authorization |
| DB-02 | Authorities and authority areas | Pilot directory and geographic responsibility |
| DB-03 | Incidents | Canonical hazard and lifecycle |
| DB-04 | Reports | Individual submissions linked to incidents |
| DB-05 | AI assessments | Attempts, outcomes, confidence, provider metadata |
| DB-06 | Incident-authority assignments | One or more authority relationships |
| DB-07 | Complaints and deliveries | Generated complaint and recipient/channel states |
| DB-08 | Repair evidence and comparisons | Before/after evidence and AI comparison |
| DB-09 | Review decisions and confirmations | Human decision and supporting citizen feedback |
| DB-10 | Escalation rules and events | Scheduled policy and event history |
| DB-11 | Incident history/audit | Reconstructable lifecycle and privileged actions |

**Database rules:** store images in private object storage and references in PostgreSQL; use foreign keys and constraints; use PostGIS and spatial indexes where supported; use transactions for coupled writes; test RLS; never make undocumented schema edits; separate seed/demo data from verified authority data.

## 11. API and Service Implementation Sequence

Route handlers should remain thin: validate, authenticate/authorize, call domain services, and return safe response shapes. Business rules belong in feature services.

| Order | API/service area | Responsibility |
|---|---|---|
| API-01 | Auth/session | Resolve identity and role |
| API-02 | Reports | Create and retrieve permitted report data |
| API-03 | AI assessment | Assess image and persist normalized result |
| API-04 | Incidents | Create/retrieve and perform permitted transitions |
| API-05 | Duplicate detection | Find candidates and safely link reports |
| API-06 | Authorities | Resolve routing candidates |
| API-07 | Complaints | Generate, approve, send, track |
| API-08 | Map/tracking | Public-safe summaries and details |
| API-09 | Repairs | Submit evidence and request comparison |
| API-10 | Review decisions | Approve/reject/request evidence/reopen |
| API-11 | Citizen confirmations | Record eligible supporting feedback |
| API-12 | Escalation | Evaluate rules and persist attempts |
| API-13 | Analytics | Aggregate canonical incident hotspots |

Every endpoint needs request schemas, authentication/authorization rules, error responses, and tests. Do not expose raw database rows as public API contracts.

## 12. Frontend Implementation Sequence

| Order | Screen/component | Primary user |
|---|---|---|
| UI-01 | Shared layout, navigation, loading/error feedback | All |
| UI-02 | Citizen report form, image preview, safety guidance | Citizen |
| UI-03 | GPS capture and manual pin correction | Citizen |
| UI-04 | AI feedback and report confirmation | Citizen |
| UI-05 | Public map, filters, incident detail, ID tracking | Public/citizen |
| UI-06 | Login/session and protected dashboard | Privileged users |
| UI-07 | Reviewer queue and incident review | Reviewer |
| UI-08 | Repair evidence submission | Field worker |
| UI-09 | Repair comparison and approval controls | Reviewer |
| UI-10 | Authority directory and routing review | Admin/reviewer |
| UI-11 | Complaint preview and delivery state | Reviewer/admin |
| UI-12 | Escalation configuration/history | Admin |
| UI-13 | Hotspot analytics | Admin/reviewer |

Use accessible labels, keyboard-operable controls, descriptive errors, and text status labels alongside colour.

## 13. Test Strategy and Acceptance Traceability

Testing starts with the first module. The final phase runs the full regression and acceptance suite.

| Test level | Purpose | Example |
|---|---|---|
| Unit | Isolated domain rules | Confidence policy, status transitions |
| Integration | Multiple modules and persistence | Report + storage + database |
| API | Validation and authorization | Missing image, invalid coordinates |
| E2E | Complete user journeys | Report through map and tracking |
| Security/privacy | Role and data boundaries | Public user cannot see reporter contact |
| Resilience | External dependency failure | AI timeout, email failure, map outage |
| Regression | Preserve working behaviour | Re-run acceptance suite after changes |

### 13.1 Acceptance criteria mapping

| Acceptance ID | Main phase | Verification |
|---|---|---|
| AC-01 Supported image accepted | Phase 3 | API/integration |
| AC-02 Missing image rejected | Phase 3 | API |
| AC-03 GPS captured and shown | Phase 3 | E2E |
| AC-04 Manual pin after GPS denial | Phase 3 | E2E |
| AC-05 High-confidence workflow | Phase 3 | Unit/E2E |
| AC-06 Uncertain image reviewed | Phase 3 | E2E |
| AC-07 Low-confidence image handled | Phase 3 | E2E |
| AC-08 AI unavailable safely handled | Phase 3 | Resilience |
| AC-09 Likely duplicate identified/linked | Phase 4 | Integration/E2E |
| AC-10 No authority match reviewed | Phase 5 | Integration |
| AC-11 Structured complaint generated | Phase 5 | Unit/integration |
| AC-12 Draft not labelled sent | Phase 5 | API/E2E |
| AC-13 Correct map status/details | Phase 6 | E2E |
| AC-14 Repair evidence linked and pending | Phase 7 | Integration/E2E |
| AC-15 No closure without reviewer approval | Phase 7 | Security/API |
| AC-16 Authorized approval resolves | Phase 7 | E2E |
| AC-17 Citizen confirmation does not close | Phase 7 | API/E2E |
| AC-18 Reviewer reopens with history | Phase 7 | E2E |
| AC-19 Escalation event recorded | Phase 8 | Integration |
| AC-20 Hotspots count distinct incidents | Phase 8 | Analytics |
| AC-21 Safety warning visible | Phase 3 | UI/E2E |
| AC-22 Public details hide reporter contact | Phases 2, 6, 9 | Security/API |

### 13.2 Mandatory negative/failure tests

- Missing, malformed, oversized, or unsupported image.
- GPS denied, timed out, invalid; manual-pin fallback.
- AI timeout, outage, malformed output, inconclusive result.
- Duplicate candidates just inside/outside configured radius and time window.
- Multiple authority candidates and no authority match.
- Complaint delivery failure, partial multi-authority failure, and retry.
- Repeated form submission and duplicate job execution.
- Repair evidence with missing/mismatched location.
- Inconclusive AI repair comparison.
- Citizen/worker attempts privileged review or approval.
- Reviewer attempts invalid status transition.
- Public user attempts private reporter/evidence access.
- Map provider unavailable while incident data remains stored.
- Database unavailable; no false report/status success.

## 14. Dependency Overview

```mermaid
flowchart TD
    P0["Phase 0: Decisions & Readiness"] --> P1["Phase 1: Foundation, DB, Auth, Storage"]
    P1 --> P2["Phase 2: Incident Domain & Lifecycle"]
    P2 --> P3["Phase 3: Citizen Reporting, Location & AI"]
    P3 --> P4["Phase 4: Duplicate Detection"]
    P2 --> P5["Phase 5: Authority & Complaints"]
    P2 --> P6["Phase 6: Map & Tracking"]
    P5 --> P6
    P3 --> P6
    P6 --> P7["Phase 7: Repair & Verification"]
    P5 --> P8["Phase 8: Escalation & Hotspots"]
    P7 --> P8
    P8 --> P9["Phase 9: Integration, Security & Demo"]
```

This is a logical dependency view, not a fixed calendar schedule. UI, documentation, and test preparation may proceed in parallel once interfaces and ownership are agreed. Avoid parallel work against unstable database contracts or status definitions.

## 15. Definition of Done

A task is complete only when applicable conditions are met:

- [ ] Requirement/specification reference is recorded.
- [ ] Inputs, outputs, preconditions, and failure cases match the specification.
- [ ] Dependencies and affected modules are understood.
- [ ] Implementation is in the correct architectural layer.
- [ ] Server-side validation is present where required.
- [ ] Authentication and authorization are enforced where required.
- [ ] Persistence and audit behaviour are correct.
- [ ] Loading, success, pending, and error states are truthful.
- [ ] Relevant unit/integration/API/E2E tests pass.
- [ ] No secrets or private reporter data are exposed.
- [ ] Documentation, configuration examples, and traceability are updated.
- [ ] Reviewer accepts the task against its exit criteria.

A feature is not complete merely because its page renders or an API returns HTTP 200.

## 16. Deployment and Demonstration Plan

### 16.1 Environments

Maintain:
- **Local development:** isolated development data.
- **Demo/staging:** hosted app, test accounts, test images, demo authority directory, test delivery destination.

Use separate credentials and environment variables. Do not copy real personal data into demo data.

### 16.2 Deployment sequence

1. Provision hosting and demo Supabase environment.
2. Configure server-side environment variables.
3. Verify database extensions and storage policies.
4. Apply version-controlled migrations.
5. Load approved demo seed data.
6. Deploy the Next.js application.
7. Configure and verify scheduled jobs.
8. Run smoke tests for auth, report upload, AI, map, and test complaint delivery.
9. Verify HTTPS and public/private access boundaries.
10. Record deployment version and known limitations.

### 16.3 Recommended demo storyline

1. Citizen opens Mehfooz and sees the safety instruction.
2. Citizen uploads a test image and confirms GPS or manually places the pin.
3. AI assessment returns a result and confidence-based handling is shown.
4. System creates or links the report to an incident and displays its ID.
5. Incident appears on the map with the correct status.
6. Authority-routing result and generated complaint are shown with an honest demo/test label.
7. Field worker submits repair evidence.
8. AI comparison assists the reviewer; reviewer makes the final decision.
9. Citizen confirmation is recorded without independently closing the incident.
10. Verified incident turns green; reviewer can reopen it with history preserved.
11. Show escalation and hotspot analytics with seeded/test scenarios.

Do not imply live government integration, official acknowledgement, dispatch, or field repair unless independently verified.

## 17. Risks and Mitigation

| Risk | Potential consequence | Mitigation |
|---|---|---|
| AI misclassification | False acceptance/rejection | Confidence policy, human review, labelled test set |
| Poor GPS accuracy | Incorrect map/routing | Manual correction and location flags |
| Incomplete authority data | Misrouting | Small verified pilot and uncertainty review |
| Duplicate matching error | Incorrect counts | Configurable rules, preserved evidence, reviewer path |
| Misleading repair evidence | False closure | Private evidence, metadata, human approval |
| External service outage | Interrupted workflow | Pending/error states and safe retry/manual paths |
| Unauthorized access | Privacy/integrity incident | Server RBAC, RLS/policies, security tests |
| Scope expansion | Delivery delay | Keep agreed 18-feature scope; defer production additions |
| Unapproved defaults | Incorrect behaviour | Decision register and configurable settings |
| False official-status claim | Loss of public trust | Explicit draft/sent/acknowledged and demo labels |

## 18. Change Management and SDD Updates

When implementation reveals a necessary change:

1. Record the issue and affected requirement/feature.
2. Determine whether product behaviour, data, permissions, interfaces, or quality constraints change.
3. Update Requirements if product scope/outcomes change.
4. Update Specification if detailed behaviour, validation, states, or acceptance tests change.
5. Update Architecture if modules, data structures, integrations, security, or deployment change.
6. Update this plan if task order, dependencies, or deliverables change.
7. Update tests and traceability.
8. Record rationale in `docs/decisions/`.
9. Implement against the reviewed baseline.

Do not change code while leaving expected behaviour undocumented.

## 19. Final MVP Completion Checklist

### Product workflows
- [ ] Citizen can submit a valid hazard report.
- [ ] GPS and manual-pin workflows work.
- [ ] AI assessment and uncertainty/failure paths work.
- [ ] Duplicate reports link without losing evidence.
- [ ] Authority routing handles match, ambiguity, and no-match.
- [ ] Complaint generation/delivery states are truthful.
- [ ] Public map and incident tracking work.
- [ ] Repair evidence can be submitted and reviewed.
- [ ] Human approval controls verified resolution.
- [ ] Citizen confirmation is supporting evidence only.
- [ ] Reviewer can reopen an incident.
- [ ] Escalation works with safe retries.
- [ ] Hotspots count canonical incidents.
- [ ] Multiple-authority routing works.
- [ ] Advanced image similarity works.
- [ ] Safety guidance is visible.

### Engineering quality
- [ ] Migrations are version-controlled and reproducible.
- [ ] Roles, database policies, and private storage access are tested.
- [ ] Public responses exclude private reporter information.
- [ ] External failures do not produce false success.
- [ ] Unit, integration, API, and E2E tests pass.
- [ ] No critical security/privacy defect remains.
- [ ] Demo environment and scheduled jobs are verified.
- [ ] README, `.env.example`, and SDD artifacts are current.
- [ ] Known limitations are documented.
- [ ] Demo is rehearsed using test data and labelled channels.

## 20. Handoff to the Next SDD Stage

This document is the proposed output of **SDD Stage 4 — Create Implementation Plan**.

The next stage is **SDD Stage 5 — Implementation/Coding**. Begin with Phase 1: project foundation, database migrations, authentication, authorization, and private storage, after the baseline and blocking decisions are reviewed.

Maintain task status, test evidence, and decision records throughout implementation. If expected behaviour changes, update the relevant SDD artifacts before adopting the changed implementation as the new baseline.

---

**Mehfooz — Detect Early. Report Instantly. Verify Resolution.**

*End of Implementation Plan*
