// SERVER ONLY — never import from a "use client" file.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_BUCKET } = process.env;

export const storageConfigured = Boolean(
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY && SUPABASE_BUCKET
);

let client: SupabaseClient | null = null;

function supabase() {
  if (!storageConfigured) throw new Error("Storage is not configured");
  client ??= createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

/** A private link to one song that works for `expiresIn` seconds. */
export async function signedAudioUrl(key: string, expiresIn = 60 * 60) {
  let last: unknown;
  for (let i = 0; i < 3; i++) {
    try {
      const { data, error } = await supabase()
        .storage.from(SUPABASE_BUCKET!)
        .createSignedUrl(key, expiresIn);
      if (data?.signedUrl) return data.signedUrl;
      last = error;
    } catch (e) { last = e; }
    console.error("[music]", key, last instanceof Error ? last.message : "failed");
    await new Promise((r) => setTimeout(r, 400 * (i + 1)));
  }
  throw last ?? new Error("No signed URL");
}