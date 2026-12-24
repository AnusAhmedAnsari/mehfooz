"use client";

import { createBrowserClient } from "@supabase/ssr";
import { getSupabasePublicEnvironment } from "@/config/environment";
import type { Database } from "@/types/database.types";

const { url, publishableKey } = getSupabasePublicEnvironment();

export const supabase = createBrowserClient<Database>(url, publishableKey);
