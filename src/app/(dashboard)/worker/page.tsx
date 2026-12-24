import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="page-width" style={{ minHeight: "65vh", paddingBlock: "48px" }}>
        <div className="page-intro">
          <span className="section-kicker">WORKER WORKSPACE</span>
          <h1>Repair evidence portal</h1>
          <p>
            Workers must sign in with a Supabase account assigned the worker role in app_metadata.
          </p>
        </div>
        <section className="report-form-card">
          <h2>Before submitting evidence</h2>
          <p>
            Upload a clear photo from a safe position and confirm the repaired location. Evidence
            submission requires a configured Supabase session and worker authorization.
          </p>
          <Link className="button button-primary" href="/map">
            View incidents
          </Link>
        </section>
      </main>
    </>
  );
}
