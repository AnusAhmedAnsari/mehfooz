import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdminEnvironment } from "@/config/server-environment";
import type { Database } from "@/types/database.types";

let adminClient: SupabaseClient<Database> | undefined;

/**
 * Use only for explicitly privileged administrative operations.
 * Ordinary requests must use the cookie-bound server client and RLS.
 */
export function createSupabaseAdminClient(): SupabaseClient<Database> {
  if (adminClient) {
    return adminClient;
  }

  const { url, secretKey } = getSupabaseAdminEnvironment();
  adminClient = createClient<Database>(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });

  return adminClient;
}
