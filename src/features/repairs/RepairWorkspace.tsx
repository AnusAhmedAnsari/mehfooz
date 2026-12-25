"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface IncidentItem {
  id: string;
  tracking_id: string;
  status: string;
  latitude: number;
  longitude: number;
  created_at: string;
}

interface ReviewItem {
  id: string;
  submitterId: string;
  notes: string | null;
  createdAt: string;
  evidenceUrl: string;
  latitude: number | null;
  longitude: number | null;
  incident: IncidentItem;
}

interface CitizenReportItem {
  id: string;
  description: string | null;
  createdAt: string;
  evidenceUrl: string;
  incident: IncidentItem;
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <p role="alert" style={{ color: "#b43b32" }}>
      {message}
    </p>
  );
}

export function RepairWorkspace({ role, userId }: { role: "worker" | "reviewer"; userId: string }) {
  const [incidents, setIncidents] = useState<IncidentItem[]>([]);
  const [submissions, setSubmissions] = useState<ReviewItem[]>([]);
  const [citizenReports, setCitizenReports] = useState<CitizenReportItem[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");
  const submissionKeys = useRef(new Map<string, string>());

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(`/api/repairs?workspace=${role}`, { cache: "no-store" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Workspace data could not be loaded.");
      if (role === "worker") setIncidents(body.incidents);
      else {
        setSubmissions(body.submissions);
        setCitizenReports(body.citizenReports);
      }
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Workspace data could not be loaded.",
      );
    }
  }, [role]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  async function submitEvidence(event: React.FormEvent<HTMLFormElement>, incident: IncidentItem) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setError("");
    setNotice("");
    setBusyId(incident.id);
    const form = new FormData(formElement);
    const image = form.get("image");
    if (!(image instanceof File) || !image.size) {
      setError("Choose a repair photo before submitting.");
      setBusyId("");
      return;
    }
    form.set("action", "submit");
    form.set("incidentId", incident.id);
    const submissionKey = submissionKeys.current.get(incident.id) || crypto.randomUUID();
    submissionKeys.current.set(incident.id, submissionKey);
    form.set("submissionKey", submissionKey);
    try {
      const response = await fetch("/api/repairs", { method: "POST", body: form });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Repair evidence could not be submitted.");
      setNotice(
        `Evidence submitted for ${incident.tracking_id}. The incident is awaiting reviewer verification.`,
      );
      submissionKeys.current.delete(incident.id);
      formElement.reset();
      await load();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Repair evidence could not be submitted.",
      );
    } finally {
      setBusyId("");
    }
  }

  async function decide(
    event: React.FormEvent<HTMLFormElement>,
    item: ReviewItem,
    decision: "approve" | "reject" | "request_more",
  ) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusyId(item.id);
    const reason = String(new FormData(event.currentTarget).get("reason") || "").trim();
    try {
      const response = await fetch("/api/repairs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "review", repairEvidenceId: item.id, decision, reason }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Review decision could not be saved.");
      setNotice(
        `${item.incident.tracking_id}: ${body.review.status} (${decision.replace("_", " ")}).`,
      );
      await load();
    } catch (reviewError) {
      setError(
        reviewError instanceof Error ? reviewError.message : "Review decision could not be saved.",
      );
    } finally {
      setBusyId("");
    }
  }

  async function decideCitizenReport(
    event: React.FormEvent<HTMLFormElement>,
    report: CitizenReportItem,
    decision: "approve" | "reject",
  ) {
    event.preventDefault();
    setError("");
    setNotice("");
    setBusyId(report.id);
    const reason = String(new FormData(event.currentTarget).get("reason") || "").trim();
    try {
      const response = await fetch("/api/repairs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "report_review", reportId: report.id, decision, reason }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Report review could not be saved.");
      setNotice(`${report.incident.tracking_id}: report status ${body.review.status}.`);
      await load();
    } catch (reviewError) {
      setError(
        reviewError instanceof Error ? reviewError.message : "Report review could not be saved.",
      );
    } finally {
      setBusyId("");
    }
  }

  return (
    <div style={{ display: "grid", gap: 16 }}>
      {error ? <ErrorMessage message={error} /> : null}
      {notice ? <p role="status">{notice}</p> : null}
      <button
        className="button button-outline"
        disabled={Boolean(busyId)}
        onClick={() => void load()}
        type="button"
      >
        Refresh
      </button>
      {role === "worker" ? (
        incidents.length ? (
          incidents.map((incident) => (
            <article className="report-form-card" key={incident.id}>
              <h2>
                {incident.tracking_id} · {incident.status.replaceAll("_", " ")}
              </h2>
              <p>
                Reported location: {incident.latitude.toFixed(5)}, {incident.longitude.toFixed(5)}
              </p>
              <a href={`/track/${encodeURIComponent(incident.tracking_id)}`}>
                Open incident tracking
              </a>
              <form
                className="report-form"
                onSubmit={(event) => void submitEvidence(event, incident)}
              >
                <label className="field-label">
                  Repair photo
                  <input
                    accept="image/jpeg,image/png,image/webp"
                    name="image"
                    required
                    type="file"
                  />
                </label>
                <label className="field-label">
                  Repair notes
                  <textarea
                    maxLength={1000}
                    name="notes"
                    placeholder="Describe the repair for the reviewer"
                  />
                </label>
                <div className="two-column-fields">
                  <label className="field-label">
                    Latitude
                    <input max="90" min="-90" name="latitude" step="any" type="number" />
                  </label>
                  <label className="field-label">
                    Longitude
                    <input max="180" min="-180" name="longitude" step="any" type="number" />
                  </label>
                </div>
                <button
                  className="button button-primary"
                  disabled={busyId === incident.id}
                  type="submit"
                >
                  {busyId === incident.id ? "Submitting…" : "Submit repair evidence"}
                </button>
              </form>
            </article>
          ))
        ) : (
          <section className="report-form-card">
            <h2>No eligible incidents</h2>
            <p>No live incident currently accepts repair evidence.</p>
          </section>
        )
      ) : (
        <>
          {citizenReports.map((report) => (
            <article className="report-form-card" key={report.id}>
              <h2>{report.incident.tracking_id} · Citizen report awaiting review</h2>
              <p>
                Reported location: {report.incident.latitude.toFixed(5)},{" "}
                {report.incident.longitude.toFixed(5)}
              </p>
              <p>Submitted: {new Date(report.createdAt).toLocaleString()}</p>
              <p>Citizen note: {report.description || "No note provided."}</p>
              {/* This temporary URL is issued only to an authenticated reviewer by the server. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={`Citizen evidence for ${report.incident.tracking_id}`}
                src={report.evidenceUrl}
                style={{ maxHeight: 360, maxWidth: "100%", objectFit: "contain" }}
              />
              <form
                className="report-form"
                onSubmit={(event) => {
                  const submitter = (event.nativeEvent as SubmitEvent).submitter;
                  if (
                    submitter instanceof HTMLButtonElement &&
                    ["approve", "reject"].includes(submitter.value)
                  ) {
                    void decideCitizenReport(
                      event,
                      report,
                      submitter.value as "approve" | "reject",
                    );
                  }
                }}
              >
                <label className="field-label">
                  Review reason
                  <textarea
                    maxLength={1000}
                    name="reason"
                    placeholder="Required for report triage"
                    required
                  />
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  <button
                    className="button button-primary"
                    disabled={busyId === report.id}
                    name="decision"
                    type="submit"
                    value="approve"
                  >
                    Accept as an open incident
                  </button>
                  <button
                    className="button button-outline"
                    disabled={busyId === report.id}
                    name="decision"
                    type="submit"
                    value="reject"
                  >
                    Reject report
                  </button>
                </div>
              </form>
            </article>
          ))}
          {submissions.map((item) => (
            <article className="report-form-card" key={item.id}>
              <h2>
                {item.incident.tracking_id} · {item.incident.status.replaceAll("_", " ")}
              </h2>
              <p>
                Original location: {item.incident.latitude.toFixed(5)},{" "}
                {item.incident.longitude.toFixed(5)}
              </p>
              <p>Repair submitted: {new Date(item.createdAt).toLocaleString()}</p>
              <p>Repair notes: {item.notes || "No notes provided."}</p>
              <p>
                Worker:{" "}
                {item.submitterId === userId ? "Your submission" : "Authorized worker submission"}
              </p>
              {/* This temporary URL is issued only to an authenticated reviewer by the server. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                alt={`Repair evidence for ${item.incident.tracking_id}`}
                src={item.evidenceUrl}
                style={{ maxHeight: 360, maxWidth: "100%", objectFit: "contain" }}
              />
              {item.latitude !== null && item.longitude !== null ? (
                <p>
                  Repair location: {item.latitude.toFixed(5)}, {item.longitude.toFixed(5)}
                </p>
              ) : null}
              <form
                className="report-form"
                onSubmit={(event) => {
                  const submitter = (event.nativeEvent as SubmitEvent).submitter;
                  if (
                    submitter instanceof HTMLButtonElement &&
                    ["approve", "reject", "request_more"].includes(submitter.value)
                  ) {
                    void decide(
                      event,
                      item,
                      submitter.value as "approve" | "reject" | "request_more",
                    );
                  }
                }}
              >
                <label className="field-label">
                  Decision reason
                  <textarea
                    maxLength={1000}
                    name="reason"
                    placeholder="Required for approval, rejection, or request for more evidence"
                    required
                  />
                </label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {item.submitterId !== userId ? (
                    <button
                      className="button button-primary"
                      disabled={busyId === item.id}
                      name="decision"
                      type="submit"
                      value="approve"
                    >
                      Approve
                    </button>
                  ) : null}
                  <button
                    className="button button-outline"
                    disabled={busyId === item.id}
                    name="decision"
                    type="submit"
                    value="reject"
                  >
                    Reject
                  </button>
                  <button
                    className="button button-outline"
                    disabled={busyId === item.id}
                    name="decision"
                    type="submit"
                    value="request_more"
                  >
                    Request more evidence
                  </button>
                </div>
              </form>
            </article>
          ))}
          {!citizenReports.length && !submissions.length ? (
            <section className="report-form-card">
              <h2>Review queue is clear</h2>
              <p>No citizen reports or repair submissions are awaiting review.</p>
            </section>
          ) : null}
        </>
      )}
    </div>
  );
}
