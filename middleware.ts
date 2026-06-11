import { auth } from '@/lib/auth';
import { NextResponse } from 'next/server';
import type { NextAuthRequest } from 'next-auth';

export default auth((req: NextAuthRequest) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const isLoggedIn = !!session;
  const isAdmin = (session?.user as any)?.role === 'ADMIN';

  // Protect user dashboard and Pipeline Hub
  if ((pathname.startsWith('/dashboard') || pathname.startsWith('/hub')) && !isLoggedIn) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  // Protect admin routes
  if (pathname.startsWith('/admin')) {
    if (!isLoggedIn) return NextResponse.redirect(new URL('/login', req.url));
    if (!isAdmin) return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  // Redirect logged-in users away from auth pages
  if ((pathname === '/login' || pathname === '/register') && isLoggedIn) {
    if (isAdmin) return NextResponse.redirect(new URL('/admin', req.url));
    return NextResponse.redirect(new URL('/dashboard', req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|videos|.*\\.png$).*)'],
};
