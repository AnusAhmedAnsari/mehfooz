export type SupportedImageMimeType = "image/jpeg" | "image/png" | "image/webp";

export interface ImageUploadPolicy {
  acceptedMimeTypes: readonly SupportedImageMimeType[];
  maxBytes: number;
}

export type ImageValidationResult =
  | { valid: true; detectedMimeType: SupportedImageMimeType; sizeBytes: number }
  | {
      valid: false;
      reason: "empty" | "too_large" | "unsupported_type" | "mime_mismatch";
    };

function startsWith(bytes: Uint8Array, signature: readonly number[]): boolean {
  return signature.every((byte, index) => bytes[index] === byte);
}

export function detectImageMimeType(bytes: Uint8Array): SupportedImageMimeType | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return "image/jpeg";
  }

  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "image/png";
  }

  const isWebp =
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.subarray(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.subarray(8, 12)) === "WEBP";

  return isWebp ? "image/webp" : null;
}

export function validateImageBytes(
  bytes: Uint8Array,
  declaredMimeType: string,
  policy: ImageUploadPolicy,
): ImageValidationResult {
  if (!Number.isSafeInteger(policy.maxBytes) || policy.maxBytes <= 0) {
    throw new Error("Image upload policy must include a positive maxBytes value.");
  }

  if (bytes.byteLength === 0) {
    return { valid: false, reason: "empty" };
  }

  if (bytes.byteLength > policy.maxBytes) {
    return { valid: false, reason: "too_large" };
  }

  const detectedMimeType = detectImageMimeType(bytes);
  if (!detectedMimeType || !policy.acceptedMimeTypes.includes(detectedMimeType)) {
    return { valid: false, reason: "unsupported_type" };
  }

  if (declaredMimeType && declaredMimeType !== detectedMimeType) {
    return { valid: false, reason: "mime_mismatch" };
  }

  return {
    valid: true,
    detectedMimeType,
    sizeBytes: bytes.byteLength,
  };
}
