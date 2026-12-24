import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link aria-label="Mehfooz home" className="footer-brand" href="/">
          mehfooz<span>.</span>
        </Link>
        <p>Detect early. Report instantly. Verify resolution.</p>
        <span className="footer-note">A community safety initiative</span>
      </div>
    </footer>
  );
}
