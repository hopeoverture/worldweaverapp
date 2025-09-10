import { createBrowserClient } from '@supabase/ssr';
import { config } from '@/lib/config';

/**
 * Supabase client for browser/client-side operations.
 * Uses the anon key and respects RLS policies.
 * Safe to use in React components and client-side code.
 */
export function createClient() {
  return createBrowserClient(
    config.public.supabaseUrl,
    config.public.supabaseAnonKey
  );
}

// Export a singleton instance for convenience
export const supabase = createClient();