/// <reference types="vite/client" />
import type { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import {
    SITE_ORIGIN,
    fakeApi,
    routeContext,
    sessionCookie,
    siteRequest,
} from '@/test/fake-api';
import { CART_COOKIE_NAME, SESSION_COOKIE_NAME } from './cookies';

type Handler = (
    request: NextRequest,
    context: { params: Promise<Record<string, string>> },
) => Promise<Response>;

const routeModules = import.meta.glob<Record<string, Handler>>(
    '../app/api/**/route.ts',
    { eager: true },
);

const mutatingHandlers = Object.entries(routeModules).flatMap(
    ([file, module]) =>
        Object.entries(module)
            .filter(([method]) =>
                ['POST', 'PATCH', 'PUT', 'DELETE'].includes(method),
            )
            .map(([method, handler]) => ({ file, method, handler })),
);

const validSession = () =>
    sessionCookie(
        'emp_cat_valid',
        'emp_crt_valid',
        new Date(Date.now() + 3_600_000),
    );

describe('every mutating route handler', () => {
    it('covers the route handlers of the starter', () => {
        expect(mutatingHandlers.length).toBeGreaterThan(15);
    });

    it.each(mutatingHandlers)(
        '$method $file refuses a request from another site',
        async ({ method, handler }) => {
            const calls = fakeApi(() => ({ body: {} }));

            const response = await handler(
                siteRequest('/api/any', {
                    method,
                    cookies: { [SESSION_COOKIE_NAME]: validSession() },
                    headers: {
                        origin: 'https://attacker.example',
                        'sec-fetch-site': 'cross-site',
                    },
                    json: {},
                }),
                routeContext({ key: 'line-1' }),
            );

            expect(response.status).toBe(403);
            expect(await response.json()).toMatchObject({
                code: 'cross_site_request',
            });
            expect(calls).toHaveLength(0);
        },
    );

    it.each(mutatingHandlers)(
        '$method $file refuses a request with neither a same origin Origin nor Sec-Fetch-Site',
        async ({ method, handler }) => {
            const response = await handler(
                siteRequest('/api/any', { method, json: {} }),
                routeContext({ key: 'line-1' }),
            );

            expect(response.status).toBe(403);
        },
    );
});

describe('shared route handler behaviour', () => {
    it('accepts Sec-Fetch-Site same-origin without an Origin header', async () => {
        const { DELETE } = await import('@/app/api/cart/route');
        fakeApi(() => ({ status: 204 }));

        const response = await DELETE(
            siteRequest('/api/cart', {
                method: 'DELETE',
                headers: { 'sec-fetch-site': 'same-origin' },
            }),
            routeContext(),
        );

        expect(response.status).toBe(200);
    });

    it('refuses a JSON route posted as a form', async () => {
        const { POST } = await import('@/app/api/cart/lines/route');
        const calls = fakeApi(() => ({ body: {} }));

        const response = await POST(
            siteRequest('/api/cart/lines', {
                method: 'POST',
                headers: {
                    origin: SITE_ORIGIN,
                    'content-type': 'application/x-www-form-urlencoded',
                },
                json: { product_id: 1 },
            }),
            routeContext(),
        );

        expect(response.status).toBe(415);
        expect(calls).toHaveLength(0);
    });

    it('clears the session cookie when the API says the shopper is signed out', async () => {
        const { POST } = await import('@/app/api/me/notifications/route');
        fakeApi(() => ({
            status: 401,
            body: { code: 'customer_unauthenticated', message: 'Sign in.' },
        }));

        const response = await POST(
            siteRequest('/api/me/notifications', {
                method: 'POST',
                cookies: { [SESSION_COOKIE_NAME]: validSession() },
                headers: { origin: SITE_ORIGIN },
                json: { action: 'read_all' },
            }),
            routeContext(),
        );

        expect(response.status).toBe(401);
        expect(response.cookies.get(SESSION_COOKIE_NAME)).toMatchObject({
            value: '',
            maxAge: 0,
        });
    });

    it('writes a newly created cart back as an httpOnly cookie', async () => {
        const { POST } = await import('@/app/api/cart/lines/route');
        fakeApi((call) =>
            call.path === '/carts'
                ? {
                      status: 201,
                      body: { data: { id: 'cart-9', secret: 'sec-9' } },
                  }
                : { body: { data: { id: 'cart-9', lines: [] } } },
        );

        const response = await POST(
            siteRequest('/api/cart/lines', {
                method: 'POST',
                headers: { origin: SITE_ORIGIN },
                json: { product_id: 5 },
            }),
            routeContext(),
        );

        expect(response.status).toBe(200);
        expect(response.cookies.get(CART_COOKIE_NAME)).toMatchObject({
            value: JSON.stringify({ id: 'cart-9', secret: 'sec-9' }),
            httpOnly: true,
        });
        expect(JSON.stringify(await response.json())).not.toContain('sec-9');
    });
});
