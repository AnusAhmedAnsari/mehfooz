import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="page-width" style={{ minHeight: "65vh", paddingBlock: "48px" }}>
        <div className="page-intro">
          <span className="section-kicker">REVIEWER WORKSPACE</span>
          <h1>Resolution review</h1>
          <p>
            Reviewers must sign in with a Supabase account assigned the reviewer role in
            app_metadata.
          </p>
        </div>
        <section className="report-form-card">
          <h2>Approval policy</h2>
          <p>
            Approve, reject, or request more evidence. A reviewer cannot approve their own repair
            submission.
          </p>
          <Link className="button button-primary" href="/reviewer/queue">
            Open review queue
          </Link>
        </section>
      </main>
    </>
  );
}
