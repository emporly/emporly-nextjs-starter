import { NextRequest } from 'next/server';
import { vi } from 'vitest';

export const SITE_ORIGIN = 'https://shop.example.test';
const API_PREFIX = '/api/online-store/v1';

export type ApiCall = {
    method: string;
    path: string;
    headers: Record<string, string>;
    body: Record<string, unknown> | undefined;
    form: FormData | undefined;
};

export type ApiReply = { status?: number; body?: unknown };

/** Replaces fetch with a fake Emporly API and records every call it receives. */
export function fakeApi(
    reply: (call: ApiCall) => ApiReply | Promise<ApiReply>,
): ApiCall[] {
    const calls: ApiCall[] = [];

    vi.stubGlobal(
        'fetch',
        vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            const url = new URL(String(input));
            const call: ApiCall = {
                method: init?.method ?? 'GET',
                path: url.pathname.replace(API_PREFIX, ''),
                headers: Object.fromEntries(new Headers(init?.headers)),
                body:
                    typeof init?.body === 'string'
                        ? (JSON.parse(init.body) as Record<string, unknown>)
                        : undefined,
                form: init?.body instanceof FormData ? init.body : undefined,
            };

            calls.push(call);

            const { status = 200, body = {} } = await reply(call);

            return new Response(status === 204 ? null : JSON.stringify(body), {
                status,
                headers: { 'Content-Type': 'application/json' },
            });
        }),
    );

    return calls;
}

export function sessionCookie(
    accessToken: string,
    refreshToken: string,
    expiresAt: Date,
): string {
    return JSON.stringify({
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_at: expiresAt.toISOString(),
    });
}

export function siteRequest(
    path: string,
    init: {
        method?: string;
        cookies?: Record<string, string>;
        headers?: Record<string, string>;
        json?: unknown;
        form?: FormData;
    } = {},
): NextRequest {
    const headers = new Headers(init.headers);

    if (init.cookies) {
        headers.set(
            'cookie',
            Object.entries(init.cookies)
                .map(([name, value]) => `${name}=${encodeURIComponent(value)}`)
                .join('; '),
        );
    }

    if (init.json !== undefined && !headers.has('content-type')) {
        headers.set('content-type', 'application/json');
    }

    return new NextRequest(`${SITE_ORIGIN}${path}`, {
        method: init.method ?? 'GET',
        headers,
        body:
            init.form ??
            (init.json === undefined ? undefined : JSON.stringify(init.json)),
    });
}

export const sameOrigin = { origin: SITE_ORIGIN };

export function routeContext<T = Record<string, string>>(
    params = {} as T,
): { params: Promise<T> } {
    return { params: Promise.resolve(params) };
}
