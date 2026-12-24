import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

const steps = [
  {
    number: "01",
    title: "Report from a safe distance",
    description: "Add a photograph and confirm the location with GPS or a map pin.",
  },
  {
    number: "02",
    title: "AI helps assess the image",
    description: "An AI estimate supports triage. It is not a safety decision or proof.",
  },
  {
    number: "03",
    title: "Follow the incident",
    description: "Use your tracking ID to see the current report status and location.",
  },
];

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero-section">
          <div className="hero-inner page-width">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="eyebrow-dot" />
                Community-powered public safety
              </div>
              <h1>
                Spot a hazard.
                <br />
                <span>Help make it safer.</span>
              </h1>
              <p className="hero-lede">
                Mehfooz helps people report uncovered manholes, share a precise location, and follow
                the report through review.
              </p>
              <div className="hero-actions">
                <Link className="button button-primary" href="/report">
                  Report a hazard <span aria-hidden="true">↗</span>
                </Link>
                <Link className="button button-outline" href="/map">
                  <span aria-hidden="true" className="button-pin">
                    ⌖
                  </span>
                  View live map
                </Link>
              </div>
              <div className="hero-reassurance">
                <span aria-hidden="true" className="reassurance-check">
                  ✓
                </span>
                <span>Quick to report. Clear to follow. Human-reviewed.</span>
              </div>
            </div>

            <div aria-label="Illustration of a community hazard report" className="hero-art">
              <div className="art-sun" />
              <div className="art-road">
                <span className="road-line road-line-one" />
                <span className="road-line road-line-two" />
                <span className="road-line road-line-three" />
              </div>
              <div className="art-sidewalk" />
              <div className="art-tree art-tree-one">
                <i />
                <b />
              </div>
              <div className="art-tree art-tree-two">
                <i />
                <b />
              </div>
              <div className="art-marker-card">
                <span className="art-marker-icon">!</span>
                <span>
                  <strong>Report it. Track it.</strong>
                  <small>A safer route starts here.</small>
                </span>
                <span className="art-live-dot" />
              </div>
              <div className="art-caption">Illustration · no live incident shown</div>
            </div>
          </div>
          <div className="hero-bottom page-width">
            <span className="hero-bottom-label">A clearer path from sighting to resolution</span>
            <span className="hero-bottom-line" />
            <span className="hero-bottom-tag">
              Detect early. Report instantly. Verify resolution.
            </span>
          </div>
        </section>

        <section className="how-section page-width" id="how-it-works">
          <div className="section-heading">
            <div>
              <span className="section-kicker">HOW MEHFOOZ WORKS</span>
              <h2>One report can make a difference.</h2>
            </div>
            <p>
              Clear location, useful evidence, and a status you can check later. No guesswork about
              what happened next.
            </p>
          </div>
          <div className="steps-grid">
            {steps.map((step) => (
              <article className="step-card" key={step.number}>
                <span className="step-number">{step.number}</span>
                <div className="step-rule" />
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="safety-section page-width">
          <div aria-hidden="true" className="safety-icon">
            <svg viewBox="0 0 32 32" fill="none">
              <path d="M16 4 29 27H3L16 4Z" stroke="currentColor" strokeWidth="1.8" />
              <path
                d="M16 12v7m0 3v.2"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2.2"
              />
            </svg>
          </div>
          <div className="safety-copy">
            <span className="section-kicker">YOUR SAFETY COMES FIRST</span>
            <h2>See a hazard? Keep your distance.</h2>
            <p>
              Do not approach, touch, or try to cover an open manhole. Report it from a safe
              distance. If someone is in immediate danger, contact local emergency services
              directly.
            </p>
          </div>
          <Link className="button button-dark safety-cta" href="/report">
            Start a report <span aria-hidden="true">↗</span>
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
