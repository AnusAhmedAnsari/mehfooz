# Mehfooz --- MVP Software Specification Document

**Document type:** Software Specification (Detailed Functional &
Behavioural Specification)\
**Product:** Mehfooz --- AI-Powered Public Hazard Detection & Resolution
Network\
**Source baseline:** Mehfooz MVP Software Requirements Document v1.0\
**Specification version:** 1.0\
**Status:** Draft for review and approval\
**Initial deployment area:** Selected pilot area(s), Karachi, Pakistan\
**Development approach:** Spec-Driven Development (SDD)

------------------------------------------------------------------------

## Document Purpose and Specification Boundary

This document translates the approved-intent requirements in the Mehfooz
Requirements Document into detailed, testable system behaviour. It
defines workflows, inputs, outputs, validation, decision rules, status
transitions, permissions, exception handling, and observable results.

This document specifies **how the product is expected to behave from the
user's and system's perspective**. It does not lock the technology
stack, database schema, deployment topology, UI visual design, or
implementation task sequence. Those belong to the Architecture and
Implementation Plan stages.

### Source of truth and change discipline

-   The attached Requirements Document v1.0 is the parent baseline.
-   Requirement IDs FR-01 through FR-42, BR-01 through BR-10, NFR-01
    through NFR-25, and AC-01 through AC-22 are retained for
    traceability.
-   If this document appears to conflict with the requirements baseline,
    the conflict must be raised and resolved before implementation; this
    document must not silently override an approved requirement.
-   Proposed numeric values and operational defaults are explicitly
    labelled **Proposed default --- approval required**.
-   All 18 agreed MVP capabilities remain in scope: 12 Phase 1
    capabilities and 6 Phase 2 capabilities.

## 1. Product Behaviour Summary

Mehfooz provides a traceable workflow for reporting suspected open or
dangerous manholes, assessing submitted evidence, mapping incidents to
likely authorities in a limited pilot area, tracking complaint activity,
and verifying repair evidence.

### 1.1 End-to-end primary workflow

1.  Citizen opens the report flow and sees the safety warning.
2.  Citizen selects or captures a hazard photograph.
3.  System validates the image file.
4.  System obtains GPS coordinates where permitted, or asks the citizen
    to place a map pin manually.
5.  Citizen reviews the image and location, then submits.
6.  AI assesses the image and returns a classification and confidence
    where available.
7.  System applies confidence handling: proceed, request a clearer
    image, or queue for human review.
8.  System checks for an existing active incident at the same or nearby
    location.
9.  System creates a new incident or attaches the report to an existing
    incident.
10. System maps the incident to one or more likely authorities using the
    configured pilot directory.
11. System generates a structured complaint and records whether it is
    draft/generated, sent, or acknowledged.
12. Incident appears on the map with a status marker and can be tracked
    by incident ID.
13. Authorized repair submitter adds after-repair evidence.
14. AI may compare before/after evidence as decision support.
15. Authorized reviewer approves, rejects, or requests more evidence.
16. Only an authorized reviewer approval can move an incident to
    verified resolved.
17. Citizen confirmation is recorded as supporting feedback and does not
    independently close the incident.
18. Escalation and hotspot analysis operate on the incident records and
    their histories.

### 1.2 System actors

  -----------------------------------------------------------------------
  Actor                               Permissions and responsibilities
  ----------------------------------- -----------------------------------
  Citizen / Reporter                  Create reports, provide location,
                                      view public incident information,
                                      submit eligible repair feedback

  Field Worker / Repair Submitter     Submit repair evidence for an
                                      existing incident; cannot approve
                                      their own evidence solely by being
                                      the submitter

  Reviewer / Moderator                Review uncertain reports, review
                                      repair evidence,
                                      approve/reject/request evidence,
                                      reopen incidents

  Administrator                       Manage pilot authority data,
                                      reporting channels, user roles,
                                      confidence bands, duplicate
                                      settings, escalation rules and
                                      operational configuration

  System                              Validate data, assess images
                                      through AI, match duplicates, route
                                      incidents, generate complaints,
                                      record events and calculate
                                      hotspots
  -----------------------------------------------------------------------

### 1.3 Permission principles

-   Public reporting must not require administrator or reviewer
    privileges.
-   Privileged actions must require an authenticated, authorized role.
-   A repair submitter cannot approve the same repair submission unless
    separately authorized as a reviewer and the approval policy
    explicitly permits it. **Recommended policy:** disallow
    self-approval.
-   Public incident views must not expose private reporter contact
    information.
-   Every privileged decision and important status change must be
    attributable to an actor and timestamp.

## 2. Shared Data and Validation Conventions

The exact database design is deferred to Architecture. The following
logical fields define the information exchanged by workflows.

### 2.1 Common data formats

  -----------------------------------------------------------------------
  Data                                Required representation / rule
  ----------------------------------- -----------------------------------
  Incident ID                         Unique, human-readable identifier;
                                      exact format to be chosen in
                                      Architecture

  Report ID                           Unique identifier for each citizen
                                      submission, including reports
                                      merged into an existing incident

  Coordinates                         Latitude and longitude in decimal
                                      degrees; valid latitude -90 to 90
                                      and longitude -180 to 180

  Timestamp                           Stored in a consistent
                                      machine-readable timestamp format;
                                      displayed in the user's local time
                                      zone where appropriate

  Image                               Stored as a protected file/object
                                      reference, not embedded as raw
                                      image data in public incident
                                      records

  Status                              Controlled value from the incident
                                      and complaint state definitions in
                                      this document

  Confidence                          Numeric value in the AI provider's
                                      documented range, normalized before
                                      threshold comparison if necessary

  Actor                               User or system identity responsible
                                      for an event

  Audit event                         Actor, event type, target record,
                                      timestamp, outcome, and relevant
                                      before/after state
  -----------------------------------------------------------------------

### 2.2 Image upload validation

The system shall validate an image before treating it as an accepted
report attachment.

**Required checks** - File is present. - File content is a supported
image type; file extension alone is not sufficient. - File can be
decoded/read. - File size is within the configured maximum. - Image
dimensions are within configured processing limits. - Upload is
associated with the current report operation. - The upload is stored
successfully before the system reports it as complete.

**Proposed default --- approval required** - Accepted formats: JPEG/JPG,
PNG, and WebP. - Maximum image size: 10 MB per image. - Minimum usable
dimensions: 320 × 320 pixels. - One primary hazard image required; allow
up to three supporting images if implementation capacity permits.

If validation fails, show a specific message and allow the citizen to
select another image. Do not create an accepted incident using an
invalid or inaccessible image.

### 2.3 Location validation

-   Coordinates must be numeric and within valid geographic ranges.
-   The user must be able to see the selected location on a map before
    final submission.
-   If GPS permission is denied, unavailable, or times out, the user
    must be offered manual pin placement.
-   If no valid location is supplied, the report may be saved as
    incomplete only if that workflow is implemented; it must not be
    automatically routed.
-   The system must not assume image EXIF metadata contains location
    information.

**Proposed default --- approval required:** use a 15-second GPS
acquisition timeout, then offer manual pin placement. This is a
user-experience default, not a requirement that every device must return
a fix within that time.

## 3. Detailed Functional Specifications

Each subsection below defines the detailed behaviour associated with one
or more source requirement IDs.

### 3.1 Citizen report creation and submission

**Traceability:** FR-01, FR-02, FR-03, FR-04, FR-05, FR-06, FR-40, BR-01

#### 3.1.1 Entry conditions

-   Citizen has opened the report form.
-   Safety warning is visible before or during the reporting flow.
-   No privileged account is required merely to submit a public hazard
    report, unless the eventual authentication design establishes a
    justified anti-abuse control.

#### 3.1.2 Main flow

1.  Citizen chooses an image from the device or captures one using the
    device camera where browser support permits.
2.  System validates file type, size, readability, and dimensions.
3.  If valid, system displays an image preview.
4.  System requests location permission with a short explanation that
    location is used to place the hazard on the map and identify the
    likely authority.
5.  If coordinates are returned, system places a marker on the map.
6.  Citizen may move the marker to correct the location.
7.  If GPS is denied or unavailable, system asks the citizen to place
    the marker manually.
8.  System validates the final coordinates.
9.  System displays a review screen containing the selected image and
    map location.
10. Citizen confirms submission.
11. System creates a report submission record and starts AI assessment.

#### 3.1.3 Inputs

  -----------------------------------------------------------------------
  Input                   Required?               Validation
  ----------------------- ----------------------- -----------------------
  Hazard image            Yes                     Supported, readable
                                                  image within configured
                                                  limits

  Latitude                Yes for routing         Valid decimal
                                                  coordinate

  Longitude               Yes for routing         Valid decimal
                                                  coordinate

  Reporter                Not defined as          Collect only if the
  identity/contact        mandatory by            approved product flow
                          requirements            needs it; apply privacy
                                                  controls

  Optional description    Optional                Length and content
                                                  limits to be defined in
                                                  UI/API specification
  -----------------------------------------------------------------------

#### 3.1.4 Outputs

-   Upload result.
-   Location acquisition result and selected coordinates.
-   Report submission identifier.
-   Submission state: processing, needs more information, or failed.
-   Clear user-facing confirmation that the report was received for
    processing; this is not confirmation of official authority
    registration.

#### 3.1.5 Alternate and exception flows

-   **Unsupported file:** reject the file, explain supported formats,
    keep the form available for retry.
-   **File too large:** reject and display the configured size limit.
-   **Image cannot be decoded:** reject; do not send to AI.
-   **GPS denied:** continue to manual map-pin placement.
-   **GPS timeout/unavailable:** continue to manual map-pin placement.
-   **Invalid manual coordinates:** prevent submission and ask for a
    valid map location.
-   **User cancels:** do not create a submitted report; temporary upload
    cleanup is governed by storage policy.
-   **Submission request times out:** show an uncertain/pending state
    and provide a safe retry path that does not create duplicate reports
    on repeated submission.

#### 3.1.6 Completion criteria

A report is considered submitted to Mehfooz only when the system has
recorded the report submission and its evidence/location references. It
is not considered officially lodged with an authority at this stage.

### 3.2 AI image assessment and confidence handling

**Traceability:** FR-07, FR-08, FR-09, FR-10, FR-11, BR-02

#### 3.2.1 Assessment objective

AI assesses whether the image appears to show: - an open or uncovered
manhole; - a damaged or unsafe manhole/cover area; - an unclear or
ambiguous manhole-related scene; or - an image that does not
sufficiently support a manhole hazard report.

The AI output is advisory and must not be presented as a definitive
real-world safety determination.

#### 3.2.2 Required logical output

The AI assessment adapter shall produce a normalized result with:

  -----------------------------------------------------------------------
  Field                               Meaning
  ----------------------------------- -----------------------------------
  `classification`                    `likely_hazard`, `uncertain`, or
                                      `unlikely`

  `confidence`                        Numeric confidence if provided and
                                      interpretable

  `reason`                            Short explanation of visible cues
                                      or uncertainty

  `detected_condition`                Optional normalized condition such
                                      as open manhole, damaged cover,
                                      unclear opening, or unrelated image

  `service_status`                    `success`, `timeout`,
                                      `unavailable`, or
                                      `invalid_response`

  `assessed_at`                       Assessment timestamp

  `model_reference`                   Model/service identifier where
                                      available
  -----------------------------------------------------------------------

The exact external provider response must be normalized before the rest
of the application consumes it. Provider-specific response formats must
not leak into incident workflow logic.

#### 3.2.3 Confidence bands

The system shall use configurable confidence bands. The thresholds below
are **proposed defaults requiring approval and validation with a
representative image set**.

  ------------------------------------------------------------------------
  Band                              Proposed default System behaviour
  --------------------- ---------------------------- ---------------------
  High                                    0.80--1.00 Mark AI result as
                                                     likely hazard and
                                                     allow report to
                                                     proceed to normal
                                                     review/submission
                                                     workflow

  Medium                                  0.50--0.79 Mark as needs human
                                                     review; do not
                                                     silently reject

  Low                                     Below 0.50 Ask for a clearer
                                                     image; allow manual
                                                     review if the user
                                                     cannot retake
  ------------------------------------------------------------------------

These values must only be used if the selected model's confidence output
is calibrated and comparable. If the model does not provide a reliable
numeric confidence, use classification plus a conservative manual-review
path instead of inventing a score.

#### 3.2.4 Decision behaviour

-   `likely_hazard` + high confidence: continue to duplicate checking
    and incident processing; retain AI result.
-   `uncertain` or medium confidence: create/retain a report in
    `needs_review`; make it available to an authorized reviewer.
-   `unlikely` or low confidence: ask for another image. If a
    replacement cannot be provided, permit manual review according to
    product policy.
-   AI result must never directly set an incident to verified resolved.
-   AI result must never be worded as "safe" or "no danger" solely
    because a model did not detect a hazard.

#### 3.2.5 AI failure handling

If the AI service times out, is unavailable, or returns malformed
output: 1. Preserve the report and uploaded image where possible. 2. Set
AI assessment service status to failed/pending. 3. Mark the report for
retry or manual review. 4. Show the citizen a truthful processing
message. 5. Do not classify the image as `unlikely` merely because the
service failed. 6. Record the failure for diagnostics.

**Proposed default --- approval required:** one automatic retry for
transient failures, followed by manual review. Retry count and delay
must be configurable.

#### 3.2.6 Human review

Reviewer can: - accept the report for incident processing; - reject it
with a reason; - request a clearer image or more information.

A reviewer decision must record reviewer identity, timestamp, decision,
and reason. Rejection must not erase the original report or its audit
history.

### 3.3 Duplicate detection and report merging

**Traceability:** FR-12, FR-13, FR-14, FR-15, FR-16, BR-04

#### 3.3.1 Basic duplicate detection

Before creating a new active incident, the system shall search for
active incidents: - within a configurable geographic radius; - within a
configurable time/status window; and - in a compatible hazard category.

**Proposed default --- approval required:** begin with a 30-metre radius
and consider incidents in active states only. The time window should be
configurable; for the hackathon, a 30-day lookback is a suggested
starting point. These values must be tested against the chosen pilot
area and map accuracy.

#### 3.3.2 Candidate matching

The system shall: 1. Query candidate active incidents near the submitted
coordinates. 2. Exclude incidents outside the configured matching window
or incompatible categories. 3. Calculate geographic distance. 4. Where
available, compare image similarity as additional evidence. 5. Return
one of: likely duplicate, possible duplicate, or no likely duplicate.

#### 3.3.3 Advanced image similarity

Image similarity must be used in combination with location and incident
metadata. Similar-looking manholes in different streets must not be
merged solely because the images look alike.

**Proposed decision policy --- approval required** - Strong location
match + compatible category + strong image similarity: likely
duplicate. - Strong location match but inconclusive image similarity:
possible duplicate; reviewer/system policy decides whether to link
automatically. - Weak location match even with similar image: do not
auto-merge; show as a candidate for review. - No candidate: create a new
incident.

The numeric similarity threshold depends on the selected model/algorithm
and must be established through test data, not guessed in advance.

#### 3.3.4 Merge behaviour

When a report is linked to an existing incident: - retain the new report
as a separate report record; - link it to the existing incident; -
preserve its image and submission timestamp; - increment the incident's
report/confirmation count; - add an incident-history event; - do not
create a second active incident marker for the same hazard; - do not
overwrite the original incident evidence.

#### 3.3.5 Duplicate conflict handling

If multiple candidates are equally plausible, mark the report for human
review. Do not merge into an arbitrary incident.

### 3.4 Incident record creation and lifecycle

**Traceability:** FR-12, FR-16, FR-25, FR-26, FR-28, FR-29

#### 3.4.1 Incident creation

Create a new incident when: - required image and location validation has
passed; - AI processing has completed or a permitted manual-review path
has been selected; and - duplicate checking has found no incident to
which the report should be linked.

The incident shall receive a unique ID and contain references to the
original report, evidence, coordinates, assessment, creation time,
status, and priority.

#### 3.4.2 Incident status definitions

  ------------------------------------------------------------------------------------
  Status code             Display label     Meaning                  Map treatment
  ----------------------- ----------------- ------------------------ -----------------
  `NEEDS_REVIEW`          Needs review      AI or report details     Red/review
                                            require a human decision styling plus text

  `OPEN`                  Open / unresolved Suspected hazard         Red
                                            accepted into active     
                                            incident workflow        

  `COMPLAINT_PENDING`     Complaint pending Complaint prepared but   Amber
                                            not yet confirmed sent   

  `COMPLAINT_SUBMITTED`   Complaint         Configured channel       Amber
                          submitted         confirms submission      
                                            attempt/success          
                                            according to channel     
                                            semantics                

  `REPAIR_PENDING`        Repair            Repair evidence          Blue
                          verification      submitted; reviewer      
                          pending           decision pending         

  `RESOLVED`              Verified resolved Authorized reviewer      Green
                                            approved repair evidence 

  `REOPENED`              Reopened          Previously resolved      Red
                                            incident has credible    
                                            evidence of              
                                            continuing/reappearing   
                                            hazard                   

  `REJECTED`              Report rejected   Reviewer rejected the    Not shown as an
                                            report as invalid/out of active hazard;
                                            scope                    retained in
                                                                     restricted
                                                                     history
  ------------------------------------------------------------------------------------

A complaint's delivery/acknowledgement status is separate from the
incident's hazard status. A complaint can be submitted while the
incident remains open.

#### 3.4.3 Permitted status transitions

  -------------------------------------------------------------------------------------
  Current status          Event / condition  Next status             Who/what may
                                                                     trigger
  ----------------------- ------------------ ----------------------- ------------------
  New submission          AI high-confidence `OPEN`                  System
                          likely hazard                              

  New submission          AI                 `NEEDS_REVIEW`          System
                          uncertain/medium                           
                          confidence                                 

  New submission          AI low confidence  Remain in report review System
                          / retake requested flow                    

  `NEEDS_REVIEW`          Reviewer accepts   `OPEN`                  Reviewer

  `NEEDS_REVIEW`          Reviewer rejects   `REJECTED`              Reviewer

  `NEEDS_REVIEW`          Reviewer requests  Remain `NEEDS_REVIEW`   Reviewer
                          evidence                                   

  `OPEN`                  Complaint          `COMPLAINT_PENDING`     System/operator
                          generated, not                             
                          sent                                       

  `COMPLAINT_PENDING`     Channel confirms   `COMPLAINT_SUBMITTED`   System
                          successful                                 
                          submission                                 

  `COMPLAINT_SUBMITTED`   Repair evidence    `REPAIR_PENDING`        Authorized
                          submitted                                  submitter/system

  `OPEN`                  Repair evidence    `REPAIR_PENDING`        Authorized
                          submitted before                           submitter/system
                          complaint                                  
                          completion                                 

  `REPAIR_PENDING`        Reviewer approves  `RESOLVED`              Reviewer only
                          evidence                                   

  `REPAIR_PENDING`        Reviewer rejects   `OPEN` or remain        Reviewer
                          or requests more   `REPAIR_PENDING` with   
                          evidence           action-needed flag      

  `RESOLVED`              Credible new       `REOPENED`              Reviewer
                          hazard evidence                            
                          accepted                                   

  `REOPENED`              Re-enters active   `OPEN` or complaint     Reviewer/system
                          complaint workflow state                   according to
                                                                     workflow
  -------------------------------------------------------------------------------------

The exact transition implementation must prevent unauthorized or invalid
transitions. Every transition must be recorded in incident history.

#### 3.4.4 Status display rules

-   Always show a text status label; colour is supplemental.
-   Map colour reflects incident workflow status, not AI confidence.
-   Resolved incidents remain accessible in history.
-   Reopened incidents return to the active hazard layer.
-   `NEEDS_REVIEW` must be visually distinguishable from ordinary
    accepted open incidents, even if both use red-family styling.

### 3.5 Authority directory and routing

**Traceability:** FR-17, FR-18, FR-19, FR-20, BR-05, BR-10

#### 3.5.1 Authority directory data

Each configured routing entry should include: - authority identifier and
display name; - covered geographic boundary or area identifier; -
hazard/asset category; - reporting channel type and destination; -
contact/channel verification date; - source or notes supporting the
mapping; - active/inactive state; - confidence or review state of the
mapping; - escalation target, if configured.

#### 3.5.2 Routing procedure

1.  Read the incident's confirmed coordinates and hazard category.
2.  Find pilot-area entries whose geographic coverage contains the point
    or otherwise matches the configured area.
3.  Filter entries by compatible asset/hazard category.
4.  Evaluate whether one authority is a sufficiently reliable match.
5.  If exactly one reliable match exists, assign it as the primary
    likely authority.
6.  If multiple authorities may be responsible, retain all plausible
    candidates and mark routing for review or multi-authority handling.
7.  If no match exists, mark `ROUTING_REVIEW_REQUIRED`.
8.  Store the matching rule, selected authority/authorities, and
    rationale.

#### 3.5.3 Routing certainty

The interface must use "likely responsible authority" or equivalent
wording unless responsibility has been independently confirmed. A
geographic match is not proof of legal asset ownership.

#### 3.5.4 Multiple-authority routing

Where configured: - create a separate recipient/routing record for each
authority; - generate a recipient-appropriate complaint; - record send
status and acknowledgement separately for each recipient; - show partial
success if one recipient succeeds and another fails; - do not mark the
whole routing operation successful merely because one recipient was
contacted.

#### 3.5.5 Manual routing review

An authorized reviewer/administrator can: - select the appropriate
authority from the pilot directory; - select multiple authorities where
justified; - leave the incident unassigned pending more information; -
record a reason for the routing decision.

The pilot directory must clearly disclose its geographic coverage
limitations.

### 3.6 Complaint generation, submission, and acknowledgement

**Traceability:** FR-21, FR-22, FR-23, FR-24, BR-06, BR-07

#### 3.6.1 Complaint content

A generated complaint shall contain: - subject line; - incident ID; -
concise description of the reported hazard; - report date and time; -
coordinates and map location reference; - image evidence reference or
permitted attachment; - AI assessment summary, clearly labelled as
AI-assisted; - urgency/priority; - likely responsible authority; -
reporter contact details only where necessary and authorized; - a clear
request for inspection/repair; - a statement that the information is a
citizen report, not an independently verified finding, where
appropriate.

**Suggested subject:** "Immediate Attention Required ---
Uncovered/Dangerous Manhole --- \[Incident ID\]"

#### 3.6.2 Complaint states

Complaint delivery state shall be separate from incident state.

  -----------------------------------------------------------------------
  Complaint state                     Meaning
  ----------------------------------- -----------------------------------
  `DRAFT`                             Complaint content generated but not
                                      sent

  `QUEUED`                            Approved for sending and waiting
                                      for delivery attempt

  `SENDING`                           Delivery attempt is in progress

  `SENT`                              Configured delivery channel reports
                                      successful submission

  `ACKNOWLEDGED`                      Receiving authority returned a
                                      verifiable acknowledgement

  `FAILED`                            Delivery attempt failed

  `RETRY_PENDING`                     Failed transient attempt is
                                      eligible for retry
  -----------------------------------------------------------------------

The meaning of `SENT` depends on the channel. For email, successful
provider acceptance is not proof that a government office read or
registered the complaint.

#### 3.6.3 Sending behaviour

1.  Generate complaint from incident data.
2.  Show preview to authorized operator or apply the approved
    automatic-send rule.
3.  Validate recipient/channel configuration.
4.  Submit through the configured channel.
5.  Record attempt time, recipient, channel, result, and provider
    reference where available.
6.  Update complaint state only after receiving the channel result.
7.  If delivery fails, show failure and provide retry/manual handling.

If no official integration exists, the destination must be labelled as a
demo/test destination. The interface must not claim official complaint
registration.

### 3.7 Automatic escalation

**Traceability:** FR-23, FR-24, BR-07

#### 3.7.1 Escalation rule configuration

An escalation rule shall define: - applicable incident statuses; -
elapsed-time threshold or other trigger; - target
authority/contact/channel; - whether escalation is automatic or requires
approval; - maximum attempts; - retry interval; - whether multiple
authorities are included; - active/inactive state.

#### 3.7.2 Trigger evaluation

-   Evaluate only incidents matching an active rule.
-   Do not escalate resolved or rejected incidents.
-   Do not create duplicate escalation events for the same
    rule/incident/level unless a retry is explicitly allowed.
-   Record why the rule was triggered and the time it was evaluated.

**Proposed default --- approval required:** use a configurable first
escalation threshold of 24 hours after complaint submission for the
hackathon demonstration. This is a demo policy choice, not a promise
about real authority response times.

#### 3.7.3 Escalation result

Each attempt shall be recorded as successful, failed, queued, or
awaiting acknowledgement. Escalation does not prove that an authority
has acted.

### 3.8 Map, incident details, and tracking

**Traceability:** FR-25, FR-26, FR-27, FR-28, FR-29, NFR-03

#### 3.8.1 Map display

-   Display incidents with valid coordinates in the selected pilot area.
-   Use the status-to-marker mapping in Section 3.4.2.
-   Provide a legend explaining marker colours and text labels.
-   Allow a user to select a marker and view an incident summary.
-   Avoid exposing private reporter contact information in public views.

#### 3.8.2 Incident detail panel

At minimum, display: - incident ID; - status label; - hazard
description/category; - initial report image or safe evidence preview; -
location/map position; - report date/time; - likely authority or
"routing review required"; - complaint state; - repair evidence state; -
relevant public history events.

Sensitive information such as private phone numbers, email addresses,
internal reviewer notes, or restricted evidence must be shown only to
authorized roles.

#### 3.8.3 Incident lookup

A user with permission can enter an incident ID and view the current
status. Invalid or unknown IDs must return a neutral "incident not
found" message without disclosing whether a private record exists.

### 3.9 Repair evidence and verification

**Traceability:** FR-30, FR-31, FR-32, FR-33, FR-34, FR-35, FR-36,
BR-03, BR-09

#### 3.9.1 Repair evidence submission

1.  Authorized repair submitter selects an existing incident.
2.  System confirms that the incident is eligible for repair evidence.
3.  Submitter uploads an after-repair photograph.
4.  System validates the file using the image validation rules.
5.  System records submitter, submission timestamp, incident link, and
    available location metadata.
6.  System marks the incident `REPAIR_PENDING`.
7.  System starts AI-assisted before/after comparison if the service is
    available.
8.  Reviewer receives the evidence for a decision.

#### 3.9.2 Evidence location checks

-   Compare available repair-submission location with the original
    incident location.
-   If location is missing or materially different, flag for human
    review.
-   Do not assume that an image was captured at the incident location
    merely because it was uploaded against that incident.
-   Timestamp and location metadata are supporting signals and may be
    absent or unreliable.

**Proposed default --- approval required:** flag repair evidence if its
reported location is more than 50 metres from the incident pin. The
threshold must account for GPS accuracy and must not automatically
reject evidence.

#### 3.9.3 AI before/after comparison

AI comparison shall return: - apparent visual change; - whether the
opening appears covered/secured in the after image; - whether the images
appear to show the same location/scene, if the model can assess this; -
confidence/uncertainty where available; - limitations or reasons the
comparison is inconclusive.

Possible normalized outcomes: - `APPARENTLY_REPAIRED`; -
`NOT_CLEARED`; - `INCONCLUSIVE`; - `SERVICE_FAILED`.

The comparison assists a reviewer; it cannot approve repair or close an
incident.

#### 3.9.4 Reviewer decisions

Reviewer can: - **Approve:** mark incident `RESOLVED`, record reviewer,
time, and decision reason. - **Reject:** keep incident active or
pending, record rejection reason, and notify/return to submitter where
the workflow supports it. - **Request more evidence:** keep incident out
of resolved state and record what additional evidence is needed.

Only an authorized reviewer may approve resolution. The submitter cannot
approve their own submission under the recommended policy.

#### 3.9.5 Citizen confirmation

-   Eligible citizen opens an incident and selects "Hazard appears
    repaired" or "Hazard still present".
-   System records the feedback, timestamp, and eligible reporter
    reference if available.
-   Feedback appears to the reviewer as supporting evidence.
-   Conflicting citizen feedback may flag the incident for additional
    review.
-   Citizen feedback alone never changes the incident to `RESOLVED`.

#### 3.9.6 Reopening

An authorized reviewer can reopen a resolved incident when credible
evidence indicates the hazard remains or has returned. Reopening must: -
preserve the prior resolution event; - record the reason and evidence; -
return the incident to an active state; - restore it to the active map
layer; - make it eligible for renewed complaint/escalation handling
according to configuration.

### 3.10 Recurring hotspot analytics

**Traceability:** FR-37, FR-38, FR-39

#### 3.10.1 Input population

Hotspot analysis shall use incident records, not raw report-submission
counts. Merged reports must remain attached to their parent incident and
must not inflate the number of distinct hazards.

#### 3.10.2 Analysis behaviour

-   Filter incidents by selected time window.
-   Include only records meeting the configured inclusion policy.
-   Group nearby incidents into geographic areas or clusters.
-   Calculate distinct incident count per area.
-   Optionally separate unresolved, resolved, and reopened incidents.
-   Display the time window and counting method used.

**Proposed default --- approval required:** provide 7-day, 30-day, and
90-day views. Use distinct incident IDs for counts. Exact clustering
radius/area boundaries must be selected during specification validation
using the pilot geography.

#### 3.10.3 Output

Show a ranked list, summary, or map layer with: - hotspot
area/cluster; - distinct incident count; - selected time period; -
unresolved count where available; - resolved count where available.

The UI must label these as reported incidents/hotspots, not
independently verified crime, accident, or hazard statistics.

## 4. Cross-Cutting Business Logic

### 4.1 Priority handling

The MVP may assign a simple priority label based on configured criteria
such as an open hazard, proximity to a high-footfall location, or human
reviewer judgement. The requirements do not define a numeric risk model.

**Proposed initial policy --- approval required:** use `HIGH`, `NORMAL`,
and `REVIEW_REQUIRED` labels. Do not imply a scientifically validated
risk score. A reviewer must be able to correct the priority with an
audit reason.

### 4.2 Report versus incident

-   A **report** is one citizen submission and its evidence.
-   An **incident** is the canonical hazard record that may contain one
    or more reports.
-   Multiple reports may link to one incident.
-   One incident should produce one active map marker, regardless of how
    many reports are linked to it.
-   Complaint records, repair evidence, confirmations, and escalation
    events link to the incident but remain separate records.

### 4.3 Audit history

Record at minimum: - report created/updated; - AI assessment
completed/failed; - duplicate candidate found and merge decision; -
incident created; - authority assigned/changed; - complaint
generated/sent/failed/acknowledged; - escalation triggered/attempted; -
repair evidence submitted; - AI comparison completed/failed; - reviewer
approved/rejected/requested evidence; - citizen confirmation
submitted; - incident reopened.

Each event should include event type, actor/system, timestamp, target
record, result, and reason/details where applicable.

## 5. Interface-Level Behaviour Requirements

This section describes expected user-facing behaviour without
prescribing visual design.

### 5.1 Citizen reporting screen

Must provide: - visible safety warning; - image selection/capture; -
image preview and validation feedback; - location permission
explanation; - map with movable pin; - manual location selection
fallback; - review/confirm step; - clear submit action and progress
state; - confirmation containing the report/incident reference when
available.

### 5.2 Report processing feedback

Show one of: - "Checking image..." - "Needs human review" - "Please
upload a clearer image" - "Report received; checking for an existing
incident" - "Report submitted to Mehfooz" - "We could not complete this
step; your report is pending/retry required"

Do not display "Authority notified" unless the configured channel
confirms a send attempt. Do not display "Official complaint registered"
without verifiable acknowledgement.

### 5.3 Map screen

Must provide: - pilot coverage notice; - marker legend; - status
labels; - marker selection; - incident summary/details; - separation of
active hazards and resolved history; - a clear empty state when no
incidents are available.

### 5.4 Reviewer screen

Must provide: - queue of reports needing review; - original evidence and
location; - AI result and its limitations; - duplicate candidates where
available; - authority-routing suggestions and rationale; - reviewer
actions with reason capture; - repair evidence and AI comparison
output; - audit history.

### 5.5 Repair submitter screen

Must provide: - incident selection/search; - incident location and ID
confirmation; - after-photo upload; - location metadata where
available; - submission confirmation and verification-pending status.

### 5.6 Administrator screen

Must provide controlled management of: - pilot area coverage; -
authority directory and reporting channels; - confidence thresholds; -
duplicate matching settings; - escalation rules; - user roles; -
emergency contact content.

Changes to critical configuration should be audited.

## 6. Validation Rules and Error Catalogue

  --------------------------------------------------------------------------
  Code                    Condition               Expected system behaviour
  ----------------------- ----------------------- --------------------------
  VAL-01                  No image selected       Block submission; show
                                                  required-image message

  VAL-02                  Unsupported image       Reject file; list
                          format                  supported formats

  VAL-03                  Image exceeds size      Reject file; show maximum
                          limit                   size

  VAL-04                  Image                   Reject file; request
                          unreadable/corrupt      another image

  VAL-05                  GPS denied/unavailable  Offer manual pin placement

  VAL-06                  Coordinates out of      Block submission; request
                          range                   valid location

  VAL-07                  No confirmed location   Do not auto-route; keep
                                                  incomplete/manual-review
                                                  state

  VAL-08                  AI timeout/unavailable  Preserve report; mark
                                                  retry/manual review; never
                                                  classify as safe

  VAL-09                  AI response malformed   Treat as processing
                                                  failure; log and route to
                                                  retry/manual review

  VAL-10                  Duplicate candidates    Queue for review; do not
                          ambiguous               arbitrarily merge

  VAL-11                  No authority match      Set routing review
                                                  required; do not invent
                                                  recipient

  VAL-12                  Complaint destination   Keep complaint draft; show
                          missing                 configuration error

  VAL-13                  Complaint send fails    Mark failed/retry pending;
                                                  do not claim sent

  VAL-14                  Escalation target       Record configuration
                          missing                 issue; do not claim
                                                  escalation succeeded

  VAL-15                  Repair image invalid    Reject upload; incident
                                                  remains unresolved

  VAL-16                  Repair evidence         Flag for review; do not
                          location mismatch       auto-reject solely on GPS

  VAL-17                  AI comparison fails     Keep repair verification
                                                  pending; reviewer decides

  VAL-18                  Unauthorized status     Deny action and record
                          change                  security event where
                                                  appropriate

  VAL-19                  Citizen attempts to     Deny; explain that
                          approve repair          authorized review is
                                                  required

  VAL-20                  Unknown incident ID     Show neutral not-found
                                                  response

  VAL-21                  Duplicate form          Use idempotent submission
                          submission/retry        handling where supported;
                                                  avoid creating duplicate
                                                  reports

  VAL-22                  External map service    Show map error/fallback
                          unavailable             and retain incident access
                                                  through list/lookup where
                                                  possible
  --------------------------------------------------------------------------

## 7. Notifications and User Messages

The MVP should provide in-app status feedback at minimum. Email or other
notifications depend on the selected delivery service and are not to be
represented as guaranteed unless implemented and tested.

  -----------------------------------------------------------------------
  Trigger                 Recipient               Message intent
  ----------------------- ----------------------- -----------------------
  Report received         Citizen                 Confirm Mehfooz
                                                  received the report for
                                                  processing

  Clearer image needed    Citizen                 Explain why another
                                                  image is requested

  Report needs review     Reviewer                Notify that a report
                                                  awaits human decision

  Complaint sent          Authorized              Show channel submission
                          operator/reporter where state
                          configured              

  Complaint failed        Authorized operator     Explain failure and
                                                  retry/manual action

  Repair evidence         Reviewer                Notify that evidence
  submitted                                       awaits review

  More evidence requested Repair submitter        Explain required
                                                  additional evidence

  Repair approved         Citizen/submitter where Show verified
                          configured              resolution status

  Incident reopened       Relevant users          Explain that the
                                                  incident is active
                                                  again

  Escalation attempted    Authorized operator     Show target, attempt
                                                  result, and
                                                  acknowledgement state
  -----------------------------------------------------------------------

Notifications must avoid exposing private reporter details to
unauthorized recipients.

## 8. Security, Privacy, and Operational Behaviour

**Traceability:** NFR-08 through NFR-25

-   All privileged actions must be authorized on the server, not merely
    hidden in the interface.
-   Uploaded files must be validated server-side and stored with access
    controls.
-   API keys and service secrets must remain server-side.
-   Public incident responses must omit reporter phone/email and
    internal reviewer notes.
-   Location permission must be requested with an understandable purpose
    statement.
-   Public maps should show hazard location but not exact reporter
    identity.
-   Sensitive actions must create audit events.
-   Hosted demo environments must use HTTPS.
-   External-service failures must produce truthful pending/failed
    states.
-   Personal data retention/deletion periods must be decided before
    public deployment.
-   The interface must not promise that an authority will respond, that
    a repair crew has been dispatched, or that emergency services have
    been notified unless an actual verified integration confirms that
    event.

## 9. Non-Functional Specification Targets

The requirements baseline asks that measurable performance targets be
defined during specification. The following are **proposed hackathon
targets requiring approval**, to be validated in the actual demo
environment.

  -----------------------------------------------------------------------
  Area                    Proposed target         Measurement
  ----------------------- ----------------------- -----------------------
  Standard page           95% of ordinary         Demo test run
  interaction             page/API interactions   
                          complete within 2       
                          seconds, excluding      
                          external services       

  Pilot map initial data  Initial incident        Demo test run
                          list/map data within 3  
                          seconds for up to 500   
                          demo incidents          

  Image upload            User receives clear     Upload test
                          progress/result; upload 
                          target under 10 seconds 
                          for files within        
                          configured limit on     
                          test network            

  AI assessment           Show pending state      Timed test
                          immediately; target     
                          result within 15        
                          seconds when provider   
                          is healthy              

  Complaint generation    Generate preview within Timed test
                          3 seconds after         
                          required incident data  
                          is available            

  Status update           Updated status visible  Functional test
  visibility              after successful        
                          save/refresh within 3   
                          seconds                 

  Reliability             No false success state  Fault-injection test
                          when an external        
                          dependency fails        

  Access control          All privileged          Authorization test
                          operations reject       
                          unauthorized requests   
  -----------------------------------------------------------------------

These are demo targets, not production service-level guarantees. Network
conditions and third-party providers may affect results.

## 10. Acceptance Test Scenarios

The following scenarios expand the parent acceptance criteria into
repeatable test procedures. Test data must use safe, controlled images
and clearly identified demo authority destinations.

  -------------------------------------------------------------------------
  Test ID           Related AC        Test procedure      Expected result
  ----------------- ----------------- ------------------- -----------------
  TS-01             AC-01             Submit a valid      Image accepted
                                      supported hazard    and linked to a
                                      image               report

  TS-02             AC-02             Submit with no      Validation blocks
                                      image               submission

  TS-03             AC-03             Grant browser       Coordinates
                                      location permission captured and
                                                          shown on map

  TS-04             AC-04             Deny location       Manual pin
                                      permission          placement remains
                                                          available

  TS-05             AC-05             Submit test image   Report proceeds
                                      classified          to incident
                                      high-confidence     workflow
                                      likely hazard       

  TS-06             AC-06             Submit ambiguous    Report enters
                                      image               human-review
                                                          queue

  TS-07             AC-07             Submit unclear      Clearer-image
                                      image               request or manual
                                                          review occurs

  TS-08             AC-08             Simulate AI service Report preserved;
                                      timeout             no false safe
                                                          result

  TS-09             AC-09             Submit another      Duplicate
                                      report near an      candidate is
                                      active test         identified and
                                      incident            linked according
                                                          to configured
                                                          policy

  TS-10             AC-10             Submit within an    Routing review
                                      area without        required
                                      authority mapping   

  TS-11             AC-11             Generate complaint  All required
                                                          fields appear in
                                                          preview

  TS-12             AC-12             Generate without    State remains
                                      sending             draft/generated

  TS-13             AC-13             Open map and select Correct marker
                                      incident            and incident
                                                          detail shown

  TS-14             AC-14             Submit valid        Evidence linked;
                                      after-repair        incident enters
                                      evidence            repair pending

  TS-15             AC-15             Attempt resolution  Action denied;
                                      as                  incident not
                                      citizen/submitter   resolved

  TS-16             AC-16             Reviewer approves   Incident becomes
                                      valid repair        verified
                                      evidence            resolved/green

  TS-17             AC-17             Citizen submits     Feedback
                                      repair confirmation recorded; no
                                                          automatic closure

  TS-18             AC-18             Reviewer reopens    Active state
                                      resolved incident   restored; history
                                                          preserved

  TS-19             AC-19             Advance test clock  Escalation event
                                      or invoke           and result
                                      configured          recorded
                                      escalation          
                                      condition           

  TS-20             AC-20             Load hotspot        Counts distinct
                                      analytics with      incidents, not
                                      merged reports      raw submissions

  TS-21             AC-21             Open reporting flow Safety warning
                                                          visible

  TS-22             AC-22             View public         Private reporter
                                      incident details    contact data
                                                          hidden
  -------------------------------------------------------------------------

### 10.1 Additional negative and boundary tests

-   Coordinates at valid geographic boundaries and just outside them.
-   Image at maximum allowed size and one byte above the limit.
-   Repeated submit action due to slow network.
-   Duplicate candidates at just inside and just outside the configured
    radius.
-   Multiple possible authority matches.
-   One successful and one failed recipient in multi-authority routing.
-   Repair evidence with missing or mismatched location.
-   AI comparison outcome inconclusive.
-   Reviewer attempts invalid state transition.
-   Unauthorized user attempts to change authority mapping or approve
    repair.
-   Map provider unavailable while incident lookup remains available.

## 11. Configuration and Proposed Defaults Register

Values below are suggestions for the hackathon MVP, not facts
established by the requirements document. Approve, change, or leave
configurable before implementation.

  -----------------------------------------------------------------------
  Setting                 Proposed starting value Why it is proposed
  ----------------------- ----------------------- -----------------------
  Accepted image formats  JPG/JPEG, PNG, WebP     Common browser image
                                                  formats

  Maximum image size      10 MB                   Practical demo upload
                                                  limit

  Minimum image           320 × 320               Avoid unusably small
  dimensions                                      evidence

  GPS acquisition timeout 15 seconds              Avoid indefinite
                                                  waiting

  Basic duplicate radius  30 metres               Initial proximity
                                                  heuristic; requires
                                                  pilot testing

  Duplicate lookback      30 days                 Initial active-incident
                                                  search window

  AI high-confidence      0.80                    Conservative starting
  threshold                                       point only if model
                                                  score is calibrated

  AI medium-confidence    0.50--0.79              Sends uncertain cases
  threshold                                       to review

  Repair location         More than 50 metres     Review flag only; GPS
  mismatch flag                                   accuracy varies

  First escalation        24 hours after          Hackathon demonstration
  threshold               complaint submission    rule only

  Hotspot periods         7, 30, 90 days          Useful short/medium
                                                  views

  Ordinary interaction    2 seconds at p95        Initial demo
  target                                          performance target

  AI assessment target    15 seconds when         Initial demo feedback
                          provider healthy        target
  -----------------------------------------------------------------------

## 12. Requirement Traceability Matrix

  Source requirement   Specification section(s)
  -------------------- --------------------------
  FR-01 to FR-06       3.1
  FR-07 to FR-11       3.2
  FR-12 to FR-16       3.3, 3.4, 4.2, 4.3
  FR-17 to FR-20       3.5
  FR-21 to FR-24       3.6, 3.7
  FR-25 to FR-29       3.4, 3.8
  FR-30 to FR-36       3.9
  FR-37 to FR-39       3.10
  FR-40 to FR-42       3.1, 5.1, 8
  BR-01 to BR-10       3.1--3.10, 4, 8
  NFR-01 to NFR-25     5, 6, 7, 8, 9
  AC-01 to AC-22       10

## 13. Decisions Requiring Approval Before Implementation

These decisions were left open by the requirements baseline. The
proposed values in this document must be reviewed rather than silently
treated as approved.

1.  Pilot neighborhoods and exact geographic boundary data.
2.  Authority directory entries, contact destinations, and evidence of
    channel verification.
3.  Whether citizens can submit anonymously or must provide contact
    details.
4.  Supported image formats, maximum file size, and number of images.
5.  AI model/provider, output reliability, calibration, and confidence
    thresholds.
6.  Whether low-confidence reports can be submitted directly to manual
    review without a replacement image.
7.  Duplicate radius, lookback window, and image-similarity approach.
8.  Whether likely duplicates can be automatically merged or always
    require confirmation.
9.  Complaint preview/approval policy and actual sending mechanism.
10. What a successful delivery response means for each channel.
11. Escalation thresholds, recipient levels, retry policy, and operating
    hours.
12. Exact permission model for viewing reporter details and evidence.
13. Repair submitter identity verification and self-approval
    prohibition.
14. Citizen confirmation eligibility and abuse prevention.
15. Hotspot clustering method, geographic unit, and time windows.
16. Emergency contact content and its verification owner.
17. Performance targets appropriate to the chosen hosting and external
    services.
18. Data retention and deletion rules before any public deployment.

## 14. Definition of Done for a Specification Item

A feature is ready for implementation only when: - its source
requirement ID is identified; - its user/system trigger and
preconditions are documented; - inputs and validation rules are known; -
success and failure outcomes are defined; - permissions are defined; -
state changes and audit events are defined where applicable; -
user-visible feedback is specified; - acceptance tests are
identifiable; - unresolved decisions are either approved or explicitly
deferred without blocking the feature.

A feature is complete after implementation only when its specified
behaviour passes its associated tests.

## 15. Handoff to the Architecture Stage

The next SDD stage shall use this specification to define: - logical
system components and responsibilities; - frontend, backend, AI, map,
storage, authentication, and notification boundaries; - logical data
model and relationships; - API/interface contracts; - external service
integration patterns; - authorization enforcement; - failure/retry
handling; - deployment and environment configuration.

Technology choices remain open until the Architecture document evaluates
them against the requirements and this specification.

------------------------------------------------------------------------

**End of document**

*Prepared as the Stage 2 output in the Mehfooz Spec-Driven Development
workflow. Numeric thresholds and operational defaults marked as proposed
require explicit review and approval.*
