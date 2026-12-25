import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { RepairWorkspace } from "@/features/repairs/RepairWorkspace";
import { getWorkspaceAccess, type WorkspaceRole } from "@/features/repairs";

export async function WorkspacePage({ role }: { role: WorkspaceRole }) {
  const access = await getWorkspaceAccess(role);
  const title = role === "worker" ? "Worker workspace" : "Reviewer workspace";
  const text = {
    unconfigured:
      "Supabase is not configured. Set the required public environment variables and apply the database migrations.",
    signed_out: "Sign in with your Mehfooz account to continue.",
    forbidden: `This account does not have the ${role} role in server-managed app_metadata.`,
    unavailable: "Supabase authentication is temporarily unavailable. Try again shortly.",
  } as const;

  return (
    <>
      <SiteHeader />
      <main className="page-width" style={{ minHeight: "65vh", paddingBlock: 48 }}>
        <div className="page-intro">
          <span className="section-kicker">{role.toUpperCase()} WORKSPACE</span>
          <h1>{title}</h1>
          <p>
            {role === "worker"
              ? "Select an eligible live incident, add repair evidence and notes, then submit it for independent verification."
              : "Review real repair evidence. Approvals resolve incidents; rejection reopens them; requests for more evidence keep review pending."}
          </p>
        </div>
        {access.status === "allowed" && access.userId ? (
          <RepairWorkspace role={role} userId={access.userId} />
        ) : (
          <section className="report-form-card">
            <h2>
              {access.status === "forbidden" ? "Role access required" : "Workspace unavailable"}
            </h2>
            <p>{text[access.status as keyof typeof text]}</p>
            {access.status === "signed_out" ? (
              <Link className="button button-primary" href="/login">
                Sign in
              </Link>
            ) : null}
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
