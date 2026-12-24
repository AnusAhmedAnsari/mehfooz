import Link from "next/link";

export function SiteHeader({ active }: { active?: "report" | "map" }) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link aria-label="Mehfooz home" className="brand" href="/">
          <span aria-hidden="true" className="brand-symbol">
            <svg viewBox="0 0 32 32" fill="none">
              <path
                d="M16 3.5 27 8v7.1c0 6.4-4.5 10.8-11 13.4C9.5 25.9 5 21.5 5 15.1V8l11-4.5Z"
                fill="currentColor"
                opacity=".16"
              />
              <path
                d="M16 3.5 27 8v7.1c0 6.4-4.5 10.8-11 13.4C9.5 25.9 5 21.5 5 15.1V8l11-4.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path
                d="M10.2 17.2h11.6M13 13.2h6M13 21.2h6"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
            </svg>
          </span>
          <span className="brand-copy">
            <strong>mehfooz</strong>
            <small>Safer streets, together</small>
          </span>
        </Link>

        <nav aria-label="Main navigation" className="main-nav">
          <Link className={active === "map" ? "nav-link active" : "nav-link"} href="/map">
            Live map
          </Link>
          <Link href="/#how-it-works" className="nav-link">
            How it works
          </Link>
          <Link className="nav-track" href="/map#track">
            Track a report
          </Link>
          <Link className="button button-small button-dark" href="/report">
            Report a hazard <span aria-hidden="true">↗</span>
          </Link>
        </nav>
      </div>
    </header>
  );
}
