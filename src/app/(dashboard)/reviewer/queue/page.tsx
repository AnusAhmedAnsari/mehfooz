import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="page-width" style={{ minHeight: "65vh", paddingBlock: "48px" }}>
        <div className="page-intro">
          <div className="breadcrumb">
            <Link href="/reviewer">Reviewer</Link>
            <span>/</span>
            <span>Queue</span>
          </div>
          <span className="section-kicker">REVIEW QUEUE</span>
          <h1>Pending repair evidence</h1>
          <p>Repair evidence appears here when worker and Supabase configuration is complete.</p>
        </div>
        <section className="report-form-card">
          <h2>No live queue available</h2>
          <p>
            The public MVP does not contain sample repair records. This state is expected until real
            evidence is submitted through a configured environment.
          </p>
        </section>
      </main>
    </>
  );
}
