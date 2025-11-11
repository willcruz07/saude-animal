import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { KEYS } from '@/paths';

export function middleware(request: NextRequest) {
  const sessionCookie = request.cookies.get(KEYS.COOKIES.USER_SESSIONS);
  const hasSession = Boolean(sessionCookie?.value);
  const { pathname } = request.nextUrl;

  const isLoginRoute = pathname === '/login';
  const isAuthenticatedRoute =
    pathname.startsWith('/home') ||
    pathname.startsWith('/explore') ||
    pathname.startsWith('/atendimento') ||
    pathname.startsWith('/pet-perfil') ||
    pathname.startsWith('/tutor-perfil');

  if (!hasSession && isAuthenticatedRoute) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (hasSession && isLoginRoute) {
    return NextResponse.redirect(new URL('/home', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
