import { describe, expect, it } from 'vitest';
import { CART_COOKIE_NAME } from '@/lib/cookies';
import {
    SITE_ORIGIN,
    fakeApi,
    routeContext,
    siteRequest,
} from '@/test/fake-api';
import { POST } from './route';

describe('POST /api/checkout', () => {
    it('opens checkout for the cart in the cookie and ignores ids posted in the body', async () => {
        const calls = fakeApi(() => ({
            status: 201,
            body: {
                data: {
                    id: 'cs_1',
                    client_secret: 'cs_secret',
                    url: 'https://api.example.test/embed/checkout/cs_1',
                    expires_at: new Date().toISOString(),
                },
            },
        }));

        const response = await POST(
            siteRequest('/api/checkout', {
                method: 'POST',
                headers: { origin: SITE_ORIGIN },
                cookies: {
                    [CART_COOKIE_NAME]: JSON.stringify({
                        id: 'cart-cookie',
                        secret: 'sec-cookie',
                    }),
                },
                json: { cart_id: 'cart-other', cart_secret: 'sec-other' },
            }),
            routeContext(),
        );

        expect(response.status).toBe(201);
        expect(calls).toHaveLength(1);
        expect(calls[0].body).toEqual({
            cart_id: 'cart-cookie',
            cart_secret: 'sec-cookie',
            origin: SITE_ORIGIN,
        });
        expect(JSON.stringify(await response.json())).not.toContain(
            'sec-cookie',
        );
    });

    it('refuses without a cart cookie even when the body names a cart', async () => {
        const calls = fakeApi(() => ({ body: {} }));

        const response = await POST(
            siteRequest('/api/checkout', {
                method: 'POST',
                headers: { origin: SITE_ORIGIN },
                json: { cart_id: 'cart-other', cart_secret: 'sec-other' },
            }),
            routeContext(),
        );

        expect(response.status).toBe(422);
        expect(calls).toHaveLength(0);
    });

    it('clears the cart cookie when the API no longer knows the cart', async () => {
        fakeApi(() => ({
            status: 404,
            body: { code: 'cart_not_found', message: 'Cart not found.' },
        }));

        const response = await POST(
            siteRequest('/api/checkout', {
                method: 'POST',
                headers: { origin: SITE_ORIGIN },
                cookies: {
                    [CART_COOKIE_NAME]: JSON.stringify({ id: 'cart-gone' }),
                },
                json: {},
            }),
            routeContext(),
        );

        expect(response.status).toBe(404);
        expect(response.cookies.get(CART_COOKIE_NAME)).toMatchObject({
            value: '',
            maxAge: 0,
        });
    });
});
