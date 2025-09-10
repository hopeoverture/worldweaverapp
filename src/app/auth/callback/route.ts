import { createClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Auth callback route for handling Supabase authentication flows.
 * Handles email confirmations, magic links, and OAuth redirects.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const redirectTo = searchParams.get('redirectTo') ?? '/worlds';

  if (code) {
    const supabase = await createClient();
    
    try {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      
      if (!error) {
        // Authentication successful, redirect to intended destination
        const redirectUrl = new URL(redirectTo, origin);
        return NextResponse.redirect(redirectUrl);
      } else {
        console.error('Auth callback error:', error);
        // Redirect to sign-in with error
        const errorUrl = new URL('/auth/signin', origin);
        errorUrl.searchParams.set('error', 'Authentication failed');
        return NextResponse.redirect(errorUrl);
      }
    } catch (err) {
      console.error('Unexpected auth callback error:', err);
      const errorUrl = new URL('/auth/signin', origin);
      errorUrl.searchParams.set('error', 'Unexpected error occurred');
      return NextResponse.redirect(errorUrl);
    }
  }

  // No code provided, redirect to sign-in
  const signInUrl = new URL('/auth/signin', origin);
  return NextResponse.redirect(signInUrl);
}