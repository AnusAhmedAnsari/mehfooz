import type { Database, IncidentStatus } from "@/types/database.types";

export type PublicIncident = Pick<
  Database["public"]["Tables"]["incidents"]["Row"],
  | "tracking_id"
  | "status"
  | "latitude"
  | "longitude"
  | "ai_service_status"
  | "ai_classification"
  | "ai_confidence"
  | "ai_reason"
  | "created_at"
>;

export interface IncidentStatusPresentation {
  label: string;
  tone: "red" | "amber" | "blue" | "green";
}

export function getIncidentStatusPresentation(status: IncidentStatus): IncidentStatusPresentation {
  switch (status) {
    case "COMPLAINT_PENDING":
    case "COMPLAINT_SUBMITTED":
      return { label: "Action pending", tone: "amber" };
    case "REPAIR_PENDING":
      return { label: "Repair verification", tone: "blue" };
    case "RESOLVED":
      return { label: "Verified resolved", tone: "green" };
    case "REJECTED":
      return { label: "Report rejected", tone: "red" };
    case "OPEN":
      return { label: "Open hazard", tone: "red" };
    case "REOPENED":
      return { label: "Reopened", tone: "red" };
    case "NEEDS_REVIEW":
      return { label: "Needs review", tone: "red" };
  }
}
