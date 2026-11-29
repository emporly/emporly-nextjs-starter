import { describe, expect, it } from 'vitest';
import { fakeApi, sessionCookie } from '@/test/fake-api';
import { SESSION_COOKIE_NAME, createCookieStorage } from './cookies';
import { createEmporlyClients } from './emporly-server';
import { getServerEnv } from './env';

describe('server side Emporly clients', () => {
    it('send the stored access token as it is and never refresh, even when it is about to expire or refused', async () => {
        const calls = fakeApi(() => ({
            status: 401,
            body: { code: 'customer_unauthenticated', message: 'Expired.' },
        }));
        const store = createCookieStorage({
            [SESSION_COOKIE_NAME]: sessionCookie(
                'emp_cat_expiring',
                'emp_crt_expiring',
                new Date(Date.now() + 5_000),
            ),
        });
        const { api } = createEmporlyClients(
            getServerEnv(),
            store.storage,
            undefined,
        );

        await expect(api.me.get()).rejects.toMatchObject({ status: 401 });

        expect(calls.map((call) => call.path)).toEqual(['/me']);
        expect(calls[0].headers['x-customer-token']).toBe('emp_cat_expiring');
        expect(store.changes()).toEqual([]);
    });
});
