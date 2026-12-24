export interface SupabasePublicEnvironment {
  url: string;
  publishableKey: string;
}

function requireValue(name: string, value: string | undefined): string {
  const normalized = value?.trim();

  if (!normalized) {
    throw new Error(`Missing required environment variable: ${name}.`);
  }

  return normalized;
}

export function getSupabaseUrl(): string {
  const url = requireValue("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL);

  try {
    const parsedUrl = new URL(url);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      throw new Error();
    }
  } catch {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL must be a valid HTTP(S) URL.");
  }

  return url;
}

export function getSupabasePublicEnvironment(): SupabasePublicEnvironment {
  return {
    url: getSupabaseUrl(),
    publishableKey: requireValue(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    ),
  };
}

export function hasSupabasePublicEnvironment(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}

export function getApplicationUrl(): string {
  const value = process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";

  try {
    const parsedUrl = new URL(value);
    if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
      throw new Error();
    }
  } catch {
    throw new Error("NEXT_PUBLIC_APP_URL must be a valid HTTP(S) URL.");
  }

  return value;
}
