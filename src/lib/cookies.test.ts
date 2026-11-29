import { describe, expect, it } from 'vitest';
import {
    CART_COOKIE_NAME,
    SESSION_COOKIE_NAME,
    cookieAttributes,
    createCookieStorage,
} from './cookies';

describe('per-request cookie storage', () => {
    it('reads initial cookies and tracks isolated per-request changes', async () => {
        const store = createCookieStorage({
            [CART_COOKIE_NAME]: '{"id":"cart-1","secret":"sec-1"}',
        });

        expect(await store.storage.get(CART_COOKIE_NAME)).toBe(
            '{"id":"cart-1","secret":"sec-1"}',
        );
        expect(await store.storage.get(SESSION_COOKIE_NAME)).toBeNull();

        await store.storage.set(SESSION_COOKIE_NAME, '{"access_token":"tok"}');
        await store.storage.remove(CART_COOKIE_NAME);

        expect(store.changes()).toEqual([
            { name: SESSION_COOKIE_NAME, value: '{"access_token":"tok"}' },
            { name: CART_COOKIE_NAME, value: null },
        ]);
    });

    it('marks cookies httpOnly and SameSite=Lax with configurable Secure flag', () => {
        expect(cookieAttributes(true)).toMatchObject({
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            path: '/',
        });
        expect(cookieAttributes(false).secure).toBe(false);
    });
});
