import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="tracking-page page-width">
        <div className="tracking-error-card">
          <span className="section-kicker">REPORT LOOKUP</span>
          <h1>We couldn’t find that report.</h1>
          <p>
            Check the tracking ID and try again. We don’t reveal whether a private or unavailable
            record exists.
          </p>
          <Link className="button button-dark" href="/map">
            Back to the incident map
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
