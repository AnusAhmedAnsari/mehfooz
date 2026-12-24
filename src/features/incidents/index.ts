import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { PublicIncident } from "@/features/incidents/types";

const publicIncidentFields =
  "tracking_id,status,latitude,longitude,ai_service_status,ai_classification,ai_confidence,ai_reason,created_at";

export async function listPublicIncidents(): Promise<PublicIncident[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("incidents")
    .select(publicIncidentFields)
    .neq("status", "REJECTED")
    .order("created_at", { ascending: false })
    .limit(200);

  if (error) {
    throw new Error("Incident summaries are temporarily unavailable.");
  }

  return data;
}

export async function getPublicIncidentByTrackingId(
  trackingId: string,
): Promise<PublicIncident | null> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("incidents")
    .select(publicIncidentFields)
    .eq("tracking_id", trackingId.toUpperCase())
    .maybeSingle();

  if (error) {
    throw new Error("Incident tracking is temporarily unavailable.");
  }

  return data;
}
