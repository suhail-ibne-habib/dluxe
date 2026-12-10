import { NextResponse } from 'next/server';

function sessionUrls(request) {
  const urls = [];
  const apiOrigin = (process.env.API_ORIGIN || '').trim().replace(/\/+$/, '');
  if (apiOrigin) {
    urls.push(`${/^https?:\/\//i.test(apiOrigin) ? apiOrigin : `https://${apiOrigin}`}/api/auth/get-session`);
  }

  // Behind a reverse proxy nextUrl.origin can be an internal address,
  // so prefer the public host from forwarded headers.
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') || 'https';
  if (host) urls.push(`${proto.split(',')[0].trim()}://${host.split(',')[0].trim()}/api/auth/get-session`);

  urls.push(`${request.nextUrl.origin}/api/auth/get-session`);
  return [...new Set(urls)];
}

async function getSession(request) {
  for (const url of sessionUrls(request)) {
    try {
      const res = await fetch(url, {
        headers: {
          cookie: request.headers.get('cookie') || '',
        },
        cache: 'no-store',
      });
      if (!res.ok) continue;
      const session = await res.json();
      if (session?.user) return session;
    } catch {
      // try next candidate
    }
  }
  return null;
}

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    const session = await getSession(request);
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.redirect(new URL('/admin/login?reason=session', request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith('/dashboard')) {
    const session = await getSession(request);
    if (!session?.user) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/dashboard/:path*'],
};
