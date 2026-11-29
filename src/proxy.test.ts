import { describe, expect, it } from 'vitest';
import { proxy } from './proxy';
import { SESSION_COOKIE_NAME } from './lib/cookies';
import { fakeApi, sessionCookie, siteRequest } from './test/fake-api';

const soon = () => new Date(Date.now() + 10_000);
const later = () => new Date(Date.now() + 3_600_000);

function rotatedPair(suffix: string) {
    return {
        data: {
            access_token: `emp_cat_new_${suffix}`,
            refresh_token: `emp_crt_new_${suffix}`,
            expires_at: later().toISOString(),
            customer: { id: 1 },
        },
    };
}

function forwardedCookie(response: Response): string {
    return response.headers.get('x-middleware-request-cookie') ?? '';
}

describe('proxy session refresh', () => {
    it('refreshes an expiring session once and writes it to the forwarded request and the response', async () => {
        const calls = fakeApi(() => ({ body: rotatedPair('a') }));

        const response = await proxy(
            siteRequest('/account', {
                cookies: {
                    [SESSION_COOKIE_NAME]: sessionCookie(
                        'emp_cat_old_a',
                        'emp_crt_old_a',
                        soon(),
                    ),
                },
            }),
        );

        expect(calls).toHaveLength(1);
        expect(calls[0]).toMatchObject({
            method: 'POST',
            path: '/customers/token/refresh',
            body: { refresh_token: 'emp_crt_old_a' },
        });
        expect(calls[0].headers['x-customer-token']).toBeUndefined();

        const written = response.cookies.get(SESSION_COOKIE_NAME);
        expect(JSON.parse(written?.value ?? '{}')).toMatchObject({
            access_token: 'emp_cat_new_a',
            refresh_token: 'emp_crt_new_a',
        });
        expect(written).toMatchObject({ httpOnly: true, sameSite: 'lax' });
        expect(written?.value).not.toContain('customer');
        expect(decodeURIComponent(forwardedCookie(response))).toContain(
            'emp_cat_new_a',
        );
    });

    it('leaves a fresh session alone', async () => {
        const calls = fakeApi(() => ({ body: rotatedPair('b') }));

        const response = await proxy(
            siteRequest('/', {
                cookies: {
                    [SESSION_COOKIE_NAME]: sessionCookie(
                        'emp_cat_old_b',
                        'emp_crt_old_b',
                        later(),
                    ),
                },
            }),
        );

        expect(calls).toHaveLength(0);
        expect(response.cookies.get(SESSION_COOKIE_NAME)).toBeUndefined();
    });

    it('never refreshes the same refresh token twice, also for requests that arrive after the first refresh finished', async () => {
        let release: () => void = () => {};
        const gate = new Promise<void>((resolve) => {
            release = resolve;
        });
        const calls = fakeApi(async () => {
            await gate;

            return { body: rotatedPair('c') };
        });
        const request = () =>
            siteRequest('/shop', {
                cookies: {
                    [SESSION_COOKIE_NAME]: sessionCookie(
                        'emp_cat_old_c',
                        'emp_crt_old_c',
                        soon(),
                    ),
                },
            });

        const parallel = Promise.all([proxy(request()), proxy(request())]);
        release();
        const [first, second] = await parallel;
        const late = await proxy(request());

        expect(calls).toHaveLength(1);

        for (const response of [first, second, late]) {
            expect(response.cookies.get(SESSION_COOKIE_NAME)?.value).toContain(
                'emp_crt_new_c',
            );
        }
    });

    it('clears the session on the request and the response when the refresh is refused', async () => {
        fakeApi(() => ({
            status: 401,
            body: {
                code: 'customer_unauthenticated',
                message: 'This sign-in has expired. Sign in again.',
            },
        }));

        const response = await proxy(
            siteRequest('/account', {
                cookies: {
                    [SESSION_COOKIE_NAME]: sessionCookie(
                        'emp_cat_old_d',
                        'emp_crt_old_d',
                        soon(),
                    ),
                    emporly_cart: '{"id":"cart-1"}',
                },
            }),
        );

        expect(response.cookies.get(SESSION_COOKIE_NAME)).toMatchObject({
            value: '',
            maxAge: 0,
        });
        expect(forwardedCookie(response)).not.toContain(SESSION_COOKIE_NAME);
        expect(forwardedCookie(response)).toContain('emporly_cart');
    });

    it('keeps the cookie when the API cannot be reached, so the next request can retry', async () => {
        const calls = fakeApi(() => ({ status: 503, body: {} }));
        const request = () =>
            siteRequest('/', {
                cookies: {
                    [SESSION_COOKIE_NAME]: sessionCookie(
                        'emp_cat_old_e',
                        'emp_crt_old_e',
                        soon(),
                    ),
                },
            });

        const response = await proxy(request());
        await proxy(request());

        expect(response.cookies.get(SESSION_COOKIE_NAME)).toBeUndefined();
        expect(calls).toHaveLength(2);
    });

    it('does nothing without a session cookie', async () => {
        const calls = fakeApi(() => ({ body: {} }));

        const response = await proxy(siteRequest('/'));

        expect(calls).toHaveLength(0);
        expect(response.cookies.getAll()).toEqual([]);
    });
});
