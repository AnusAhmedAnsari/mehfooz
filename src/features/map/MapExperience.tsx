"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MapLoader } from "@/features/map/MapLoader";
import { getIncidentStatusPresentation } from "@/features/incidents/types";
import type { PublicIncident } from "@/features/incidents/types";
import { mapConfig } from "@/config/map.config";

export function MapExperience({
  incidents,
  unavailable = false,
}: {
  incidents: PublicIncident[];
  unavailable?: boolean;
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<PublicIncident | null>(null);
  const [trackingId, setTrackingId] = useState("");

  const center = useMemo<[number, number]>(() => {
    if (selected) return [selected.latitude, selected.longitude];
    if (incidents[0]) return [incidents[0].latitude, incidents[0].longitude];
    return mapConfig.initialCenter;
  }, [incidents, selected]);

  function trackReport(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = trackingId.trim().toUpperCase();
    if (normalized) router.push(`/track/${encodeURIComponent(normalized)}`);
  }

  return (
    <>
      <div className="map-page-toolbar">
        <div className="map-count">
          <span aria-hidden="true" className="map-count-icon">
            ⌖
          </span>
          <span>
            <strong>{incidents.length}</strong>
            <small>reported incidents shown</small>
          </span>
        </div>
        <form className="track-search" onSubmit={trackReport}>
          <label className="visually-hidden" htmlFor="tracking-search">
            Enter your incident tracking ID
          </label>
          <input
            id="tracking-search"
            onChange={(event) => setTrackingId(event.currentTarget.value)}
            placeholder="Enter tracking ID"
            value={trackingId}
          />
          <button type="submit">
            Track <span aria-hidden="true">↗</span>
          </button>
        </form>
      </div>

      {unavailable ? (
        <div className="inline-notice" role="status">
          <span aria-hidden="true">i</span>
          <p>
            Incident data is not connected right now. No sample reports are shown; connect the
            project database to load real reports.
          </p>
        </div>
      ) : null}

      <div className="map-layout">
        <section aria-label="Reported incident locations" className="public-map-frame">
          <MapLoader center={center} incidents={incidents} onIncidentSelect={setSelected} />
          <div className="map-legend">
            <strong>Status key</strong>
            <span>
              <i className="legend-dot legend-red" />
              Needs review / open
            </span>
            <span>
              <i className="legend-dot legend-amber" />
              Action pending
            </span>
            <span>
              <i className="legend-dot legend-blue" />
              Repair verification
            </span>
            <span>
              <i className="legend-dot legend-green" />
              Verified resolved
            </span>
          </div>
        </section>

        <aside className="map-side-panel">
          {selected ? (
            <article className="selected-incident-card">
              <div className="panel-topline">
                <span className="section-kicker">SELECTED REPORT</span>
                <button className="text-button" onClick={() => setSelected(null)} type="button">
                  Clear
                </button>
              </div>
              <h2>{selected.tracking_id}</h2>
              <StatusBadge status={selected.status} />
              <p className="selected-coordinates">
                {selected.latitude.toFixed(5)}, {selected.longitude.toFixed(5)}
              </p>
              <Link
                className="button button-dark button-full"
                href={`/track/${encodeURIComponent(selected.tracking_id)}`}
              >
                View report status <span aria-hidden="true">↗</span>
              </Link>
            </article>
          ) : null}

          <div className="map-list-heading">
            <div>
              <span className="section-kicker">REPORTS</span>
              <h2>Recent activity</h2>
            </div>
            <span className="result-count">{incidents.length}</span>
          </div>

          {incidents.length ? (
            <div className="incident-list">
              {incidents.map((incident) => (
                <button
                  aria-pressed={selected?.tracking_id === incident.tracking_id}
                  className={
                    selected?.tracking_id === incident.tracking_id
                      ? "incident-list-item selected"
                      : "incident-list-item"
                  }
                  key={incident.tracking_id}
                  onClick={() => setSelected(incident)}
                  type="button"
                >
                  <span className="incident-list-icon" aria-hidden="true">
                    ⌖
                  </span>
                  <span className="incident-list-copy">
                    <strong>{incident.tracking_id}</strong>
                    <StatusBadge status={incident.status} />
                    <small>
                      {new Date(incident.created_at).toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </small>
                  </span>
                  <span aria-hidden="true" className="incident-list-arrow">
                    ↗
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="map-empty-state">
              <span aria-hidden="true" className="empty-map-icon">
                ⌖
              </span>
              <h3>{unavailable ? "Reports unavailable" : "No reports yet"}</h3>
              <p>
                {unavailable
                  ? "Try again after the database connection is configured."
                  : "When citizens submit a report, its public status will appear here."}
              </p>
            </div>
          )}
        </aside>
      </div>
      <p className="map-disclaimer">
        Map pins show reports submitted to Mehfooz, not independently confirmed hazards or official
        authority registrations.
      </p>
    </>
  );
}

function StatusBadge({ status }: { status: PublicIncident["status"] }) {
  const presentation = getIncidentStatusPresentation(status);
  return (
    <span className={`status-badge status-${presentation.tone}`}>
      <i aria-hidden="true" /> {presentation.label}
    </span>
  );
}
