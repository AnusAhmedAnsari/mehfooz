# Mehfooz --- MVP Software Requirements Document

**Document type:** MVP Software Requirements Specification (SRS)\
**Product:** Mehfooz --- AI-Powered Public Hazard Detection & Resolution
Network\
**Initial deployment area:** Selected pilot area(s) in Karachi,
Pakistan\
**Document status:** Baseline draft for review and approval\
**Version:** 1.0\
**Prepared for:** Hackathon MVP development\
**Development approach:** Spec-Driven Development (SDD)

------------------------------------------------------------------------

## 1. Purpose of This Document

This document defines the requirements for the Mehfooz Minimum Viable
Product (MVP). It describes the problem the product addresses, its
intended users, the capabilities that must be implemented, the rules
those capabilities must follow, and the conditions that will be used to
validate the completed MVP.

This is the **requirements stage** of the Spec-Driven Development
process. It defines **what the product must do**, not the detailed
technical design or the exact implementation steps. Architecture,
technology choices, detailed interface contracts, and task sequencing
will be documented in later SDD stages.

## 2. Product Overview

### 2.1 Product vision

Mehfooz is a public-safety reporting and resolution-tracking platform
focused initially on uncovered or dangerous manholes in Karachi. It
allows a citizen to submit a photograph and location of a suspected
hazard. AI assists with image assessment, the platform creates a
structured incident report, routes it using a curated pilot-area
authority directory, and tracks the incident until repair evidence has
been reviewed and the resolution is verified.

**Tagline:** Detect Early. Report Instantly. Verify Resolution.

### 2.2 Problem statement

Open or damaged manholes can create serious risks for pedestrians and
other road users. Information about hazards may be scattered across
informal channels, and a person reporting a hazard may have limited
visibility into whether it was received, assigned, repaired, or
verified.

Mehfooz aims to provide one traceable workflow for hazard reporting,
authority routing, public visibility, and evidence-based resolution
tracking.

### 2.3 Product outcome

The MVP should demonstrate an end-to-end lifecycle:

1.  A citizen submits a hazard photo.
2.  The platform captures and confirms the hazard location.
3.  AI assesses whether the image appears to show an open or dangerous
    manhole.
4.  The platform creates or links an incident and generates a structured
    complaint.
5.  The incident is mapped to a responsible authority using the
    pilot-area directory.
6.  Citizens can view the incident and its status on a map.
7.  Repair evidence is submitted and reviewed.
8.  The incident is marked resolved only after the required verification
    process.

## 3. Goals and Success Criteria

### 3.1 MVP goals

-   Make it possible to submit a suspected open-manhole hazard with
    photographic and location evidence.
-   Use AI as an assistance mechanism to classify submitted images, with
    confidence-based handling.
-   Prevent obvious duplicate reports from creating unnecessary separate
    incidents.
-   Generate a structured complaint and identify a likely responsible
    authority from a curated pilot dataset.
-   Provide a map and a traceable incident status.
-   Support repair evidence submission and human-reviewed resolution.
-   Demonstrate the six agreed Phase 2 capabilities in addition to the
    twelve core Phase 1 capabilities.

### 3.2 Demonstration success criteria

The MVP will be considered demonstrable when a reviewer can complete a
realistic test journey in which:

-   a citizen submits a suitable image and location;
-   the system returns an AI assessment and follows the appropriate
    confidence path;
-   a new incident is created or an existing incident is matched;
-   the incident is assigned a pilot-area authority and appears on the
    map;
-   a structured complaint can be generated and its submission state is
    visible;
-   a worker or authorized operator submits repair evidence;
-   the evidence is reviewed and the incident changes to the
    verified-resolved state only after approval; and
-   the incident remains available in historical records and contributes
    to hotspot analysis where applicable.

These criteria assess the hackathon demonstration. They do not imply
that a government authority has officially accepted a complaint or that
a field repair has actually taken place.

## 4. Users and Roles

  -----------------------------------------------------------------------
  Role                    Description             Main capabilities
  ----------------------- ----------------------- -----------------------
  Citizen / Reporter      Person reporting a      Submit report,
                          suspected hazard        provide/correct
                                                  location, view incident
                                                  status, confirm repair

  Reviewer / Moderator    Person responsible for  Review AI-flagged
                          reviewing uncertain     reports, approve or
                          reports and repair      reject evidence, reopen
                          evidence                disputed incidents

  Field Worker / Repair   Authorized person or    View assigned repair
  Submitter               demo role submitting    work where enabled,
                          repair evidence         submit after-repair
                                                  photo and details

  Administrator           Person maintaining the  Manage pilot-area
                          MVP configuration and   authority mappings,
                          operational data        users/roles, incident
                                                  records, and escalation
                                                  settings
  -----------------------------------------------------------------------

**Role constraint:** The MVP must distinguish public reporting from
privileged review and administration. A citizen must not be able to
approve their own repair evidence as an authorized reviewer unless that
person also has the appropriate privileged role.

## 5. Scope

### 5.1 Included in the MVP

The current MVP includes both agreed phases: **12 Phase 1 core
capabilities and 6 Phase 2 advanced capabilities**.

#### Phase 1 --- Core MVP

1.  Photo upload by a citizen.
2.  AI image detection for suspected open manholes.
3.  Confidence-based handling: accept for review, send for human review,
    or request a clearer image.
4.  Automatic GPS coordinate capture, subject to user permission and
    device availability.
5.  Manual map-pin correction.
6.  Structured complaint generation.
7.  Authority mapping using a limited pilot-area directory.
8.  Live map with incident status markers.
9.  Incident ID and complaint/status tracking.
10. Repair verification using before/after evidence and human approval.
11. Basic duplicate detection and report merging.
12. Safety warning for people reporting a hazard.

#### Phase 2 --- Advanced MVP

13. AI-assisted before/after image comparison.
14. Citizen repair confirmation.
15. Recurring hotspot analytics.
16. Automatic complaint escalation.
17. Multiple-authority routing.
18. Advanced duplicate detection using image similarity.

### 5.2 Excluded from the MVP

The following are future production considerations and are not required
for the hackathon MVP:

-   Official government or KWSC API integrations.
-   Guaranteed official complaint registration or acknowledgement.
-   Karachi-wide, fully authoritative jurisdiction and asset ownership
    data.
-   Guaranteed dispatch of field teams or emergency services.
-   Production-grade city-wide operational service levels.
-   Predictive maintenance or predictive hazard intelligence.
-   Native Android/iOS applications, unless separately agreed.
-   Large-scale infrastructure, advanced monitoring, and production
    security hardening beyond what is necessary for a safe MVP
    demonstration.

### 5.3 Pilot-area limitation

Authority routing must use a limited, explicitly curated pilot-area
dataset. The MVP must not claim that its routing directory covers all of
Karachi or that every mapped organization is definitively responsible
for every asset.

Where responsibility is uncertain, the incident must be marked for
manual review rather than silently routed to an assumed authority.

## 6. Functional Requirements

Requirements use unique IDs so they can be referenced in specifications,
architecture, implementation tasks, and tests.

### 6.1 Citizen reporting and evidence

**FR-01 --- Submit hazard photograph**\
The system shall allow a citizen to submit at least one image of a
suspected open or dangerous manhole as part of a report.

**FR-02 --- Validate image submission**\
The system shall check that an image is present and is in a supported
image format before accepting the report. If the image is missing,
unsupported, or cannot be processed, the system shall show a clear error
and shall not create a falsely successful report.

**FR-03 --- Capture GPS location**\
The system shall request the user's permission to access device location
and, when permission is granted and location is available, capture
latitude and longitude for the report.

**FR-04 --- Handle unavailable GPS**\
If location permission is denied or the device cannot provide a
location, the system shall explain that location is required for
accurate routing and shall allow the user to place or adjust a map pin
manually before final submission.

**FR-05 --- Correct map location**\
The system shall allow the reporter to move the proposed incident marker
to the correct location before submitting the report.

**FR-06 --- Confirm report details**\
Before final submission, the system shall show the reporter the selected
image and detected/provided location for review.

### 6.2 AI image assessment and confidence handling

**FR-07 --- Assess suspected hazard image**\
The system shall use an AI image-assessment capability to estimate
whether the submitted image appears to show an open manhole or another
potentially dangerous manhole-related condition.

**FR-08 --- Return assessment outcome**\
The assessment shall provide a result that the application can interpret
as one of the following: likely hazard, uncertain/needs review, or
unlikely/not sufficiently supported. The system should also retain an
assessment confidence value when the AI service provides one.

**FR-09 --- Apply confidence handling**\
The system shall apply configurable confidence bands: - High confidence:
allow the report to proceed to the report-review/submission flow. -
Medium confidence: flag the report for human review. - Low confidence:
ask the reporter for a clearer or better-framed image, or route it to
manual review if a retake is not possible.

The exact numeric thresholds shall be set during specification/design
and must be configurable rather than treated as universal values.

**FR-10 --- Do not treat AI as final proof**\
The system shall not use AI assessment alone to declare a real-world
hazard definitively safe, to close an incident, or to verify that a
repair has occurred. Uncertain or disputed cases shall remain reviewable
by an authorized human.

**FR-11 --- Handle AI service failure**\
If the AI service is unavailable, times out, or returns an unusable
result, the system shall not silently mark the image as safe. It shall
preserve the submission where possible and route it to a retry or
manual-review state with a clear status.

### 6.3 Incident creation and duplicate handling

**FR-12 --- Create incident record**\
After the report passes the required submission checks, the system shall
create an incident record containing a unique incident identifier,
submitted evidence, location, creation time, assessment outcome, and
current status.

**FR-13 --- Detect likely duplicate incidents**\
The system shall check for an existing active incident within a
configurable geographic proximity and relevant time/status window before
creating a separate incident.

**FR-14 --- Merge duplicate reports**\
When a report is judged to refer to an existing active incident, the
system shall attach it as an additional report/confirmation to that
incident rather than creating an unrelated active incident. The system
shall preserve the additional report's evidence and reporter details
according to the privacy rules.

**FR-15 --- Advanced image-similarity duplicate detection**\
The system shall support an advanced duplicate-detection capability that
can compare submitted images for visual similarity and use that result
alongside location and incident information. Image similarity shall be
treated as supporting evidence, not as the sole basis for merging
incidents.

**FR-16 --- Preserve incident history**\
The system shall retain a traceable history of report additions, status
changes, review decisions, authority-routing changes, escalation events,
and resolution decisions.

### 6.4 Authority mapping and complaint generation

**FR-17 --- Maintain pilot-area authority directory**\
The system shall support a curated directory of pilot-area geographic
areas, relevant hazard/asset categories, potentially responsible
authorities, and available reporting channels.

**FR-18 --- Map incident to likely authority**\
The system shall use the incident location and available incident/asset
information to identify the likely responsible authority from the
configured directory.

**FR-19 --- Handle uncertain responsibility**\
If the directory does not contain a sufficiently reliable match, or more
than one authority may be responsible, the system shall flag the
incident for manual routing review. It shall not present an uncertain
match as confirmed responsibility.

**FR-20 --- Support multiple-authority routing**\
The system shall support routing an incident to more than one
potentially relevant authority when the configured rules indicate
shared, overlapping, or uncertain responsibility. The incident record
shall retain the routing rationale and each recipient's
submission/status information where available.

**FR-21 --- Generate structured complaint**\
The system shall generate a readable complaint/report containing, at
minimum: - incident identifier; - concise hazard description; - image
evidence reference; - latitude and longitude or map location; - report
date/time; - AI assessment result and review state, where relevant; -
urgency or priority label; and - mapped authority or authorities.

**FR-22 --- Record complaint submission state**\
The system shall distinguish between a complaint that is
drafted/generated, one that has been submitted through a configured
channel, and one for which an acknowledgement has actually been
received. The MVP shall not label a generated email or report as
officially registered unless there is evidence of that acknowledgement.

**FR-23 --- Support automatic escalation**\
The system shall support configurable escalation rules for incidents
that remain unresolved beyond a defined period or meet another
configured escalation condition. Escalation actions and timestamps shall
be recorded in the incident history.

**FR-24 --- Make escalation transparent**\
The system shall show when an incident has been escalated, to whom or
through which configured channel, and whether the action was successful,
failed, or awaits acknowledgement. The system shall not claim that an
authority acted merely because an escalation message was generated.

### 6.5 Map and incident tracking

**FR-25 --- Display incidents on map**\
The system shall display incidents with valid locations on an
interactive map.

**FR-26 --- Display status using consistent markers**\
The map shall visually distinguish the following incident states: -
**Red:** unresolved/open hazard. - **Amber:** complaint submitted or
authority action pending. - **Blue:** repair evidence submitted;
verification pending. - **Green:** repair verified and incident
resolved.

The marker colour shall reflect the incident's current workflow state,
not an AI prediction.

**FR-27 --- Show incident details**\
Selecting a map marker shall show relevant incident information,
including incident ID, report image/evidence, location, report
date/time, responsible/mapped authority, current status, and available
complaint/repair information.

**FR-28 --- Track incident status**\
The system shall provide a way to look up or view an incident using its
identifier and shall show its current status and relevant history to
users permitted to view it.

**FR-29 --- Retain resolved incidents**\
Verified-resolved incidents shall remain available in historical
records. They may be removed from the active-hazard layer or visually
separated from unresolved hazards, but shall not be deleted merely
because they are resolved.

### 6.6 Repair submission and verification

**FR-30 --- Submit repair evidence**\
An authorized field worker or permitted repair submitter shall be able
to submit an after-repair photograph linked to an existing incident.

**FR-31 --- Capture repair evidence metadata**\
The system shall record the repair evidence submission time and
available location information. Where location cannot be confirmed, the
evidence shall be flagged for review rather than assumed to be from the
incident location.

**FR-32 --- Compare before/after images with AI assistance**\
The system shall provide an AI-assisted comparison of the original
hazard evidence and submitted repair evidence, and shall return an
assessment that can assist a reviewer in deciding whether the visible
hazard appears to have been addressed.

**FR-33 --- Require human resolution approval**\
The system shall require an authorized reviewer to approve repair
evidence before an incident can enter the verified-resolved state.

**FR-34 --- Reject or request further evidence**\
An authorized reviewer shall be able to reject repair evidence or
request additional evidence. The incident shall remain unresolved or in
verification-pending status until acceptable evidence is approved.

**FR-35 --- Support citizen repair confirmation**\
The system shall allow the original reporter or another eligible citizen
to indicate whether the reported hazard appears to have been repaired.
The confirmation shall be recorded as supporting feedback and shall not,
by itself, close the incident.

**FR-36 --- Reopen disputed resolution**\
If credible new evidence or a review decision indicates that the hazard
remains or has reappeared, an authorized reviewer shall be able to
reopen the incident. The history of the previous resolution shall remain
available.

### 6.7 Hotspot analytics

**FR-37 --- Identify recurring hotspots**\
The system shall analyze incident location data to identify areas with
repeated reports over a selected period.

**FR-38 --- Display hotspot information**\
The system shall present hotspot results in a basic analytical view,
such as a ranked list, summary, or map layer, showing the area and the
number of relevant incidents.

**FR-39 --- Avoid misleading hotspot claims**\
The system shall distinguish report volume from independently verified
hazard counts. Multiple reports merged into one incident should not be
presented as multiple separate hazards.

### 6.8 Safety and user guidance

**FR-40 --- Display hazard safety warning**\
The reporting flow shall display a clear warning instructing users not
to approach, touch, or attempt to cover an open manhole, and to report
it from a safe distance.

**FR-41 --- Separate immediate emergencies from maintenance reports**\
The interface shall make clear that a person falling into a manhole or
another immediate threat is an emergency, not an ordinary maintenance
complaint. It shall direct users to verified emergency contact
information when such information has been configured.

**FR-42 --- Do not imply emergency dispatch**\
Unless an actual authorized emergency-service integration exists, the
system shall not claim that emergency responders have been notified or
dispatched.

## 7. Business Rules

**BR-01 --- Location is required for a routable incident.** A report
must have a confirmed map location before it can be routed
automatically. A report without a reliable location may be saved as
incomplete or sent for manual completion.

**BR-02 --- AI is advisory.** AI output supports triage and review; it
is not conclusive proof of hazard presence, absence, or repair.

**BR-03 --- Human approval is required for closure.** An incident cannot
become verified-resolved without approval by an authorized reviewer.

**BR-04 --- Duplicate reports strengthen one incident record.** Reports
identified as the same active hazard should be linked to one incident
while retaining their separate evidence and timestamps.

**BR-05 --- Routing must be explainable.** The selected authority or
authorities and the basis for the match should be stored. Uncertain
matches require review.

**BR-06 --- Complaint generation is not official acknowledgement.** A
generated report, email, or message must not be represented as an
officially registered complaint unless the receiving authority provides
a verifiable acknowledgement.

**BR-07 --- Escalation is not proof of action.** Sending an escalation
message does not mean the authority has accepted or resolved the
incident.

**BR-08 --- Resolved records are retained.** Resolution changes the
incident state; it does not erase the incident or its audit history.

**BR-09 --- Citizen confirmation is supporting evidence only.** Citizen
feedback cannot independently approve repair or close an incident.

**BR-10 --- Pilot coverage must be disclosed.** The product must
identify the limited geographic coverage of its authority directory and
must not imply city-wide completeness.

## 8. Incident Lifecycle and Status Definitions

The detailed state machine will be defined in the Specification
document. At requirements level, the MVP must support these
user-understandable states:

  ------------------------------------------------------------------------
  State                   Meaning                  Map marker
  ----------------------- ------------------------ -----------------------
  Needs review            AI assessment or report  Red or review styling,
                          details require human    with status text
                          review                   

  Open / unresolved       Suspected hazard is      Red
                          accepted into the active 
                          incident workflow        

  Complaint pending /     Complaint is prepared or Amber
  submitted               sent; the exact          
                          submission state is      
                          shown                    

  Repair verification     Repair evidence has been Blue
  pending                 submitted and awaits     
                          review                   

  Verified resolved       Authorized reviewer has  Green
                          approved sufficient      
                          repair evidence          

  Reopened                Previously resolved      Red
                          incident has credible    
                          evidence of a            
                          continuing/reappearing   
                          hazard                   
  ------------------------------------------------------------------------

The UI must show text labels as well as colours so that status is not
communicated by colour alone.

## 9. Non-Functional Requirements

### 9.1 Usability

**NFR-01** The citizen reporting flow shall be understandable to a
first-time user and shall avoid unnecessary steps.\
**NFR-02** Errors shall explain what went wrong and what the user can do
next.\
**NFR-03** The interface shall display incident status using both text
and visual indicators.\
**NFR-04** The reporting experience should be usable on common mobile
browsers because citizens may report hazards from a phone.

### 9.2 Performance

**NFR-05** The application should provide timely feedback for ordinary
user actions such as opening the report form, viewing an incident, and
loading the pilot map.\
**NFR-06** Long-running operations such as AI assessment, image
comparison, and complaint delivery shall show a progress or pending
state rather than leaving the user uncertain.\
**NFR-07** The implementation team shall define measurable response-time
targets during specification and validate them in the target demo
environment.

### 9.3 Reliability and error handling

**NFR-08** Failure of an external AI, map, email, or storage service
shall be handled without falsely reporting that the operation
succeeded.\
**NFR-09** The system shall preserve submitted incident information when
a downstream operation fails, where technically feasible, and expose a
retry or manual-review path.\
**NFR-10** Status transitions and privileged review decisions shall be
recorded so that the incident lifecycle can be reconstructed.

### 9.4 Security and access control

**NFR-11** Privileged actions, including authority-directory changes,
review decisions, repair approval, and incident reopening, shall be
restricted to authorized roles.\
**NFR-12** The system shall validate user input and uploaded files on
the server side; client-side validation alone is insufficient.\
**NFR-13** Secrets, API keys, and service credentials shall not be
exposed in browser-delivered code or public repositories.\
**NFR-14** The system shall use secure transport (HTTPS) in any hosted
demonstration environment.\
**NFR-15** Access to personal reporter information shall be limited to
users and roles that need it for the reporting workflow.

### 9.5 Privacy

**NFR-16** The application shall explain why location permission is
requested and use location data for report placement and routing.\
**NFR-17** The application shall collect only the personal information
necessary for the MVP workflow.\
**NFR-18** Public map views shall not expose private reporter contact
information.\
**NFR-19** The implementation team shall define retention and deletion
rules for personal data and uploaded images before any real-world public
deployment.

### 9.6 Maintainability and extensibility

**NFR-20** The system shall be organized so that reporting, AI
assessment, authority routing, map display, complaint handling, and
repair verification can be changed without requiring a complete rewrite
of unrelated capabilities.\
**NFR-21** Authority mappings, confidence thresholds, duplicate
proximity settings, and escalation timing should be configurable rather
than scattered as hard-coded values.\
**NFR-22** Phase 2 capabilities shall be added in a modular way while
preserving the Phase 1 incident and reporting workflow.

### 9.7 Accessibility and safety

**NFR-23** Important actions and statuses shall not rely on colour
alone.\
**NFR-24** Safety guidance shall be visible at the point where a user
reports a hazard.\
**NFR-25** The interface shall avoid language that guarantees an
authority response, a field repair, or emergency dispatch when the
platform cannot verify that outcome.

## 10. Data Requirements

At minimum, the MVP shall be able to represent the following
information. The detailed schema and relationships belong in the
Architecture stage.

  -----------------------------------------------------------------------
  Data entity                         Minimum information
  ----------------------------------- -----------------------------------
  Incident                            Unique ID, description/category,
                                      coordinates, created time, current
                                      status, priority

  Citizen report                      Report ID, incident link, image
                                      reference, submitted time, reporter
                                      reference where collected

  AI assessment                       Assessment result, confidence where
                                      available, model/service metadata,
                                      assessment time, failure state

  Authority mapping                   Geographic area, asset/hazard
                                      category, authority, reporting
                                      channel, mapping notes,
                                      validity/review status

  Complaint                           Complaint ID, incident link,
                                      generated content/reference,
                                      recipient, submission state,
                                      acknowledgement reference if
                                      available

  Repair evidence                     Evidence ID, incident link,
                                      after-image reference, submission
                                      time, available location metadata

  Review decision                     Reviewer, decision, reason/notes,
                                      timestamp

  Citizen confirmation                Incident link, confirmation result,
                                      submitted time

  Escalation event                    Incident link, rule/trigger,
                                      target, attempted time,
                                      delivery/result state

  Incident history                    Actor/action, previous and new
                                      state where applicable, timestamp,
                                      event details
  -----------------------------------------------------------------------

## 11. External Services and Dependencies

The MVP may depend on external services for AI image assessment, map
tiles/geocoding, image storage, authentication, email or other complaint
channels, and browser geolocation.

Requirements for these dependencies:

-   The application must handle unavailable or failed services
    transparently.
-   The system must not treat a service request as successful until
    success is confirmed.
-   Any demo email address, authority contact, or routing destination
    must be clearly identified as a test/demo destination unless
    formally authorized.
-   The MVP must not imply official government integration where none
    exists.
-   Browser geolocation depends on user permission, device capability,
    and a secure browser context.

The specific vendors and technologies are not fixed by this requirements
document. They will be selected and documented in the Architecture
stage.

## 12. Acceptance Criteria

The MVP will be accepted for the hackathon demonstration when the
following checks pass in the agreed test environment.

  --------------------------------------------------------------------------------
  ID                      Acceptance check         Expected result
  ----------------------- ------------------------ -------------------------------
  AC-01                   Submit a supported       Image is accepted and
                          hazard image             associated with a report

  AC-02                   Submit without an image  Clear validation error; no
                                                   false successful report

  AC-03                   Grant location           Coordinates are captured and
                          permission               shown for confirmation

  AC-04                   Deny location permission User can manually place/correct
                                                   the map pin

  AC-05                   Submit a high-confidence Report proceeds to the
                          likely hazard            configured review/submission
                                                   workflow

  AC-06                   Submit an uncertain      Report is flagged for human
                          image                    review

  AC-07                   Submit an                User is asked for a clearer
                          unclear/low-confidence   image or report is routed to
                          image                    manual review

  AC-08                   Make AI service          Report is not marked safe;
                          unavailable              failure/pending/manual-review
                                                   state is shown

  AC-09                   Submit a report near an  System identifies a likely
                          existing active incident duplicate and offers/executes
                                                   linking according to configured
                                                   rules

  AC-10                   Submit a report with no  Incident is flagged for manual
                          authority match          routing review

  AC-11                   Generate a complaint     Structured complaint contains
                                                   the required incident and
                                                   location information

  AC-12                   Generate but do not send UI identifies it as
                          a complaint              generated/draft, not officially
                                                   submitted

  AC-13                   View an incident on the  Correct status marker and
                          map                      incident details are displayed

  AC-14                   Submit repair evidence   Evidence is linked to the
                                                   correct incident and enters
                                                   verification pending

  AC-15                   Attempt to close without System prevents
                          reviewer approval        verified-resolved status

  AC-16                   Reviewer approves        Incident becomes verified
                          sufficient repair        resolved and appears green
                          evidence                 

  AC-17                   Citizen confirms repair  Feedback is recorded but does
                                                   not independently close the
                                                   incident

  AC-18                   Reviewer reopens a       Incident returns to active
                          resolved incident        status and prior history
                                                   remains

  AC-19                   Trigger escalation       Escalation event is recorded
                          condition                and its result is visible

  AC-20                   View hotspot analysis    Repeated incidents are
                                                   summarized without counting
                                                   merged reports as separate
                                                   hazards

  AC-21                   Open safety reporting    Safety warning is visible
                          flow                     before/while submitting

  AC-22                   View public incident     Private reporter contact
                          details                  information is not exposed
  --------------------------------------------------------------------------------

## 13. Assumptions

-   The first MVP demonstration will focus on a limited pilot area in
    Karachi.
-   A usable pilot-area authority directory can be manually prepared for
    the demonstration.
-   The MVP will have access to an AI service capable of processing
    images, subject to availability and cost.
-   The application will be accessed primarily through a web browser.
-   GPS capture will depend on user permission and device/browser
    support.
-   Human reviewers will be available for demonstration and for cases
    requiring approval.
-   Any complaint delivery channel used in the hackathon may be a test
    channel and does not automatically represent an official government
    integration.
-   The team will provide test images and test incident scenarios for
    validation.

## 14. Constraints and Risks

  -----------------------------------------------------------------------
  Risk / constraint       Potential effect        Requirement-level
                                                  mitigation
  ----------------------- ----------------------- -----------------------
  Incorrect AI            False acceptance or     Confidence handling,
  classification          rejection               human review, AI is
                                                  advisory

  Inaccurate GPS          Wrong authority routing Manual pin correction
                          or map placement        and location
                                                  confirmation

  Incomplete authority    Misrouted complaints    Limited pilot coverage,
  data                                            transparent
                                                  uncertainty, manual
                                                  routing

  Duplicate reports       Cluttered map and       Location/time matching
                          misleading counts       and image-similarity
                                                  assistance

  Fake or misleading      False closure           Human approval,
  repair evidence                                 evidence metadata,
                                                  citizen feedback as
                                                  supporting evidence

  External service outage Workflow interruption   Pending/error state,
                                                  retry or manual path

  No official authority   Complaint may not be    Clearly distinguish
  integration             officially received     generated, sent, and
                                                  acknowledged states

  Public exposure of      Privacy harm            Role-based access and
  reporter data                                   restricted public
                                                  fields
  -----------------------------------------------------------------------

## 15. Open Decisions for the Specification Stage

The following details are intentionally not fixed at the requirements
stage and must be resolved before or during detailed specification:

1.  Exact pilot neighborhoods and geographic boundaries.
2.  Exact list of authorities and verified reporting channels for the
    pilot.
3.  Numeric AI confidence thresholds and the precise behaviour at each
    threshold.
4.  Supported image formats, maximum upload size, and image count per
    report.
5.  Geographic radius and time window used for basic duplicate
    detection.
6.  Image-similarity method and threshold for advanced duplicate
    detection.
7.  Complaint delivery mechanism and what constitutes confirmed
    delivery/acknowledgement.
8.  Escalation time limits, recipients, retry policy, and maximum
    escalation levels.
9.  Which user roles can view reporter details and incident evidence.
10. Whether citizen confirmation is available to any nearby citizen or
    only the original reporter.
11. Hotspot analysis time windows and geographic clustering method.
12. Measurable performance targets for the hackathon environment.

These are not reasons to invent values in the requirements. They are
explicit decisions to be made in the Specification and Architecture
stages.

## 16. Traceability to the SDD Process

  -----------------------------------------------------------------------------
  SDD stage               How this document is used     Expected output
  ----------------------- ----------------------------- -----------------------
  1\. Define Requirements This document establishes     Approved requirements
                          product goals, scope, users,  baseline
                          functional and non-functional 
                          requirements, and acceptance  
                          criteria                      

  2\. Create              Each requirement is           Detailed specification
  Specification           translated into detailed      
                          behaviour, inputs, outputs,   
                          validation, states, and error 
                          handling                      

  3\. Design Architecture Requirements are mapped to    Architecture/design
                          components, data stores,      document
                          services, APIs, and           
                          interfaces                    

  4\. Create              Requirements and architecture Implementation plan and
  Implementation Plan     are decomposed into ordered,  task list
                          testable tasks                

  5\. Implementation      Code is developed against the Working MVP
                          approved specification and    
                          plan                          

  6\. Testing and         Tests verify each requirement Test results and
  Validation              and acceptance criterion      validated MVP

  7\. Refinement          Defects and approved          Refined MVP and updated
                          behaviour changes are         documents
                          reflected in implementation,  
                          requirements/specification,   
                          and tests                     
  -----------------------------------------------------------------------------

## 17. Change Control

This document should be treated as the requirements baseline once
reviewed and approved. If a requirement changes:

1.  Record the requested change and its reason.
2.  Identify affected requirement IDs.
3.  Assess impact on specification, architecture, implementation plan,
    code, and tests.
4.  Approve or reject the change.
5.  Update the relevant documents and acceptance tests together.

A feature must not be considered complete merely because code exists. It
is complete when its specified behaviour is implemented and its
acceptance criteria have been tested.

## 18. MVP Requirement Summary

  Category                               Count
  ----------------------------------- --------
  Phase 1 core capabilities                 12
  Phase 2 advanced capabilities              6
  Total agreed MVP capabilities         **18**
  Functional requirement statements         42
  Business rules                            10
  Non-functional requirements               25
  Acceptance checks                         22

------------------------------------------------------------------------

**End of document**

*This document defines the requirements baseline only. Detailed
workflows, exact status transitions, API contracts, database schema,
numeric thresholds, technology selection, and implementation sequencing
are to be defined in the subsequent SDD stages.*
