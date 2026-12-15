import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { AppError } from "@/shared/lib/errors";

export const SUPABASE_MEDIA_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET?.trim() || "pdipm-media";

let cachedClient: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

  if (!supabaseUrl || !serviceRoleKey) {
    throw new AppError(
      "Konfigurasi NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY belum lengkap.",
      "STORAGE_CONFIG_ERROR",
      500,
      true
    );
  }

  cachedClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedClient;
}