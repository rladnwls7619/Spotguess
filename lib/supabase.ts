import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** 환경 변수가 없으면 앱은 샘플 문제만으로도 동작한다. */
export const isSupabaseConfigured = Boolean(url && anonKey);
export const supabaseUrl = url;

let client: SupabaseClient | null = null;

/**
 * 브라우저/서버 양쪽에서 쓸 수 있는 Supabase 클라이언트.
 * 환경 변수가 비어 있으면 null 을 돌려주므로 호출부는 항상 fallback 을 준비한다.
 */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}

export const SPOT_IMAGE_BUCKET = "spot-images";
