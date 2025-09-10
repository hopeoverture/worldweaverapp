import { createClient } from '@supabase/supabase-js';
import { config } from '@/lib/config';

/**
 * Anonymous Supabase client for server-side operations that don't require authentication.
 * Used for public pages and operations that should work without user context.
 * Still respects RLS policies but operates with anon role.
 */
export function createAnonClient() {
  return createClient(
    config.public.supabaseUrl,
    config.public.supabaseAnonKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );
}

// Export a singleton instance for convenience
export const anonSupabase = createAnonClient();