import type { ImageUploadPolicy } from "@/lib/storage/validation";

// Temporary Stage 5 defaults from the SDD specification; confirm before public deployment.
export const REPORT_IMAGE_POLICY: ImageUploadPolicy = {
  acceptedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
  maxBytes: 10 * 1024 * 1024,
};

export const REPORT_IMAGE_MIN_DIMENSION = 320;
export const REPORT_DESCRIPTION_MAX_LENGTH = 500;
export const GEOLOCATION_TIMEOUT_MS = 15_000;
