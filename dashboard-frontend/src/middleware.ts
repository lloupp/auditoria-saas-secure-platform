import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

// 1. Define public routes
const isPublicRoute = createRouteMatcher(['/sign-in(.*)', '/sign-up(.*)']);
const isOnboardingRoute = createRouteMatcher(['/onboarding(.*)']);

export default clerkMiddleware(async (auth, request) => {
  const session = await auth();

  // 2. If not a public route, protect it
  if (!isPublicRoute(request)) {
    // Redirect unauthenticated users to sign-in
    if (!session.userId) {
      return session.redirectToSignIn();
    }

    // 3. Multi-Tenant Enforcement:
    // If authenticated but no Organization is selected, 
    // force redirect to /onboarding for all private pages
    if (!session.orgId && !isOnboardingRoute(request)) {
      return NextResponse.redirect(new URL('/onboarding', request.url));
    }

    // 4. Prevent accessing /onboarding if already in an Organization
    if (session.orgId && isOnboardingRoute(request)) {
      return NextResponse.redirect(new URL('/', request.url));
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
