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
          <span className="section-kicker">CITIZEN ACCOUNT</span>
          <h1>Create an account</h1>
          <p>Account registration does not grant worker or reviewer privileges.</p>
        </div>
        {hasSupabasePublicEnvironment() ? (
          <AuthForm mode="register" />
        ) : (
          <section className="report-form-card">
            <h2>Registration is not configured</h2>
            <p>Set the Supabase public URL and publishable key in your local environment.</p>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
