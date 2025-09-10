import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { cache } from 'react';

/**
 * Server-side utility to get the current user session.
 * Cached to avoid multiple database calls per request.
 * Use this in Server Components and Server Actions.
 */
export const getUser = cache(async () => {
  const supabase = await createClient();
  
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) {
      console.error('Error getting user:', error);
      return null;
    }
    
    return user;
  } catch (error) {
    console.error('Unexpected error getting user:', error);
    return null;
  }
});

/**
 * Server-side utility to get the current session.
 * Cached to avoid multiple database calls per request.
 */
export const getSession = cache(async () => {
  const supabase = await createClient();
  
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Error getting session:', error);
      return null;
    }
    
    return session;
  } catch (error) {
    console.error('Unexpected error getting session:', error);
    return null;
  }
});

/**
 * Server-side utility that requires authentication.
 * Redirects to sign-in page if user is not authenticated.
 * Use this in Server Components that require authentication.
 */
export async function requireAuth() {
  const user = await getUser();
  
  if (!user) {
    redirect('/auth/signin');
  }
  
  return user;
}

/**
 * Server-side utility that requires a specific user ID.
 * Useful for pages that should only be accessible by specific users.
 */
export async function requireUser(userId: string) {
  const user = await requireAuth();
  
  if (user.id !== userId) {
    redirect('/auth/unauthorized');
  }
  
  return user;
}

/**
 * Type definitions for user and session
 */
export type { User, Session } from '@supabase/supabase-js';