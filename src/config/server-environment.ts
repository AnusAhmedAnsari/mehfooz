import "server-only";

import { getSupabaseUrl } from "@/config/environment";

function requireValue(name: string, value: string | undefined): string {
  const normalized = value?.trim();

  if (!normalized) {
    throw new Error(`Missing required environment variable: ${name}.`);
  }

  return normalized;
}

export function getSupabaseAdminEnvironment() {
  return {
    url: getSupabaseUrl(),
    secretKey: requireValue("SUPABASE_SECRET_KEY", process.env.SUPABASE_SECRET_KEY),
  };
}

export function getGeminiEnvironment() {
  return {
    apiKey: requireValue("AI_API_KEY", process.env.AI_API_KEY),
    model: requireValue("AI_MODEL", process.env.AI_MODEL),
  };
}

export function getResendEnvironment() {
  return {
    apiKey: requireValue("EMAIL_API_KEY", process.env.EMAIL_API_KEY),
    fromEmail: requireValue("EMAIL_FROM_EMAIL", process.env.EMAIL_FROM_EMAIL),
  };
}
