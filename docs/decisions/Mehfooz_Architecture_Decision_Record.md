# Mehfooz — Architecture Decision Record (ADR)

**Product:** Mehfooz — AI-Powered Public Hazard Detection & Resolution Network  
**Tagline:** Detect Early. Report Instantly. Verify Resolution.  
**Document type:** Architecture Decision Record (ADR) Register and Decision Log  
**SDD position:** Supporting artifact for Stage 3 — Design Architecture; baseline for Stage 4–5  
**Version:** 1.0  
**Status:** Proposed decisions for review and approval  
**Scope:** Hackathon MVP — all 18 agreed capabilities (12 Core + 6 Advanced)

---

## Document Control

| Field | Description |
|---|---|
| Primary purpose | Record why key architectural choices are made, what alternatives were considered, and what consequences follow |
| Parent artifacts | MVP Requirements, MVP Specifications, MVP Software Architecture |
| Downstream artifact | MVP Implementation Plan |
| Decision owner | Project team / designated technical lead |
| Approval rule | Proposed decisions become Accepted only after explicit review |
| Change rule | Supersede a decision with a new ADR; do not silently rewrite decision history |

## Executive Decision Summary

The recommended architectural direction is to build Mehfooz as a **modular monolith with controlled background processing**, using a single Next.js TypeScript application, Supabase PostgreSQL, private object storage, a geospatial extension where available, provider-neutral adapters for AI and notifications, and server-enforced authorization.

This direction deliberately optimizes for a hackathon MVP: low operational complexity, fast integration, clear module boundaries, testability, and a credible path to future evolution. It avoids premature microservices, multiple databases, complex event infrastructure, and unsupported official integrations.

**Important:** these are proposed architecture decisions, not proof that every provider, plan, integration, authority mapping, or numerical threshold has already been approved or provisioned.

## 1. Decision-Making Context

Mehfooz receives citizen-submitted hazard evidence, captures location, assesses images with AI assistance, creates and tracks incidents, routes complaints using a limited verified authority directory, displays incident status, and supports repair evidence and human verification.

The architecture must support:
- Citizen reporting with photo and GPS/manual location.
- AI detection with confidence-aware fallback and human review.
- Basic and advanced duplicate detection without losing individual submissions.
- Pilot-scoped and evidence-backed authority routing.
- Complaint generation and honest delivery-state tracking.
- Public map and incident tracking without exposing private reporter information.
- Repair evidence, AI-assisted comparison, human approval, citizen feedback, and reopening.
- Scheduled escalation and hotspot analytics.
- All 18 agreed MVP capabilities, while keeping production-only integrations out of scope.

The system handles safety-related information. Therefore, AI output, uncertain authority mappings, and repair evidence must not be treated as unquestionable truth.

## 2. Architecture Decision Principles

1. **Fit the current scale:** choose the simplest architecture that safely supports the complete MVP.
2. **Preserve domain boundaries:** reporting, incidents, AI, routing, complaints, repairs, and analytics remain separate modules.
3. **Keep critical decisions reviewable:** AI assists; authorized humans approve resolution.
4. **Protect evidence and identity:** private evidence and reporter details are not public by default.
5. **Represent reality accurately:** report submission, complaint delivery, acknowledgement, repair submission, and verified resolution are distinct events/states.
6. **Design for failure:** external providers can time out or fail; workflows must remain recoverable.
7. **Make uncertain policy configurable:** thresholds and operational values are configuration, not scattered hard-coded assumptions.
8. **Prefer reversible decisions:** adapters and clear interfaces make provider changes less expensive.
9. **Trace every decision:** link decisions to requirements, implementation tasks, tests, and later changes.

## 3. Architecture Decision Status

| Status | Meaning |
|---|---|
| Proposed | Recommended, but not yet formally approved |
| Accepted | Reviewed and approved by the project decision owner |
| Rejected | Considered and deliberately not selected |
| Superseded | Replaced by a later decision; retained for history |
| Deferred | Needs evidence or a project decision before implementation |

Unless explicitly updated in this document, each ADR below is **Proposed**. Product constraints explicitly required by the requirements/specification are identified separately from technology choices.

## 4. Architecture Decision Register

| ADR | Decision | Recommendation | Status |
|---|---|---|---|
| ADR-001 | Overall architecture style | Modular monolith with background processing | Proposed |
| ADR-002 | Application framework | Next.js App Router + TypeScript | Proposed |
| ADR-003 | Backend organization | Thin route handlers + feature-level domain services | Proposed |
| ADR-004 | Primary database | Supabase PostgreSQL | Proposed |
| ADR-005 | Geospatial capability | PostGIS if available; verify before relying on it | Deferred |
| ADR-006 | Authentication and authorization | Supabase Auth + server-side RBAC + database/storage policies | Proposed |
| ADR-007 | Evidence storage | Private object storage; database stores references and metadata | Proposed |
| ADR-008 | AI integration | Provider-neutral vision adapter with normalized outputs | Proposed |
| ADR-009 | AI decision authority | AI is advisory; human approval required for verified repair closure | Required behaviour |
| ADR-010 | Incident and complaint states | Separate state machines and histories | Required behaviour |
| ADR-011 | Duplicate model | Canonical incident + multiple preserved reports | Required behaviour |
| ADR-012 | Authority routing | Configurable, pilot-scoped, evidence-backed directory | Required behaviour |
| ADR-013 | Complaint delivery | Adapter-based delivery with recipient-level attempt records | Proposed |
| ADR-014 | Background processing | Scheduled/server-side jobs with bounded retries and idempotency | Proposed |
| ADR-015 | Mapping frontend | Leaflet + OpenStreetMap, subject to tile/service policy | Proposed |
| ADR-016 | API design | Same-app REST-style Route Handlers with validated contracts | Proposed |
| ADR-017 | Audit/history | Append-only business history for critical decisions and transitions | Proposed |
| ADR-018 | Deployment topology | One web deployment + managed Supabase + configured external providers | Proposed |
| ADR-019 | Configuration management | Validated environment configuration and centrally managed policy settings | Proposed |
| ADR-020 | Testing strategy | Unit + integration + API + E2E + security/failure-path tests | Proposed |
| ADR-021 | Privacy boundary | Public-safe projections; reporter identity and evidence restricted by role | Required behaviour |
| ADR-022 | Production integration scope | No claim of official government integration without authorization and a real integration | Required scope constraint |

## 5. Detailed Architecture Decisions

### ADR-001 — Modular Monolith with Background Processing

**Status:** Proposed  
**Context:** The MVP needs multiple business capabilities but a small team must build, test, deploy, and demonstrate them within hackathon constraints.

**Decision:** Use one deployable web application with clearly separated business modules. Use background jobs for work that is scheduled, retryable, or not suitable for a user request/response cycle.

**Alternatives considered:**
- Microservices: rejected for MVP due to service discovery, deployment, observability, network failure, and operational overhead.
- Fully layered monolith without domain boundaries: rejected because business logic would become entangled.
- Serverless functions for every feature: deferred; can fragment domain logic and complicate local testing if overused.

**Consequences:**
- One deployment and one primary relational database reduce operational burden.
- Module boundaries must be enforced through imports, interfaces, and code review.
- Background job execution needs secure invocation, idempotency, retry limits, and observability.
- Future extraction of a module is possible only if real scale or team boundaries justify it.

### ADR-002 — Next.js App Router and TypeScript

**Status:** Proposed  
**Context:** Mehfooz requires a responsive public web experience, privileged dashboards, server APIs, and a shared type system.

**Decision:** Use Next.js App Router with TypeScript for the web application and server-side API routes.

**Alternatives considered:** Separate React SPA + standalone API; Python API + separate frontend; other full-stack frameworks.

**Rationale:** One application simplifies deployment and allows shared validation/types while keeping server-only code on the server.

**Consequences and controls:**
- Do not place business rules inside React components or route handlers.
- Keep provider secrets and privileged database access server-side.
- Use explicit server/client boundaries.
- If backend complexity outgrows the framework, reassess with a new ADR rather than prematurely splitting services.

### ADR-003 — Feature Modules and Thin Route Handlers

**Status:** Proposed  
**Decision:** Organize domain logic by feature: reporting, AI assessment, incidents, duplicate detection, authority routing, complaints, repairs, citizen confirmations, escalation, analytics, map, authentication, and audit.

Route handlers should authenticate, validate input, call feature services, and serialize safe responses. Feature services own business rules and coordinate repositories/adapters.

**Alternatives:** giant route handlers, one global service folder, or separate services per feature.

**Consequences:** clearer ownership and testability; requires discipline to avoid circular imports and cross-module database shortcuts.

### ADR-004 — Supabase PostgreSQL as Primary Database

**Status:** Proposed  
**Context:** The product has relational entities, transactional workflows, audit/history, role policies, and geospatial queries.

**Decision:** Use managed PostgreSQL through Supabase as the primary system of record.

**Alternatives:** document database; multiple specialized databases; self-managed PostgreSQL.

**Rationale:** relational integrity and transactions suit incident/report/evidence relationships and status history. Managed hosting reduces operational work.

**Consequences:**
- Schema changes must be migrations under version control.
- Foreign keys, constraints, indexes, and transactions protect consistency.
- Supabase plan limits, backups, region, and required features must be checked before production use.
- Do not treat client-side filtering as a security boundary.

### ADR-005 — PostGIS for Location Queries

**Status:** Deferred pending environment verification  
**Context:** Basic duplicate detection, pilot-area routing, map bounds, and hotspot grouping rely on geographic calculations.

**Decision:** Prefer PostGIS spatial types, functions, and indexes if enabled and supported in the selected Supabase project/plan. Verify capability in Phase 0 before committing schema or query design.

**Fallback:** If PostGIS cannot be enabled, choose and document a safe alternative for the MVP (for example, storing validated latitude/longitude and using bounded server-side distance calculations for the limited pilot dataset). Do not silently claim equivalent performance or spatial capabilities.

**Consequences:** spatial indexes improve geospatial queries; extension availability and migration permissions are prerequisites.

### ADR-006 — Supabase Auth and Server-Enforced RBAC

**Status:** Proposed  
**Decision:** Use Supabase Auth for identity and implement application roles such as citizen, reviewer, field worker, and administrator. Enforce permissions on server endpoints and database/storage policies.

**Alternatives:** custom authentication; UI-only role checks.

**Consequences:**
- UI visibility is convenience, not authorization.
- Test each role against every privileged operation.
- A repair submitter must not approve their own evidence unless the approved policy explicitly permits a separate privileged identity and the action is auditable.
- Service-role credentials must never be exposed to browser code.

### ADR-007 — Private Object Storage for Evidence

**Status:** Proposed  
**Decision:** Store original report and repair images in private object storage. Store object keys, metadata, and relationships in PostgreSQL. Grant access through server-authorized reads or short-lived signed URLs.

**Alternatives:** public image URLs; storing binary images directly in relational rows.

**Consequences:**
- Evidence access must be checked per role and incident.
- Validate actual file content, size, and dimensions server-side.
- Define retention/deletion policy before public deployment.
- Public map responses must not leak private storage keys or reporter details.

### ADR-008 — Provider-Neutral AI Adapter

**Status:** Proposed  
**Context:** AI detection and before/after comparison are needed, but provider/model availability, quality, price, and latency may change.

**Decision:** Define internal interfaces for image assessment and repair comparison. Provider-specific code lives behind adapters and returns normalized, schema-validated results.

**Normalized result should include:** task type, outcome/category, confidence where meaningful, explanation/evidence summary, provider/model identifier, timestamp, and error/uncertainty state.

**Alternatives:** direct provider calls from route handlers or domain services.

**Consequences:**
- Provider replacement does not require rewriting domain logic.
- Store enough metadata to reproduce and audit decisions.
- Confidence values are not automatically comparable across models.
- Use a labelled test set to evaluate thresholds.
- AI failure or malformed output must enter a safe pending/manual-review path.

### ADR-009 — AI Cannot Independently Verify Repair

**Status:** Required product behaviour  
**Decision:** AI comparison is advisory. An authorized reviewer makes the final repair approval/rejection/request-more-evidence decision. A verified resolution transition requires that approval and an audit record.

**Reason:** False closure can leave a real public hazard incorrectly marked safe.

**Consequences:** reviewer queue and permissions are mandatory; AI output must not directly set an incident to resolved; citizen confirmation is supporting evidence only.

### ADR-010 — Separate Incident Lifecycle from Complaint Delivery Lifecycle

**Status:** Required product behaviour  
**Decision:** Model incident status and complaint/delivery status separately.

**Example distinction:**
- Incident: reported → under review → action pending → repair submitted → verification pending → resolved/reopened.
- Complaint delivery: draft → queued → sent → failed/retry pending → acknowledged (only where the channel provides evidence).

The exact enum names and transitions must match the approved Specification.

**Reason:** an email being sent does not mean an authority accepted the complaint or repaired the hazard.

**Consequences:** separate records, histories, APIs, and UI labels; no status inference across lifecycles.

### ADR-011 — Canonical Incident with Preserved Reports

**Status:** Required product behaviour  
**Decision:** A real-world hazard is represented by one canonical incident, with multiple citizen reports linked to it. Duplicate detection proposes or applies a link according to approved policy, while retaining each submission and its evidence.

**Alternatives:** delete duplicate submissions; create a new incident for every report.

**Consequences:** canonical incident counts power map/hotspot analytics; individual reports remain traceable; uncertain matches go to review; merge/link operations are auditable and reversible where policy requires.

### ADR-012 — Pilot-Scoped Authority Routing

**Status:** Required product behaviour  
**Decision:** Maintain a curated authority directory for selected pilot areas. Match using approved geography, asset/hazard type, and verified responsibility data. If no reliable match exists, route to human review instead of guessing.

**Directory data should include:** authority name, responsibility/asset category, geographic coverage, verified channel, verification source/date, active status, and operational notes.

**Consequences:** do not imply complete Karachi-wide coverage; authority mappings require evidence and maintenance; multiple authorities may be assigned where the approved rules justify it.

### ADR-013 — Adapter-Based Complaint Delivery

**Status:** Proposed  
**Decision:** Generate a structured complaint independently of the delivery channel. Use an adapter for configured email or another approved channel. Record each recipient/channel attempt separately.

**Consequences:**
- Demo/test delivery must be labelled clearly.
- “Generated”, “queued”, “sent”, and “acknowledged” are distinct.
- Retry logic must be bounded and idempotent.
- A successful provider API response is not necessarily an authority acknowledgement.
- Official integration is excluded unless separately authorized and implemented.

### ADR-014 — Scheduled Background Jobs

**Status:** Proposed  
**Decision:** Use a scheduled server-side job mechanism for complaint retries, escalation evaluation, and hotspot aggregation. Use request-triggered processing only for work that can safely finish within the request budget.

**Alternatives:** run all work synchronously; introduce a full message broker/queue platform immediately.

**Consequences:**
- Jobs must be idempotent and safe to run more than once.
- Use bounded retries, execution locks/claiming where needed, and persisted job outcomes.
- Secure job endpoints with secrets/signatures and least privilege.
- Select the actual scheduler during deployment planning; do not assume a provider feature exists before checking it.

### ADR-015 — Leaflet and OpenStreetMap for the Map UI

**Status:** Proposed  
**Decision:** Use Leaflet for interactive maps and OpenStreetMap-compatible tiles/data, subject to the selected tile provider's usage, attribution, and rate policies.

**Alternatives:** proprietary map SDKs or a static map only.

**Consequences:** configure attribution and tile URL centrally; avoid abusive tile usage; provide a usable list/detail fallback if map tiles fail; do not assume OpenStreetMap provides an unrestricted production tile-hosting service.

### ADR-016 — Same-Application REST-Style API Contracts

**Status:** Proposed  
**Decision:** Use Next.js Route Handlers with explicit request/response schemas and consistent error formats. Keep route handlers thin and services reusable.

**Consequences:** document endpoints, authorization, validation, idempotency, and error codes; do not expose raw database rows; avoid making internal UI component shapes the public API contract.

### ADR-017 — Auditable Incident History

**Status:** Proposed  
**Decision:** Persist important business events and decisions: report creation, duplicate linking, authority assignment, complaint attempts, repair submissions, reviewer decisions, status transitions, citizen confirmations, and escalation attempts.

**Consequences:** history should be append-only from application workflows; corrections are represented by new events, not silent edits; protect audit access and avoid storing unnecessary sensitive data.

### ADR-018 — Single Web Deployment for the MVP

**Status:** Proposed  
**Decision:** Deploy one Next.js application and use managed Supabase services plus the selected external AI/email/map services. Run scheduled jobs using a compatible managed scheduler or secured job runner.

**Alternatives:** microservices, Kubernetes, self-managed database cluster.

**Consequences:** lower operational burden and faster delivery; deployment environment, backups, secrets, logs, and job execution still require explicit verification.

### ADR-019 — Centralized, Validated Configuration

**Status:** Proposed  
**Decision:** Separate secrets/environment configuration from operational policy settings. Validate environment variables at startup. Keep configurable values in a controlled settings source or typed configuration module with access restrictions and audit where changes are privileged.

**Examples:** AI provider/model, confidence thresholds, upload limits, duplicate radius/time window, pilot boundaries, authority mappings, escalation rules, hotspot windows, and emergency contact content.

**Consequences:** no magic numbers scattered through code; configuration changes are validated, logged where material, and tested. Proposed specification defaults remain unapproved until accepted.

### ADR-020 — Layered Automated Testing

**Status:** Proposed  
**Decision:** Use unit, integration, API, end-to-end, security/privacy, and failure-path tests. Trace acceptance criteria AC-01–AC-22 to test cases.

**Consequences:** critical workflows require tests before completion; mock external providers for deterministic tests and retain a small set of integration checks against configured test services; test role boundaries and retry/idempotency.

### ADR-021 — Public/Private Data Separation

**Status:** Required product behaviour  
**Decision:** Public map and tracking endpoints return a deliberately limited public projection. Reporter contact details, privileged notes, and private evidence remain restricted by role and policy.

**Consequences:** use separate serializers/query projections; do not return complete database objects and rely on frontend hiding; test anonymous/public access explicitly.

### ADR-022 — No Unsupported Official-Integration Claims

**Status:** Required scope constraint  
**Decision:** The hackathon MVP may generate and demonstrate complaints through configured test channels, but must not claim official government registration, authority acknowledgement, dispatch, or repair unless a real authorized integration and evidence exist.

**Consequences:** clear UI copy and demo labels; distinguish simulated/test delivery from real channel delivery; maintain a limitations statement.

## 6. Cross-Decision Consequences and System-Wide Rules

### 6.1 Data consistency
- PostgreSQL is the source of truth for incidents, reports, assignments, status, review decisions, and delivery records.
- Storage holds image bytes; the database stores references and metadata.
- Coupled writes use transactions where supported.
- Duplicate linking never deletes the original report.
- Incident and complaint states are independent.

### 6.2 Safety and trust
- AI confidence is a signal, not proof.
- Uncertain image assessment is routed to review or a clearer-image request.
- AI cannot independently close a hazard.
- Repair evidence requires authorized human review.
- Public status must not overstate authority action or repair verification.

### 6.3 Reliability
- External service failures create explicit pending/failed states.
- Retry operations are bounded and idempotent.
- Scheduled jobs can safely execute more than once.
- A map outage must not destroy incident records.
- A complaint delivery failure must not erase the citizen report.

### 6.4 Security
- Authorization is enforced server-side and at database/storage boundaries.
- Secrets remain server-side.
- Public response models are allowlisted.
- Uploads are validated by content and policy.
- Sensitive actions are audited.

## 7. Decisions That Must Be Finalized Before Relevant Implementation

The following operational decisions cannot be safely invented by architecture design. Assign an owner and record the final value, evidence, and date in the project decision log.

| ID | Decision required | Must be finalized before |
|---|---|---|
| OD-01 | Pilot area boundaries | Authority routing and map launch |
| OD-02 | Verified authorities, responsibilities, and channels | Complaint routing |
| OD-03 | Supabase plan and PostGIS availability | Geospatial schema/query implementation |
| OD-04 | AI provider/model and labelled test dataset | AI adapter integration |
| OD-05 | Confidence thresholds and uncertain-result policy | AI workflow activation |
| OD-06 | Image formats, size, dimensions, retention | Upload implementation |
| OD-07 | Duplicate radius/time window and auto-link policy | Duplicate automation |
| OD-08 | Image-similarity method and review threshold | Advanced duplicate detection |
| OD-09 | Complaint recipient, channel, and acknowledgement definition | Complaint delivery |
| OD-10 | Escalation timing, recipients, levels, retries | Escalation job |
| OD-11 | Role permissions and reporter-data visibility | Public release |
| OD-12 | Repair submitter and reviewer separation | Repair workflow |
| OD-13 | Citizen confirmation eligibility | Confirmation feature |
| OD-14 | Hotspot windows and clustering method | Analytics |
| OD-15 | Verified emergency contact and safety wording | Public reporting launch |
| OD-16 | Data retention/deletion policy | Public deployment |
| OD-17 | Hosting and scheduler selection | Deployment |
| OD-18 | Performance targets and test environment | Final validation |

### Proposed values — not approved policy

The Specification contains candidate values such as 30 m duplicate radius, 30-day lookback, AI confidence bands around 0.80 and 0.50, a 50 m repair-location flag, 24-hour escalation, and 7/30/90-day hotspot windows. These are **starting hypotheses only**. Validate them against pilot data and approve them explicitly before enabling automation.

## 8. Consequences for the Implementation Plan

The implementation plan should respect these decision dependencies:

1. Confirm repository and environment, Supabase plan, and PostGIS availability.
2. Build schema, auth, role enforcement, and private storage.
3. Build incident/report domain and audit history.
4. Build citizen reporting, GPS/manual pin, and AI adapter.
5. Add basic duplicate linking while preserving report records.
6. Add pilot authority data, routing, complaint generation, and delivery records.
7. Add public map and tracking using public-safe projections.
8. Add repair evidence, AI comparison, and human review.
9. Add citizen confirmation, escalation, multi-authority routing, image similarity, and hotspot analytics.
10. Run security, privacy, resilience, acceptance, and E2E validation.

If an ADR changes, identify affected implementation tasks, database migrations, API contracts, tests, configuration, and user-facing claims before proceeding.

## 9. Decision Review and Change Procedure

For every new or changed architecture decision:

1. Assign a unique ADR ID.
2. Describe the context and the problem requiring a decision.
3. List realistic alternatives, including “do nothing” where relevant.
4. State the selected option and why it best fits requirements and constraints.
5. Record positive and negative consequences, risks, and migration implications.
6. Identify affected requirements, specification sections, architecture components, implementation tasks, and tests.
7. Obtain explicit approval from the designated project decision owner.
8. Change status to Accepted, Rejected, or Deferred.
9. If replaced, mark the old ADR Superseded and link the replacement.
10. Update the architecture and implementation plan where the decision changes them.

Do not silently change a technology, data model, state machine, security boundary, or external integration contract in code.

## 10. Approval Record

| Review item | Value |
|---|---|
| Technical reviewer | To be assigned |
| Product/scope reviewer | To be assigned |
| Decision owner | To be assigned |
| Review date | To be recorded |
| Overall status | Proposed — approval pending |
| Accepted ADR IDs | None recorded yet |
| Deferred ADR IDs | ADR-005 pending PostGIS/environment verification |

## 11. Relationship to SDD Artifacts

| SDD artifact | Responsibility | Relationship to this ADR |
|---|---|---|
| Requirements | Defines product goals, scope, constraints, acceptance criteria | ADRs must not silently change scope |
| Specification | Defines exact behaviour, validation, states, permissions, error handling | ADRs must support specified behaviour |
| Architecture | Defines system structure, modules, data, interfaces, deployment | Architecture should reflect accepted ADRs |
| Implementation Plan | Defines ordered tasks, dependencies, deliverables, tests | Tasks must implement accepted decisions |
| Code and tests | Realize and verify the baseline | Must not contradict accepted decisions |

**Next action:** review and approve the proposed ADRs, resolve the deferred environment/pilot decisions, and keep the accepted decisions synchronized with `Mehfooz_MVP_Architecture.md` and `Mehfooz_MVP_Implementation_Plan.md`.

---

**Mehfooz — Detect Early. Report Instantly. Verify Resolution.**

*End of Architecture Decision Record*
