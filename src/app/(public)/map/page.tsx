import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import type { PublicIncident } from "@/features/incidents/types";
import { listPublicIncidents } from "@/features/incidents";
import { MapExperience } from "@/features/map/MapExperience";

export const dynamic = "force-dynamic";

export default async function MapPage() {
  let incidents: PublicIncident[] = [];
  let unavailable = false;

  try {
    incidents = await listPublicIncidents();
  } catch {
    unavailable = true;
  }

  return (
    <>
      <SiteHeader active="map" />
      <main className="map-page page-width">
        <div className="page-intro map-intro">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Incident map</span>
          </div>
          <span className="section-kicker">COMMUNITY INCIDENT MAP</span>
          <h1>See reports. Follow progress.</h1>
          <p>
            Explore community-submitted incident locations and their latest reported status. Every
            marker is a report, not a safety guarantee.
          </p>
        </div>
        <div className="pilot-coverage-note">
          <span aria-hidden="true">i</span>
          <p>
            Pilot coverage is being configured. This map does not represent complete city-wide
            reporting coverage.
          </p>
        </div>
        <MapExperience incidents={incidents} unavailable={unavailable} />
      </main>
      <SiteFooter />
    </>
  );
}
