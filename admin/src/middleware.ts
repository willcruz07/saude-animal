import { NextRequest, NextResponse } from 'next/server';

import { authenticatedRoutes, KEYS, ROUTES, withoutAuthenticatedRoutes } from '@/paths';

export default function middleware(request: NextRequest) {
  const session = request.cookies.get(KEYS.COOKIES.USER_SESSIONS)?.value ?? '';

  if (!session && authenticatedRoutes.includes(request.nextUrl.pathname)) {
    const signInUrl = new URL(ROUTES.NO_AUTH.SIGN_IN, request.url);

    return NextResponse.redirect(signInUrl.toString());
  }

  if (session && withoutAuthenticatedRoutes.includes(request.nextUrl.pathname)) {
    const dashboardUrl = new URL(ROUTES.AUTHENTICATED.DASHBOARD, request.url);

    return NextResponse.redirect(dashboardUrl.toString());
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|image/).*)'],
};
