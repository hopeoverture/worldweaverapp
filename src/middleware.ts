import { type NextRequest, NextResponse } from 'next/server';
import { createMiddlewareClient } from '@/lib/supabase/server';

/**
 * Next.js middleware to handle authentication and route protection.
 * Runs on every request to protected routes.
 */
export async function middleware(request: NextRequest) {
  const response = NextResponse.next();
  
  try {
    const supabase = createMiddlewareClient(
      request,
      response
    );

    // Refresh session if expired - required for Server Components
    const { data: { session }, error } = await supabase.auth.getSession();

    if (error) {
      console.error('Auth middleware error:', error);
    }

    // Check if the route requires authentication
    const isProtectedRoute = request.nextUrl.pathname.startsWith('/app') ||
                           request.nextUrl.pathname.startsWith('/worlds') ||
                           request.nextUrl.pathname.startsWith('/entities') ||
                           request.nextUrl.pathname.startsWith('/dashboard');

    // Redirect unauthenticated users from protected routes
    if (isProtectedRoute && !session) {
      const redirectUrl = new URL('/auth/signin', request.url);
      redirectUrl.searchParams.set('redirectTo', request.nextUrl.pathname);
      return NextResponse.redirect(redirectUrl);
    }

    // Redirect authenticated users from auth pages to app
    const isAuthRoute = request.nextUrl.pathname.startsWith('/auth');
    if (isAuthRoute && session) {
      const redirectTo = request.nextUrl.searchParams.get('redirectTo') || '/worlds';
      return NextResponse.redirect(new URL(redirectTo, request.url));
    }

    return response;
  } catch (error) {
    console.error('Middleware error:', error);
    // Allow request to continue on error to avoid breaking the app
    return response;
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     * - api routes (handled separately)
     */
    '/((?!_next/static|_next/image|favicon.ico|public/|api/).*)',
  ],
};