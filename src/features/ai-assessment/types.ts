import type { AiClassification, AiServiceStatus } from "@/types/database.types";

export interface HazardAssessment {
  serviceStatus: AiServiceStatus;
  classification: AiClassification | null;
  confidence: number | null;
  reason: string | null;
  model: string | null;
  assessedAt: string | null;
}
