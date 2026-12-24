import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getPublicIncidentByTrackingId } from "@/features/incidents";
import { getIncidentStatusPresentation } from "@/features/incidents/types";
import type { AiClassification } from "@/types/database.types";

export const dynamic = "force-dynamic";

interface TrackPageProps {
  params: Promise<{ incidentId: string }>;
}

const classificationCopy: Record<AiClassification, string> = {
  likely_hazard: "The image appears to show a likely hazard.",
  uncertain: "The image assessment was uncertain.",
  unlikely: "The image did not clearly support a manhole hazard.",
};

export default async function TrackPage({ params }: TrackPageProps) {
  const { incidentId } = await params;
  let incident;

  try {
    incident = await getPublicIncidentByTrackingId(incidentId);
  } catch {
    return (
      <>
        <SiteHeader />
        <main className="tracking-page page-width">
          <div className="tracking-error-card">
            <span className="section-kicker">TRACK A REPORT</span>
            <h1>Tracking is temporarily unavailable.</h1>
            <p>Incident data could not be reached. Please try again shortly.</p>
            <Link className="button button-dark" href="/map">
              Back to the incident map
            </Link>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  if (!incident) notFound();
  const presentation = getIncidentStatusPresentation(incident.status);
  const assessedPercent =
    incident.ai_confidence === null ? null : Math.round(incident.ai_confidence * 100);

  return (
    <>
      <SiteHeader />
      <main className="tracking-page page-width">
        <div className="breadcrumb">
          <Link href="/">Home</Link>
          <span>/</span>
          <Link href="/map">Incident map</Link>
          <span>/</span>
          <span>Tracking</span>
        </div>
        <div className="tracking-head">
          <div>
            <span className="section-kicker">REPORT TRACKING</span>
            <h1>Your report has a place.</h1>
            <p>Here is the latest status recorded by Mehfooz.</p>
          </div>
          <Link className="button button-outline" href="/map">
            View incident map
          </Link>
        </div>

        <section className="tracking-card">
          <div className="tracking-card-top">
            <div>
              <span className="tracking-id-label">MEHFOOZ TRACKING ID</span>
              <h2>{incident.tracking_id}</h2>
            </div>
            <span className={`status-badge status-${presentation.tone}`}>
              <i aria-hidden="true" /> {presentation.label}
            </span>
          </div>
          <div className="tracking-divider" />
          <div className="tracking-details-grid">
            <div className="tracking-detail">
              <span>Submitted to Mehfooz</span>
              <strong>
                {new Date(incident.created_at).toLocaleString(undefined, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </strong>
            </div>
            <div className="tracking-detail">
              <span>Reported location</span>
              <strong>
                {incident.latitude.toFixed(5)}, {incident.longitude.toFixed(5)}
              </strong>
              <a
                href={`https://www.openstreetmap.org/?mlat=${incident.latitude}&mlon=${incident.longitude}#map=17/${incident.latitude}/${incident.longitude}`}
                rel="noreferrer"
                target="_blank"
              >
                Open in OpenStreetMap ↗
              </a>
            </div>
          </div>
        </section>

        <div className="tracking-lower-grid">
          <section className="tracking-info-card">
            <span className="section-kicker">WHAT THIS STATUS MEANS</span>
            <h2>{presentation.label}</h2>
            <p>
              {incident.status === "NEEDS_REVIEW"
                ? "Your report is recorded and is awaiting human review. An AI estimate does not accept or reject a report."
                : incident.status === "RESOLVED"
                  ? "A reviewer marked the submitted repair as verified. This status reflects Mehfooz review, not a guarantee about surrounding conditions."
                  : incident.status === "REJECTED"
                    ? "A reviewer did not accept this report into the active incident workflow. Its tracking record remains available."
                    : "This is the latest incident status recorded in Mehfooz. Status changes are made through the incident review workflow."}
            </p>
          </section>

          <section className="ai-result-card">
            <div className="ai-card-icon" aria-hidden="true">
              ✳
            </div>
            <span className="section-kicker">IMAGE ASSESSMENT</span>
            {incident.ai_service_status === "success" && incident.ai_classification ? (
              <>
                <h2>AI estimate · advisory</h2>
                <p>{classificationCopy[incident.ai_classification]}</p>
                {incident.ai_reason ? <p className="ai-reason">“{incident.ai_reason}”</p> : null}
                {assessedPercent !== null ? (
                  <div className="confidence-row">
                    <span>Model-reported confidence</span>
                    <strong>{assessedPercent}%</strong>
                  </div>
                ) : null}
                <small>Not calibrated proof and not a real-world safety determination.</small>
              </>
            ) : (
              <>
                <h2>
                  {incident.ai_service_status === "pending"
                    ? "Assessment pending"
                    : "Assessment unavailable"}
                </h2>
                <p>
                  {incident.ai_service_status === "pending"
                    ? "No assessment result is recorded yet. Human review is still required."
                    : "A usable AI result was not recorded. Human review is still required."}
                </p>
              </>
            )}
          </section>
        </div>

        <div className="tracking-notice">
          <span aria-hidden="true">i</span>
          <p>
            This confirms receipt by Mehfooz only. It is not confirmation that a government
            department or emergency service has received the report.
          </p>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
