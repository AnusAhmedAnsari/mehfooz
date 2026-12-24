import type { HazardAssessment } from "@/features/ai-assessment/types";
import type { IncidentStatus } from "@/types/database.types";

export interface CreateCitizenReportInput {
  submissionKey: string;
  latitude: number;
  longitude: number;
  description: string | null;
  imageBytes: Uint8Array;
  declaredMimeType: string;
}

export interface ReportedIncident {
  trackingId: string;
  status: IncidentStatus;
  latitude: number;
  longitude: number;
  createdAt: string;
}

export interface CreateCitizenReportResult {
  incident: ReportedIncident;
  assessment: HazardAssessment;
  duplicateSubmission: boolean;
}

export type ReportingErrorCode =
  | "invalid_location"
  | "invalid_image"
  | "image_too_large"
  | "description_too_long"
  | "persistence_failure";

export class ReportingError extends Error {
  constructor(
    public readonly code: ReportingErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "ReportingError";
  }
}
