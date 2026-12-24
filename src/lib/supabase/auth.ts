import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getSupabaseSession() {
  const supabase = await createSupabaseServerClient();
  return supabase.auth.getSession();
}

export async function getSupabaseUser() {
  const supabase = await createSupabaseServerClient();
  return supabase.auth.getUser();
}

export async function requireAuthenticatedUser() {
  const { data, error } = await getSupabaseUser();

  if (error || !data.user) {
    throw new Error("Authentication is required for this operation.");
  }

  return data.user;
}
