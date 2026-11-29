import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE_NAME, applyCookieChanges } from '@/lib/cookies';
import { clientIp, isSecureRequest } from '@/lib/request-info';
import { refreshSessionCookie } from '@/lib/session-refresh';

/** The only place pages and route handlers refresh the session; the forwarded request gets the rotated cookie too, so this render uses it. */
export async function proxy(request: NextRequest) {
    const raw = request.cookies.get(SESSION_COOKIE_NAME)?.value;

    if (!raw) {
        return NextResponse.next();
    }

    const outcome = await refreshSessionCookie(raw, {
        shopperIp: clientIp(request.headers),
    });

    if (outcome.kind === 'unchanged') {
        return NextResponse.next();
    }

    const value = outcome.kind === 'refreshed' ? outcome.value : null;

    if (value === null) {
        request.cookies.delete(SESSION_COOKIE_NAME);
    } else {
        request.cookies.set(SESSION_COOKIE_NAME, value);
    }

    const response = NextResponse.next({
        request: { headers: request.headers },
    });

    return applyCookieChanges(
        response,
        [{ name: SESSION_COOKIE_NAME, value }],
        isSecureRequest(request.headers),
    );
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|css|js|txt|xml|woff2?)$).*)',
    ],
};
