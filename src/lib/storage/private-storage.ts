import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { PrivateStorageBucket } from "@/lib/storage/config";
import { validateImageBytes, type ImageUploadPolicy } from "@/lib/storage/validation";

export async function uploadPrivateEvidence(input: {
  bucket: PrivateStorageBucket;
  path: string;
  bytes: Uint8Array;
  contentType: string;
  policy: ImageUploadPolicy;
}) {
  const validation = validateImageBytes(input.bytes, input.contentType, input.policy);

  if (!validation.valid) {
    throw new Error("Private evidence failed the configured image validation policy.");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.storage
    .from(input.bucket)
    .upload(input.path, input.bytes, {
      contentType: validation.detectedMimeType,
      upsert: false,
    });

  if (error) {
    throw new Error("Private evidence upload failed.");
  }

  return data;
}

export async function downloadPrivateEvidence(bucket: PrivateStorageBucket, path: string) {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.storage.from(bucket).download(path);

  if (error) {
    throw new Error("Private evidence download failed.");
  }

  return data;
}

export async function createPrivateEvidenceSignedUrl(
  bucket: PrivateStorageBucket,
  path: string,
  expiresInSeconds: number,
) {
  if (!Number.isSafeInteger(expiresInSeconds) || expiresInSeconds <= 0) {
    throw new Error("Signed URL expiry must be a positive number of seconds.");
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, expiresInSeconds);

  if (error) {
    throw new Error("Private evidence URL could not be created.");
  }

  return data.signedUrl;
}
