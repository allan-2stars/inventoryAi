import { NextRequest, NextResponse } from 'next/server';

function addSecurityHeaders(response: NextResponse) {
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
}

export function proxy(request: NextRequest) {
  const session = request.cookies.get('session');
  const isLoginPage = request.nextUrl.pathname === '/';
  const isRecoveryPage = request.nextUrl.pathname === '/recovery';
  const isSetupPage = request.nextUrl.pathname === '/setup';
  const isPublicCommercePage = request.nextUrl.pathname === '/store'
    || request.nextUrl.pathname === '/cart'
    || request.nextUrl.pathname.startsWith('/checkout')
    || request.nextUrl.pathname.startsWith('/orders/')
    || request.nextUrl.pathname.startsWith('/product/');
  const isApiAuthRoute = request.nextUrl.pathname.startsWith('/api/auth');
  const isPublicApiRoute = request.nextUrl.pathname.startsWith('/api/products')
    || request.nextUrl.pathname.startsWith('/api/checkout')
    || request.nextUrl.pathname.startsWith('/api/webhooks')
    || request.nextUrl.pathname.startsWith('/api/orders')
    || request.nextUrl.pathname.startsWith('/api/stock-notifications')
    || request.nextUrl.pathname.startsWith('/api/store-')
    || request.nextUrl.pathname.startsWith('/api/categories');

  if (isLoginPage || isRecoveryPage || isSetupPage || isApiAuthRoute || isPublicCommercePage || isPublicApiRoute) {
    const response = NextResponse.next();
    addSecurityHeaders(response);
    return response;
  }

  if (request.nextUrl.pathname === '/settings') {
    const response = NextResponse.redirect(new URL('/items', request.url));
    addSecurityHeaders(response);
    return response;
  }

  if (!session) {
    const response = NextResponse.redirect(new URL('/', request.url));
    addSecurityHeaders(response);
    return response;
  }

  const response = NextResponse.next();
  addSecurityHeaders(response);
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|uploads).*)'],
};
