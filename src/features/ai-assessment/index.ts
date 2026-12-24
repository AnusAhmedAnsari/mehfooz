import "server-only";

import { AiProviderError } from "@/lib/ai/errors";
import { createGeminiAdapter } from "@/lib/ai/gemini-adapter";
import type { AiClassification } from "@/types/database.types";
import type { HazardAssessment } from "@/features/ai-assessment/types";

interface GeminiHazardResponse {
  classification: AiClassification;
  confidence: number;
  reason: string;
  detected_condition?: string;
}

const responseSchema = {
  type: "OBJECT",
  properties: {
    classification: {
      type: "STRING",
      enum: ["likely_hazard", "uncertain", "unlikely"],
    },
    confidence: { type: "NUMBER", minimum: 0, maximum: 1 },
    reason: { type: "STRING" },
    detected_condition: { type: "STRING" },
  },
  required: ["classification", "confidence", "reason"],
};

function isGeminiHazardResponse(value: unknown): value is GeminiHazardResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const result = value as Record<string, unknown>;
  return (
    (result.classification === "likely_hazard" ||
      result.classification === "uncertain" ||
      result.classification === "unlikely") &&
    typeof result.confidence === "number" &&
    Number.isFinite(result.confidence) &&
    result.confidence >= 0 &&
    result.confidence <= 1 &&
    typeof result.reason === "string"
  );
}

export async function assessHazardImage(
  bytes: Uint8Array,
  mimeType: string,
): Promise<HazardAssessment> {
  const model = process.env.AI_MODEL?.trim() || null;
  const assessedAt = new Date().toISOString();

  try {
    const adapter = createGeminiAdapter();
    const result = await adapter.generateStructuredOutput<unknown>({
      instruction:
        "Assess this citizen-submitted photograph for a visible uncovered, open, " +
        "damaged, or otherwise dangerous manhole. Return only the requested JSON. " +
        "Use likely_hazard when visual evidence supports a hazard, uncertain when " +
        "the image is ambiguous or insufficient, and unlikely when the image does " +
        "not support a manhole hazard report. Confidence is a model-reported score, " +
        "not calibrated proof. Never describe the location as safe or claim that a " +
        "real-world hazard is absent.",
      image: { bytes, mimeType },
      responseSchema,
    });

    if (!isGeminiHazardResponse(result)) {
      return {
        serviceStatus: "invalid_response",
        classification: null,
        confidence: null,
        reason: null,
        model,
        assessedAt,
      };
    }

    return {
      serviceStatus: "success",
      classification: result.classification,
      confidence: result.confidence,
      reason: result.reason.trim().slice(0, 1000),
      model,
      assessedAt,
    };
  } catch (error) {
    return {
      serviceStatus:
        error instanceof AiProviderError && error.code === "invalid_response"
          ? "invalid_response"
          : "unavailable",
      classification: null,
      confidence: null,
      reason: null,
      model,
      assessedAt,
    };
  }
}
