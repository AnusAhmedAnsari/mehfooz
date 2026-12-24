# Mehfooz — MVP Software Architecture Document

**Product:** Mehfooz — AI-Powered Public Hazard Detection & Resolution Network  
**Tagline:** Detect Early. Report Instantly. Verify Resolution.  
**Document type:** Software Architecture / Design Document  
**Version:** 1.0  
**Status:** Proposed architecture — review and approval required  
**Source baseline:** Mehfooz MVP Software Requirements Document v1.0 and Mehfooz MVP Software Specification Document v1.0  
**Deployment target:** Hackathon MVP, selected pilot area(s) in Karachi, Pakistan  
**Development approach:** Spec-Driven Development (SDD)

---

## Document Purpose

This document translates the Mehfooz requirements and behavioural specification into a practical technical design. It describes the system structure, architectural style, proposed technology stack, application modules, data architecture, workflows, interfaces, security boundaries, deployment model, and important design decisions.

The architecture is intended to support all **18 agreed MVP capabilities**: 12 Phase 1 capabilities and 6 Phase 2 capabilities. The implementation should be delivered incrementally: establish the complete core reporting-to-verification workflow first, then activate the advanced MVP capabilities without redesigning the foundation.

### Source-of-truth and decision discipline

- The Requirements Document is the parent baseline for product scope and constraints.
- The Specification Document defines expected behaviour, states, validation, and exception handling.
- This document defines the proposed technical structure for implementing that behaviour.
- Technology selections and architecture choices in this document are **proposals**, not requirements already approved by the source documents.
- Proposed numerical defaults in the Specification remain subject to approval and validation; this architecture does not convert them into fixed universal rules.
- Official government/KWSC APIs, guaranteed official complaint registration, guaranteed field dispatch, Karachi-wide authoritative jurisdiction coverage, and production-scale infrastructure remain outside the MVP scope.
- Any approved behaviour or scope change must be reflected in the affected requirements, specification, architecture, implementation plan, code, and tests.

## 1. Architectural Goals

The architecture shall:

1. Support the complete incident lifecycle: citizen report, image assessment, location capture, duplicate handling, authority routing, complaint tracking, map visibility, repair evidence, human verification, and history.
2. Implement all 18 agreed MVP capabilities without treating Phase 2 as optional scope.
3. Keep AI services replaceable and treat AI output as decision support, not final proof.
4. Keep incident state, complaint-delivery state, repair evidence, and review decisions separately traceable.
5. Preserve every report when multiple reports refer to one canonical incident.
6. Keep authority routing configurable and limited to explicitly curated pilot-area data.
7. Enforce role permissions and protect private reporter information.
8. Make external-service failures visible and recoverable rather than silently treating failed work as successful.
9. Remain simple enough for a hackathon team to build, test, and deploy.
10. Allow future extension without introducing unnecessary distributed-system complexity.

## 2. Architecture Style

### 2.1 Recommended style: Modular Monolith with Background Processing

Mehfooz should use a **Modular Monolithic Architecture** for the MVP.

The frontend and backend are delivered as one web application, while the backend is divided into clearly separated business modules. Modules share one managed relational database but communicate through defined service interfaces rather than placing all logic in route handlers or UI components.

Time-consuming or scheduled work—such as AI image assessment, complaint delivery retries, escalation checks, and hotspot aggregation—should run through background jobs or scheduled server-side functions.

### 2.2 Why this style fits the MVP

- **Lower operational complexity:** one primary application deployment rather than multiple independently deployed services.
- **Clear separation of concerns:** reporting, AI assessment, incidents, authority routing, complaints, repairs, and analytics remain separate modules.
- **Consistent data integrity:** incident state changes and their audit events can be committed transactionally.
- **Practical delivery:** easier local development, debugging, testing, and hackathon deployment.
- **Future evolution:** a module can later be extracted into a separate service if real scale or team boundaries justify it.

### 2.3 Why not microservices now?

Microservices would add service discovery, network failure modes, distributed transactions, deployment coordination, and monitoring overhead. Those costs are not justified by the current pilot-scale MVP. The modular boundaries should be designed carefully so later extraction remains possible.

## 3. Proposed Technology Stack

The following stack is a recommended implementation choice. Confirm compatibility, hosting limits, pricing, and team familiarity before final approval.

| Layer | Proposed technology | Responsibility |
|---|---|---|
| Web application | Next.js + TypeScript | Citizen, reviewer, worker, and admin interfaces; server-side application |
| UI styling | Tailwind CSS | Responsive interface and reusable visual components |
| Backend/API | Next.js Route Handlers + server-side application services | Validated requests and business workflows |
| Database | Supabase PostgreSQL | Relational records, transactions, workflow state, audit history |
| Geospatial | PostGIS extension where available | Coordinate storage, geographic proximity and area queries |
| Authentication | Supabase Auth | User identity and sessions |
| Authorization | Server-side role checks and database policies | Citizen, reviewer, worker, administrator access |
| File storage | Supabase Storage, private buckets | Original report images and repair evidence |
| Interactive map | Leaflet + OpenStreetMap tiles | Incident markers, movable location pin, map browsing |
| AI image assessment | Vision-capable model behind an application adapter | Initial hazard assessment, image similarity support, repair comparison |
| Email/delivery | Configured email provider behind a delivery adapter | Demo/test complaint delivery and notification |
| Background processing | Scheduled server-side job/worker | Retries, escalation evaluation, hotspot aggregation |
| Hosting | Next.js-compatible managed hosting + Supabase | MVP deployment |

**Important:** This is a proposed stack, not a requirement in the SRS or Specification. If the chosen host cannot run reliable scheduled jobs, use a compatible scheduler or a lightweight external automation runner. n8n may be used for optional notifications or integrations, but it should not become the authoritative incident database or contain the core workflow rules.

## 4. High-Level System Architecture

```mermaid
flowchart TB
    C[Citizen / Reporter]
    R[Reviewer / Moderator]
    W[Field Worker / Repair Submitter]
    A[Administrator]

    subgraph WEB[Mehfooz Web Application]
      UI[Presentation Layer]
      API[API / Route Handlers]
      AUTH[Authentication & Authorization]
      subgraph CORE[Business Modules]
        REP[Reporting]
        AI[AI Assessment]
        INC[Incident & Duplicate Detection]
        AUT[Authority Routing]
        COM[Complaint & Escalation]
        MAP[Map & Tracking]
        REPAIR[Repair & Verification]
        ANA[Hotspot Analytics]
        AUDIT[History & Audit]
      end
      JOB[Background Jobs / Scheduler]
    end

    DB[(Supabase PostgreSQL + PostGIS)]
    FILES[(Private Object Storage)]
    VISION[External Vision AI]
    MAIL[Email / Delivery Provider]
    TILES[OpenStreetMap Tiles]

    C --> UI
    R --> UI
    W --> UI
    A --> UI
    UI --> API
    API --> AUTH
    API --> CORE
    CORE --> DB
    REP --> FILES
    REPAIR --> FILES
    AI <--> VISION
    COM <--> MAIL
    JOB --> COM
    JOB --> ANA
    JOB --> DB
    UI --> TILES
```

### 4.1 Layer responsibilities

1. **Presentation Layer:** renders screens and collects user input. It does not decide authoritative incident status or permissions.
2. **API Layer:** validates request shape, checks session and access, invokes application services, and returns consistent responses.
3. **Business Logic Layer:** owns reporting, assessment orchestration, duplicate matching, routing, complaint, repair, escalation, analytics, and audit rules.
4. **Data Layer:** persists relational records and private evidence files.
5. **Integration Layer:** wraps AI, email, map tiles, and other external services behind adapters.
6. **Background Processing Layer:** runs retryable or scheduled tasks that should not depend on a browser request remaining open.

## 5. Application Modules and Responsibilities

| Module | Main responsibilities | Key records |
|---|---|---|
| Reporting | Accept citizen report, validate image and coordinates, preserve submission | Reports |
| AI Assessment | Call image model, normalize output, store confidence and limitations | AI assessments |
| Incident Management | Create canonical incident, maintain lifecycle and history | Incidents, incident history |
| Duplicate Detection | Find nearby active candidates; support image similarity; link reports | Reports, incidents, duplicate decisions |
| Authority Directory & Routing | Match pilot geography and hazard/asset category; flag uncertain matches; support multiple recipients | Authorities, area mappings, incident-authority links |
| Complaint Management | Generate complaint content; track draft, queued, sent, acknowledged, failed states | Complaints, delivery attempts |
| Escalation | Evaluate configured rules; record escalation attempts and results | Escalation rules, escalation events |
| Map & Tracking | Expose permitted incident summaries and status history | Incidents, public-safe views |
| Repair & Verification | Accept after-photo, compare evidence, collect citizen feedback, require reviewer decision | Repair evidence, comparisons, confirmations, review decisions |
| Hotspot Analytics | Count distinct incidents by configured time window and geographic grouping | Incidents, aggregate results |
| Identity & Access | Authenticate users and enforce role-based access | Users, roles |
| Audit & History | Record important actions, actor, timestamp, outcome, and reason | Incident history / audit events |
| Configuration | Manage pilot boundaries, thresholds, routing, escalation, emergency guidance | Configuration records |

### 5.1 Module boundary rules

- UI components must not directly update incident status in the database.
- Route handlers must remain thin; business rules belong in application services.
- AI adapter responses must be normalized before the rest of the application consumes them.
- Complaint delivery must be separate from incident status.
- Repair submission must be separate from repair approval.
- Analytics must count canonical incidents, not raw citizen submissions.
- Privileged changes must create an audit/history event.
- External provider-specific code must stay inside integration adapters.

## 6. Core End-to-End Workflows

### 6.1 Citizen report submission

1. Citizen opens the report screen and sees the safety warning.
2. Browser requests location permission. If unavailable or denied, the citizen places a pin manually.
3. Citizen selects a photo; the server validates file type, size, and processability.
4. The user reviews the photo and pin before submission.
5. API stores the image in private object storage and creates a report record.
6. Reporting service requests an AI assessment through the AI adapter.
7. Assessment is normalized and saved with model/provider metadata, confidence, result, and limitations.
8. Confidence policy determines whether the report proceeds, needs human review, or requires a clearer image.
9. Duplicate service checks nearby active incidents using configurable geography/time/status rules.
10. The system either creates a new canonical incident or attaches the report to an existing incident.
11. Authority routing identifies likely authority candidates from the configured pilot directory; uncertainty is sent to manual review.
12. Complaint service generates a structured complaint and records its delivery state.
13. Incident becomes visible in permitted map views and can be looked up by incident ID.

**Failure behaviour:** if AI is unavailable or returns unusable output, preserve the submission where possible and set a retry/manual-review state. Never treat an AI outage as evidence that the location is safe. If no authority match exists, retain the incident and flag routing review rather than guessing.

### 6.2 Duplicate report handling

- Basic matching uses incident location, configured proximity, active status, and relevant time window.
- Candidate matches should be presented or processed according to the approved confidence/review policy.
- When a duplicate is confirmed, attach the new report to the canonical incident.
- Preserve each report, image, reporter reference, timestamp, and assessment.
- Advanced image similarity is an additional signal; it must not be the sole reason to merge.
- Public map should normally show one active marker per canonical incident.
- Hotspot analytics should count distinct incident IDs, not the number of linked reports.

### 6.3 Authority routing and complaint delivery

1. Use incident coordinates and hazard/asset category to query the pilot authority directory.
2. Evaluate geographic coverage and category compatibility.
3. Assign a likely primary authority only when the match is sufficiently reliable.
4. If multiple authorities may be responsible, retain each candidate and apply configured multi-authority routing or manual review.
5. Store routing rationale and mapping source/verification details.
6. Generate complaint content from incident data.
7. Send only through a configured channel and record the provider result.
8. Maintain separate delivery state per recipient where multiple authorities are involved.

Do not display “official complaint registered” without verifiable acknowledgement. A successful email-provider submission is not proof that an authority read or officially registered the complaint. Demo/test destinations must be labelled clearly.

### 6.4 Repair submission and verification

1. Authorized repair submitter selects an incident and uploads an after-repair image.
2. Server validates the image and records submitter, time, incident link, and available location metadata.
3. Incident moves to repair-verification-pending state.
4. AI comparison may assess visible changes between before and after images.
5. Reviewer sees original evidence, repair evidence, location signals, AI comparison, citizen feedback, and history.
6. Reviewer approves, rejects, or requests more evidence.
7. Only an authorized reviewer can mark the incident verified-resolved.
8. Citizen confirmation is supporting evidence only; it cannot close the incident.
9. If credible evidence indicates the hazard remains or has returned, an authorized reviewer may reopen it while preserving the previous resolution history.

### 6.5 Escalation and hotspot analytics

- A scheduled job evaluates active escalation rules against eligible incidents.
- Each escalation event records rule, level, recipient/channel, trigger time, attempt result, and acknowledgement state where available.
- Retries must be bounded and idempotent to avoid duplicate sends.
- Hotspot jobs use canonical incidents, selected time windows, and documented grouping rules.
- Displayed analytics must say “reported incidents” or equivalent and must not imply independently verified hazard counts.

## 7. Incident Lifecycle and State Ownership

Incident state and complaint-delivery state are separate state machines.

### 7.1 Incident lifecycle

| State | Meaning | Main permitted next action |
|---|---|---|
| `NEEDS_REVIEW` | Submission requires human assessment | Reviewer accepts, rejects, or requests evidence |
| `OPEN` | Active suspected hazard | Complaint/routing action or repair evidence |
| `COMPLAINT_PENDING` | Complaint generated but not confirmed sent | Queue/send/retry |
| `COMPLAINT_SUBMITTED` | Configured channel confirms submission | Track, escalate, or accept repair evidence |
| `REPAIR_PENDING` | Repair evidence awaits review | Reviewer approves, rejects, or requests more evidence |
| `RESOLVED` | Repair verified by authorized reviewer | Remain historical or be reopened |
| `REOPENED` | Previously resolved hazard is active again | Return to active workflow |
| `REJECTED` | Report rejected through authorized review | Retain history; no active hazard marker |

The exact transitions must follow the Specification's transition table and authorization rules. Every transition must be validated server-side and recorded in history. UI colour is supplementary; every state must also have a text label.

### 7.2 Complaint delivery lifecycle

`DRAFT` → `QUEUED` → `SENDING` → `SENT` → `ACKNOWLEDGED`

Failure paths include `FAILED` and `RETRY_PENDING`. `SENT` means the configured delivery channel reported successful submission; it does not necessarily mean an authority acknowledged the complaint.

### 7.3 Map status presentation

- **Red:** unresolved/open hazard.
- **Amber:** complaint submitted or authority action pending.
- **Blue:** repair evidence submitted; verification pending.
- **Green:** repair verified and incident resolved.

Use explicit text labels and a legend. `NEEDS_REVIEW`, reopened incidents, and rejected records require clear treatment consistent with the Specification; do not infer their meaning from colour alone.

## 8. Data Architecture

### 8.1 Proposed logical entities / tables

The following is a logical data model proposal. Exact columns, constraints, indexes, and migrations should be finalized in the implementation design and database migration files.

| Table / entity | Purpose |
|---|---|
| `users` | Application profile and role reference for authenticated users |
| `incidents` | Canonical hazard record, location, current state, priority, timestamps |
| `reports` | Individual citizen submissions linked to an incident; preserves each submission |
| `ai_assessments` | Assessment attempts, normalized outcome, confidence, provider/model, limitations |
| `authorities` | Authority/contact/channel directory |
| `authority_areas` | Pilot coverage areas, boundaries, asset/hazard categories, mapping evidence |
| `incident_authorities` | One or more likely authority assignments and routing rationale per incident |
| `complaints` | Generated complaint content and lifecycle state |
| `complaint_deliveries` | Per-recipient delivery attempts, provider references, results, acknowledgements |
| `repair_evidence` | After-photo references, submitter, timestamp, location metadata |
| `repair_comparisons` | AI comparison result and limitations |
| `review_decisions` | Human approval/rejection/request-more-evidence decisions |
| `citizen_confirmations` | Citizen feedback about whether the hazard appears repaired |
| `escalation_rules` | Configurable triggers, targets, limits, and retry policy |
| `escalation_events` | Individual escalation evaluations and attempts |
| `incident_history` | Append-only lifecycle, routing, review, complaint, and escalation events |

### 8.2 Key relationships

```mermaid
erDiagram
    INCIDENTS ||--o{ REPORTS : contains
    REPORTS ||--o{ AI_ASSESSMENTS : assessed_by
    INCIDENTS ||--o{ INCIDENT_AUTHORITIES : routed_to
    AUTHORITIES ||--o{ INCIDENT_AUTHORITIES : assigned
    INCIDENTS ||--o{ COMPLAINTS : has
    COMPLAINTS ||--o{ COMPLAINT_DELIVERIES : delivery_attempts
    INCIDENTS ||--o{ REPAIR_EVIDENCE : receives
    REPAIR_EVIDENCE ||--o{ REPAIR_COMPARISONS : compared
    INCIDENTS ||--o{ REVIEW_DECISIONS : reviewed
    INCIDENTS ||--o{ CITIZEN_CONFIRMATIONS : receives
    INCIDENTS ||--o{ ESCALATION_EVENTS : escalated
    INCIDENTS ||--o{ INCIDENT_HISTORY : records
    AUTHORITIES ||--o{ AUTHORITY_AREAS : covers
```

### 8.3 Data design principles

- **Report is not incident:** one incident may contain many reports.
- **Evidence is retained:** merging reports must not discard the additional report or its image.
- **Separate concerns:** complaint delivery, repair evidence, review decision, and incident state are distinct records.
- **Traceability:** state changes and privileged actions are recorded with actor/system, timestamp, outcome, and reason.
- **Private evidence:** store images in private buckets and expose them through authorized access or short-lived signed URLs.
- **Public-safe projection:** public map endpoints return only fields approved for public display.
- **Geospatial indexing:** use a spatial index for pilot-area and proximity queries if PostGIS is enabled.
- **Idempotency:** report retries, delivery attempts, and scheduled jobs should not create duplicate side effects.

## 9. API / Application Interface Design

The API is organized by business capability. The routes below are illustrative proposed endpoints, not a finalized contract. Request/response schemas, authentication requirements, and error codes must be specified before implementation.

| Capability | Example endpoint | Access |
|---|---|---|
| Submit report | `POST /api/reports` | Citizen |
| Get report/incident status | `GET /api/incidents/{incidentId}` | Public-safe / authorized fields |
| List map incidents | `GET /api/incidents/map` | Public-safe |
| Reviewer queue | `GET /api/reviewer/queue` | Reviewer |
| Reviewer decision | `POST /api/incidents/{id}/review` | Reviewer |
| Authority directory | `GET /api/admin/authorities` | Admin / permitted reviewer |
| Update routing | `POST /api/incidents/{id}/routing` | Reviewer/Admin |
| Generate complaint | `POST /api/incidents/{id}/complaints` | Authorized operator/system |
| Submit repair evidence | `POST /api/incidents/{id}/repair-evidence` | Authorized repair submitter |
| AI comparison result | Internal service operation | Server only |
| Citizen confirmation | `POST /api/incidents/{id}/confirmations` | Eligible citizen |
| Reopen incident | `POST /api/incidents/{id}/reopen` | Reviewer |
| Hotspot analytics | `GET /api/analytics/hotspots` | Admin / permitted role |
| Configuration | `GET/PUT /api/admin/configuration` | Admin |

### 9.1 API design rules

- Validate input on the server, even when the frontend validates it.
- Check identity and role on every privileged operation.
- Never trust a client-supplied role, incident state, AI confidence, or authority assignment.
- Use consistent error responses and explicit pending/failed states.
- Use idempotency keys or equivalent duplicate-submit protection for operations that may be retried.
- Keep provider API keys and service credentials server-side.
- Return only public-safe fields from public endpoints.

## 10. External Integration Architecture

### 10.1 AI adapter

Define an internal interface with operations such as:
- `assessHazardImage(imageReference, context)`
- `compareRepairImages(beforeReference, afterReference, context)`
- `comparePotentialDuplicateImages(imageA, imageB, context)`

The adapter should normalize provider-specific responses into application outcomes. Persist provider/model name, request time, normalized result, confidence if provided, limitations, and failure information. Do not let provider-specific JSON leak into domain logic.

### 10.2 Storage adapter

- Store original report and repair images in private storage.
- Keep storage object references in the database, not raw image bytes.
- Validate MIME type and file signature/decodability server-side.
- Apply upload size limits from the approved Specification.
- Restrict access by role and incident permission.
- Avoid exposing permanent public object URLs for sensitive evidence.

### 10.3 Complaint delivery adapter

- Support the configured email/test channel through a provider-neutral interface.
- Record recipient, channel, attempt time, result, provider reference, and acknowledgement if available.
- Distinguish generated, queued, sent, failed, and acknowledged.
- Make retries bounded and safe against duplicate sends.
- Clearly label demo/test destinations.

### 10.4 Mapping integration

Leaflet provides the interactive map interface and OpenStreetMap provides map tiles subject to its usage policy. Geocoding or reverse geocoding, if needed, should be isolated behind an adapter and must respect provider terms and rate limits. Map tile availability must not prevent a citizen from submitting a report with valid coordinates.

## 11. Security, Privacy, and Safety Architecture

### 11.1 Authentication and authorization

- Citizens can submit reports, view permitted incident status, and provide eligible repair feedback.
- Reviewers can inspect flagged submissions and repair evidence, make review decisions, and reopen incidents.
- Repair submitters can submit evidence but cannot approve their own submission unless separately granted the reviewer role and the policy explicitly permits it.
- Administrators manage users, roles, pilot-area authority data, and critical configuration.
- All privileged actions are checked server-side; hiding a button is not authorization.

### 11.2 Data protection

- Reporter contact details and internal reviewer notes are not exposed on public map/detail endpoints.
- Store evidence in private storage with role-checked access.
- Keep secrets in environment variables/managed secret storage.
- Use HTTPS in deployed environments.
- Apply database row-level security or equivalent server-enforced access controls.
- Log security-relevant actions without unnecessarily copying sensitive personal data into logs.
- Define retention and deletion policy before production use; the MVP must not invent a retention period that has not been approved.

### 11.3 Upload and AI safety

- Validate uploads server-side and reject malformed files.
- Treat uploaded images and AI model outputs as untrusted inputs.
- Use structured output validation for AI responses.
- AI must not independently declare a real-world hazard safe, approve a repair, or close an incident.
- AI or map provider outage must not silently erase a report or falsely mark a hazard safe.
- Show the reporting safety instruction: **Do not approach, touch, or attempt to cover an open manhole. Report it from a safe distance.**
- Emergency information must use verified contacts and must not imply that Mehfooz dispatches emergency services unless an official integration exists.

## 12. Reliability, Failure Handling, and Observability

| Failure / condition | Required architectural response |
|---|---|
| GPS permission denied | Offer manual pin placement; require valid location before final routing |
| Map tiles unavailable | Preserve coordinates and allow a non-map/manual fallback where specified |
| AI timeout / invalid output | Save submission where possible; mark retry/manual review; never infer safe |
| Storage upload failure | Do not create a false success; return clear error or pending retry |
| Duplicate service unavailable | Preserve report and use a safe pending/manual path |
| No authority match | Flag routing review; do not guess |
| Complaint delivery failure | Record `FAILED` / `RETRY_PENDING`; expose actual delivery state |
| Partial multi-authority delivery | Show each recipient's result separately |
| Scheduler/job retry | Use idempotency and bounded attempts |
| AI repair comparison inconclusive | Keep human review pending |
| Unauthorized state change | Reject request and record security-relevant event |
| Database unavailable | Fail safely; do not claim report or status update succeeded |

### 12.1 Observability

For the MVP, maintain structured application logs and operational records for:
- report creation and processing stage;
- AI request outcome and latency;
- duplicate candidate and merge decisions;
- authority routing result and rationale;
- complaint and escalation attempts;
- repair evidence and reviewer decisions;
- scheduled job execution and failures.

Avoid logging raw private images, secrets, or unnecessary reporter contact data. A production monitoring and alerting stack is future scope unless separately approved.

## 13. Deployment Architecture

### 13.1 Recommended MVP deployment

```mermaid
flowchart TB
    B[User Browser]
    HOST[Managed Next.js Hosting]
    SUPA[Supabase Project]
    PG[(PostgreSQL + PostGIS)]
    AUTH[Supabase Auth]
    STORE[Private Storage]
    SCHED[Scheduled Worker / Job Runner]
    AI[Vision AI Provider]
    EMAIL[Email Provider]

    B --> HOST
    HOST --> AUTH
    HOST --> PG
    HOST --> STORE
    HOST --> AI
    HOST --> EMAIL
    SCHED --> PG
    SCHED --> EMAIL
    SCHED --> AI
```

- Deploy the web application as one unit.
- Use a managed Supabase project for database, authentication, and storage.
- Run scheduled jobs through a compatible scheduler/worker.
- Configure AI and email providers through server-side environment variables.
- Use separate development and demonstration environments where feasible.
- Apply database migrations in version control; do not make undocumented production schema edits.

### 13.2 Environments and configuration

Maintain environment-specific configuration for:
- database and storage credentials;
- AI provider credentials/model;
- email provider credentials and demo recipient;
- map tile/geocoding configuration;
- pilot-area boundaries and authority directory;
- AI confidence bands;
- duplicate matching parameters;
- escalation thresholds and retry limits;
- emergency contact text.

Configuration values must be validated and changes to critical routing/escalation settings should be audited. Numeric defaults from the Specification remain proposed until approved.

## 14. Performance and Scalability Approach

The MVP should optimize for reliable demonstration and a limited pilot dataset, not city-wide throughput.

- Paginate reviewer queues and incident history.
- Index incident status, timestamps, and geospatial coordinates.
- Store images in object storage rather than the relational database.
- Run AI calls and scheduled analytics outside long-running browser requests where practical.
- Cache only non-sensitive, safe-to-cache map summaries if needed.
- Keep map queries bounded to the pilot area and requested filters.
- Measure actual performance before claiming targets.
- Avoid premature microservices, Kubernetes, or complex distributed infrastructure.

## 15. Architecture-to-Requirement Traceability

| Requirement area | Architecture elements |
|---|---|
| FR-01–FR-06: photo and location reporting | Reporting module, upload validation, private storage, browser geolocation, map pin |
| FR-07–FR-11: AI assessment and confidence | AI adapter, assessment records, configurable policy, manual-review fallback |
| FR-12–FR-16: incidents, duplicates, history | Incident module, duplicate service, report-to-incident relationship, audit history |
| FR-17–FR-24: authority, complaints, escalation | Authority directory, routing module, complaint adapter, scheduler, delivery records |
| FR-25–FR-29: map and tracking | Map/tracking module, public-safe API, incident status projection |
| FR-30–FR-36: repair and confirmation | Repair evidence, AI comparison adapter, reviewer decision service, citizen feedback |
| FR-37–FR-39: hotspots | Analytics module, scheduled aggregation, distinct incident counting |
| Safety and role constraints | Presentation guidance, RBAC, server-side authorization, private evidence access |
| NFR modularity/configurability | Modular monolith, adapters, configuration records |
| NFR privacy/reliability | Private storage, access policies, failure states, audit trail |

## 16. Key Architecture Decisions

| ID | Decision | Rationale | Status |
|---|---|---|---|
| ADR-01 | Use a modular monolith | Best balance of clear modules and hackathon simplicity | Proposed |
| ADR-02 | Use Next.js + TypeScript | One application for UI and server-side API | Proposed |
| ADR-03 | Use Supabase PostgreSQL | Managed relational persistence and transactions | Proposed |
| ADR-04 | Use PostGIS for geographic queries | Supports proximity and pilot-area mapping | Proposed; availability to confirm |
| ADR-05 | Keep evidence in private object storage | Separates image files from relational data | Proposed |
| ADR-06 | Use provider-neutral AI adapter | Avoids coupling domain logic to one model vendor | Proposed |
| ADR-07 | Require human approval for resolution | Prevents AI-only false closure | Required by product behaviour |
| ADR-08 | Separate incident and complaint states | Prevents delivery status from being confused with hazard status | Required by specification |
| ADR-09 | Use scheduled background processing | Supports escalation, retries, and analytics | Proposed |
| ADR-10 | Keep authority routing pilot-scoped | Avoids unsupported Karachi-wide responsibility claims | Required by requirements |

## 17. Open Decisions Before Implementation

The following must be confirmed rather than silently assumed:

1. Exact pilot neighbourhood(s) and geographic boundaries.
2. Verified authority list, asset categories, reporting channels, and mapping evidence for the pilot.
3. Final AI provider/model, test image set, and approved confidence thresholds.
4. Final supported image formats, upload size, and evidence access policy.
5. Basic duplicate radius/time window and advanced image-similarity approach/threshold.
6. Complaint delivery provider, demo recipient, and what constitutes channel-level acknowledgement.
7. Escalation threshold, recipients, retry interval, maximum attempts, and escalation levels.
8. Role-level visibility rules for reporter details and evidence.
9. Eligibility policy for citizen repair confirmation.
10. Hotspot time windows and geographic clustering method.
11. Data retention and deletion policy.
12. Hosting choice, scheduled-job mechanism, environment setup, and actual performance targets.
13. Whether PostGIS is available and enabled in the selected database plan.

Suggested values appearing in the Specification—such as a 30 m basic duplicate radius, 30-day lookback, 0.80/0.50 AI confidence bands, 50 m repair-location flag, 24-hour escalation trigger, or 7/30/90-day hotspot windows—must remain labelled **proposed defaults requiring approval** until validated and accepted.

## 18. Implementation and SDD Alignment

This architecture is the output of SDD Stage 3: Design Architecture. It is not the implementation task list.

The next stage is **Create Implementation Plan**. The plan should decompose this architecture and the approved specification into ordered, testable tasks, with dependencies and acceptance checks.

Recommended build sequence:
1. Project foundation, environment, database migrations, authentication, and roles.
2. Citizen reporting, image storage, GPS/manual pin, and validation.
3. AI assessment adapter and confidence/manual-review flow.
4. Incident creation, duplicate detection, and audit history.
5. Authority directory, routing review, complaint generation, and delivery-state tracking.
6. Live map, incident details, and status lookup.
7. Repair evidence, AI comparison, reviewer approval, citizen confirmation, and reopening.
8. Escalation scheduler, multi-authority routing, advanced image similarity, and hotspot analytics.
9. Security review, end-to-end testing, failure-path validation, and demonstration preparation.

This sequence is a planning recommendation only; detailed task ownership, estimates, and dependencies belong in the Implementation Plan.

---

**End of Architecture Document**

*Mehfooz — Detect Early. Report Instantly. Verify Resolution.*
