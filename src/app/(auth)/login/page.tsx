import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { AuthForm } from "@/features/authentication/AuthForm";
import { hasSupabasePublicEnvironment } from "@/config/environment";

export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="page-width" style={{ maxWidth: 620, minHeight: "65vh", paddingBlock: 48 }}>
        <div className="page-intro">
          <span className="section-kicker">MEHFOOZ ACCOUNT</span>
          <h1>Sign in</h1>
          <p>Use your Supabase account to access an assigned worker or reviewer workspace.</p>
        </div>
        {hasSupabasePublicEnvironment() ? (
          <AuthForm mode="login" />
        ) : (
          <section className="report-form-card">
            <h2>Sign-in is not configured</h2>
            <p>Set the Supabase public URL and publishable key in your local environment.</p>
            <Link href="/map">Return to incident map</Link>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
