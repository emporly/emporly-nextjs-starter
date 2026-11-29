import { describe, expect, it } from 'vitest';
import { CART_COOKIE_NAME, SESSION_COOKIE_NAME } from '@/lib/cookies';
import {
    SITE_ORIGIN,
    fakeApi,
    routeContext,
    sessionCookie,
    siteRequest,
} from '@/test/fake-api';
import { DELETE, POST } from './route';

const posted = {
    access_token: 'emp_cat_posted',
    refresh_token: 'emp_crt_posted',
    expires_at: new Date(Date.now() + 3_600_000).toISOString(),
};

function signIn(body: unknown, headers: Record<string, string> = {}) {
    return POST(
        siteRequest('/api/auth/session', {
            method: 'POST',
            headers: { origin: SITE_ORIGIN, ...headers },
            json: body,
        }),
        routeContext(),
    );
}

describe('POST /api/auth/session', () => {
    it('refuses another origin before touching the API', async () => {
        const calls = fakeApi(() => ({ body: {} }));

        const response = await signIn(posted, {
            origin: 'https://attacker.example',
        });

        expect(response.status).toBe(403);
        expect(response.cookies.get(SESSION_COOKIE_NAME)).toBeUndefined();
        expect(calls).toHaveLength(0);
    });

    it('accepts a same origin request identified only by Sec-Fetch-Site', async () => {
        fakeApi(() => ({ body: { data: { id: 7, email: 'a@example.test' } } }));

        const response = await POST(
            siteRequest('/api/auth/session', {
                method: 'POST',
                headers: { 'sec-fetch-site': 'same-origin' },
                json: posted,
            }),
            routeContext(),
        );

        expect(response.status).toBe(200);
    });

    it('refuses a body that is not application/json', async () => {
        const calls = fakeApi(() => ({ body: {} }));

        const response = await signIn(posted, { 'content-type': 'text/plain' });

        expect(response.status).toBe(415);
        expect(calls).toHaveLength(0);
    });

    it('refuses missing token fields', async () => {
        fakeApi(() => ({ body: {} }));

        const response = await signIn({ access_token: 'emp_cat_only' });

        expect(response.status).toBe(422);
        expect(response.cookies.get(SESSION_COOKIE_NAME)).toBeUndefined();
    });

    it('verifies the tokens with me.get and sets no cookie when the API refuses them', async () => {
        const calls = fakeApi(() => ({
            status: 401,
            body: { code: 'customer_unauthenticated', message: 'Sign in.' },
        }));

        const response = await signIn(posted);

        expect(response.status).toBe(401);
        expect(await response.json()).toMatchObject({
            code: 'invalid_session',
        });
        expect(calls.map((call) => call.path)).toEqual(['/me']);
        expect(calls[0].headers['x-customer-token']).toBe('emp_cat_posted');
        expect(response.cookies.get(SESSION_COOKIE_NAME)).toBeUndefined();
    });

    it('stores the verified tokens and answers with the customer from the API, never the posted one', async () => {
        fakeApi((call) =>
            call.path === '/me'
                ? { body: { data: { id: 7, email: 'real@example.test' } } }
                : { body: {} },
        );

        const response = await signIn({
            ...posted,
            customer: { id: 999, email: 'forged@example.test' },
        });
        const body = await response.json();

        expect(response.status).toBe(200);
        expect(body.customer).toEqual({ id: 7, email: 'real@example.test' });
        expect(JSON.stringify(body)).not.toContain('forged');

        const stored = response.cookies.get(SESSION_COOKIE_NAME);
        expect(JSON.parse(stored?.value ?? '{}')).toEqual({
            access_token: 'emp_cat_posted',
            refresh_token: 'emp_crt_posted',
            expires_at: posted.expires_at,
        });
        expect(stored).toMatchObject({ httpOnly: true, sameSite: 'lax' });
    });
});

describe('DELETE /api/auth/session', () => {
    it('signs out at the API and clears both the session and the cart cookie', async () => {
        const calls = fakeApi(() => ({ status: 204 }));

        const response = await DELETE(
            siteRequest('/api/auth/session', {
                method: 'DELETE',
                headers: { origin: SITE_ORIGIN },
                cookies: {
                    [SESSION_COOKIE_NAME]: sessionCookie(
                        'emp_cat_out',
                        'emp_crt_out',
                        new Date(Date.now() + 3_600_000),
                    ),
                    [CART_COOKIE_NAME]: JSON.stringify({
                        id: 'cart-1',
                        secret: 'sec-1',
                    }),
                },
            }),
            routeContext(),
        );

        expect(calls.map((call) => call.path)).toEqual(['/customers/logout']);
        expect(response.cookies.get(SESSION_COOKIE_NAME)?.maxAge).toBe(0);
        expect(response.cookies.get(CART_COOKIE_NAME)?.maxAge).toBe(0);
    });
});
