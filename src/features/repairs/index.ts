import "server-only";

import { hasSupabasePublicEnvironment } from "@/config/environment";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type WorkspaceRole = "worker" | "reviewer";
export type WorkspaceAccess = {
  status: "unconfigured" | "signed_out" | "forbidden" | "unavailable" | "allowed";
  userId?: string;
};

export async function getWorkspaceAccess(role: WorkspaceRole): Promise<WorkspaceAccess> {
  if (!hasSupabasePublicEnvironment()) return { status: "unconfigured" };
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.getUser();
  if (error) return { status: "unavailable" };
  if (!data.user) return { status: "signed_out" };
  return data.user.app_metadata.role === role
    ? { status: "allowed", userId: data.user.id }
    : { status: "forbidden" };
}
