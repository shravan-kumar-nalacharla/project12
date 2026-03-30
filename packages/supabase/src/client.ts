import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@streakdesk/types";

/**
 * Create a typed Supabase browser client.
 * Each app provides its own env variables at call time.
 */
export function createBrowserClient(
  supabaseUrl: string,
  supabaseAnonKey: string
): SupabaseClient<Database> {
  return createClient<Database>(supabaseUrl, supabaseAnonKey);
}

export type { SupabaseClient, Database };
