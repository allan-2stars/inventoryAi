import { NextRequest, NextResponse } from 'next/server';

export function proxy(request: NextRequest) {
  const session = request.cookies.get('session');
  const isLoginPage = request.nextUrl.pathname === '/';
  const isRecoveryPage = request.nextUrl.pathname === '/recovery';
  const isSetupPage = request.nextUrl.pathname === '/setup';
  const isApiAuthRoute = request.nextUrl.pathname.startsWith('/api/auth');

  if (isLoginPage || isRecoveryPage || isSetupPage || isApiAuthRoute) {
    return NextResponse.next();
  }

  if (request.nextUrl.pathname === '/settings') {
    return NextResponse.redirect(new URL('/items', request.url));
  }

  if (!session) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|uploads).*)'],
};
