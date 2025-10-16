import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Semua logika proteksi kita jadikan komentar untuk sementara
  /* const sessionToken = request.cookies.get('session_token');
  const { pathname } = request.nextUrl;
  const protectedRoutes = ['/home', '/transactions', '/shareholders'];
  const isAccessingProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  if (isAccessingProtectedRoute && !sessionToken) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  if (pathname === '/login' && sessionToken) {
    return NextResponse.redirect(new URL('/home', request.url));
  }
  */
  
  // Izinkan semua request untuk lolos
  return NextResponse.next();
}

// Anda bisa biarkan config ini atau jadikan komentar juga
export const config = {
  matcher: ['/home/:path*', '/transactions/:path*', '/shareholders/:path*', '/login'],
};