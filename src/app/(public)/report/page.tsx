import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ReportForm } from "@/features/reporting/ReportForm";

export default function ReportPage() {
  return (
    <>
      <SiteHeader active="report" />
      <main className="report-page page-width">
        <div className="page-intro report-intro">
          <div className="breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <span>Report a hazard</span>
          </div>
          <span className="section-kicker">CITIZEN REPORT</span>
          <h1>Help us see what you see.</h1>
          <p>
            Share a photo and a precise location. Your report will be saved for review and you’ll
            receive an ID to follow its status.
          </p>
        </div>

        <div className="report-safety-note">
          <span aria-hidden="true" className="report-safety-icon">
            !
          </span>
          <div>
            <strong>Please keep a safe distance.</strong>
            <p>
              Do not approach or touch an open manhole. If someone is in immediate danger, contact
              local emergency services.
            </p>
          </div>
        </div>

        <ReportForm />
      </main>
      <SiteFooter />
    </>
  );
}
