import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

// Define public routes (no auth required)
const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)']);

export default clerkMiddleware(async (auth, request) => {
  // 1. Protect all routes except sign-in/sign-up
  if (!isPublicRoute(request)) {
    const session = await auth();
    
    // Redirect unauthenticated users
    if (!session.userId) {
      return session.redirectToSignIn();
    }

    // 2. Organization Enforcement Strategy
    // Since this is a Multi-Tenant SaaS, we MUST have an org context for audits.
    const isAuditPath = request.nextUrl.pathname.startsWith('/audits');
    const isHomePath = request.nextUrl.pathname === '/';

    if ((isAuditPath || isHomePath) && !session.orgId) {
      // Redirect to onboarding/selection if user belongs to no organization yet
      return NextResponse.redirect(new URL('/onboarding', request.url));
    }
  }
});

export const config = {
  matcher: [
    // Standard Next.js matcher for middleware
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
};
