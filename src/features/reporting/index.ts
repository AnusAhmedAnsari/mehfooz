import "server-only";

import sharp from "sharp";
import { assessHazardImage } from "@/features/ai-assessment";
import {
  REPORT_DESCRIPTION_MAX_LENGTH,
  REPORT_IMAGE_MIN_DIMENSION,
  REPORT_IMAGE_POLICY,
} from "@/features/reporting/policy";
import {
  ReportingError,
  type CreateCitizenReportInput,
  type CreateCitizenReportResult,
} from "@/features/reporting/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { privateStorageBuckets } from "@/lib/storage/config";
import { validateImageBytes } from "@/lib/storage/validation";

function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

function toResult(
  incident: {
    incident_id?: string;
    tracking_id: string;
    status: CreateCitizenReportResult["incident"]["status"];
    latitude: number;
    longitude: number;
    created_at: string;
    ai_service_status: CreateCitizenReportResult["assessment"]["serviceStatus"];
    ai_classification: CreateCitizenReportResult["assessment"]["classification"];
    ai_confidence: number | null;
    ai_reason: string | null;
    ai_model: string | null;
    ai_assessed_at: string | null;
  },
  duplicateSubmission: boolean,
): CreateCitizenReportResult {
  return {
    incident: {
      trackingId: incident.tracking_id,
      status: incident.status,
      latitude: incident.latitude,
      longitude: incident.longitude,
      createdAt: incident.created_at,
    },
    assessment: {
      serviceStatus: incident.ai_service_status,
      classification: incident.ai_classification,
      confidence: incident.ai_confidence,
      reason: incident.ai_reason,
      model: incident.ai_model,
      assessedAt: incident.ai_assessed_at,
    },
    duplicateSubmission,
  };
}

async function validateAndReadImage(
  bytes: Uint8Array,
  declaredMimeType: string,
): Promise<"image/jpeg" | "image/png" | "image/webp"> {
  const validation = validateImageBytes(bytes, declaredMimeType, REPORT_IMAGE_POLICY);

  if (!validation.valid) {
    if (validation.reason === "too_large") {
      throw new ReportingError("image_too_large", "Choose an image smaller than 10 MB.");
    }

    throw new ReportingError("invalid_image", "Use a readable JPEG, PNG, or WebP image.");
  }

  try {
    const image = sharp(Buffer.from(bytes), { limitInputPixels: 40_000_000 });
    const metadata = await image.metadata();
    await image.stats();

    if (
      !metadata.width ||
      !metadata.height ||
      metadata.width < REPORT_IMAGE_MIN_DIMENSION ||
      metadata.height < REPORT_IMAGE_MIN_DIMENSION
    ) {
      throw new Error("Image dimensions are below the configured minimum.");
    }

    const expectedFormat = {
      "image/jpeg": "jpeg",
      "image/png": "png",
      "image/webp": "webp",
    }[validation.detectedMimeType];

    if (metadata.format !== expectedFormat) {
      throw new Error("Image format does not match its content.");
    }
  } catch {
    throw new ReportingError(
      "invalid_image",
      "This image could not be read. Choose another image.",
    );
  }

  return validation.detectedMimeType;
}

export async function createCitizenReport(
  input: CreateCitizenReportInput,
): Promise<CreateCitizenReportResult> {
  if (
    !Number.isFinite(input.latitude) ||
    input.latitude < -90 ||
    input.latitude > 90 ||
    !Number.isFinite(input.longitude) ||
    input.longitude < -180 ||
    input.longitude > 180
  ) {
    throw new ReportingError("invalid_location", "Enter a valid map location.");
  }

  if (!isUuid(input.submissionKey)) {
    throw new ReportingError("persistence_failure", "The report could not be started.");
  }

  const description = input.description?.trim() || null;
  if (description && description.length > REPORT_DESCRIPTION_MAX_LENGTH) {
    throw new ReportingError(
      "description_too_long",
      `Keep the description to ${REPORT_DESCRIPTION_MAX_LENGTH} characters or fewer.`,
    );
  }

  const mimeType = await validateAndReadImage(input.imageBytes, input.declaredMimeType);
  const supabase = await createSupabaseServerClient();
  const { data: previousReports, error: lookupError } = await supabase.rpc(
    "lookup_citizen_report",
    { p_submission_key: input.submissionKey },
  );

  if (lookupError || !previousReports) {
    throw new ReportingError("persistence_failure", "Reports are temporarily unavailable.");
  }

  const previousReport = previousReports[0];
  if (previousReport) {
    return toResult(previousReport, true);
  }

  const evidencePath = `citizen/${input.submissionKey}/evidence`;
  await supabase.storage
    .from(privateStorageBuckets.reportPhotos)
    .upload(evidencePath, Buffer.from(input.imageBytes), {
      contentType: mimeType,
      upsert: false,
    });

  const { data: submittedReports, error: submissionError } = await supabase.rpc(
    "submit_citizen_report",
    {
      p_submission_key: input.submissionKey,
      p_latitude: input.latitude,
      p_longitude: input.longitude,
      p_evidence_path: evidencePath,
      p_description: description,
    },
  );

  if (submissionError || !submittedReports?.[0]) {
    throw new ReportingError("persistence_failure", "The report could not be saved.");
  }

  const incident = submittedReports[0];
  if (incident.duplicate_submission) {
    return toResult(incident, true);
  }

  let assessment = await assessHazardImage(input.imageBytes, mimeType);
  let assessmentRecorded = false;

  try {
    const admin = createSupabaseAdminClient();
    const { error: assessmentError } = await admin.rpc("record_hazard_assessment", {
      p_incident_id: incident.incident_id,
      p_service_status:
        assessment.serviceStatus === "pending" ? "unavailable" : assessment.serviceStatus,
      p_classification: assessment.classification,
      p_confidence: assessment.confidence,
      p_reason: assessment.reason,
      p_model: assessment.model,
      p_assessed_at: assessment.assessedAt,
    });
    assessmentRecorded = !assessmentError;
  } catch {
    assessmentRecorded = false;
  }

  if (!assessmentRecorded) {
    assessment = {
      serviceStatus: "unavailable",
      classification: null,
      confidence: null,
      reason: null,
      model: assessment.model,
      assessedAt: assessment.assessedAt,
    };
  }

  return {
    ...toResult(incident, false),
    assessment,
  };
}
