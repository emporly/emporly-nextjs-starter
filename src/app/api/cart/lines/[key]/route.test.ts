import { describe, expect, it } from 'vitest';
import { CART_COOKIE_NAME } from '@/lib/cookies';
import {
    SITE_ORIGIN,
    fakeApi,
    routeContext,
    siteRequest,
} from '@/test/fake-api';
import { DELETE, PATCH } from './route';

const cartNotFound = () =>
    fakeApi(() => ({
        status: 404,
        body: { code: 'cart_not_found', message: 'Cart not found.' },
    }));

const cartCookie = {
    [CART_COOKIE_NAME]: JSON.stringify({ id: 'cart-gone', secret: 'sec' }),
};

describe('cart line route handlers', () => {
    it('clear the cart cookie when the API no longer knows the cart (PATCH)', async () => {
        cartNotFound();

        const response = await PATCH(
            siteRequest('/api/cart/lines/line-1', {
                method: 'PATCH',
                headers: { origin: SITE_ORIGIN },
                cookies: cartCookie,
                json: { quantity: 2 },
            }),
            routeContext({ key: 'line-1' }),
        );

        expect(response.status).toBe(404);
        expect(await response.json()).toMatchObject({ code: 'cart_not_found' });
        expect(response.cookies.get(CART_COOKIE_NAME)).toMatchObject({
            value: '',
            maxAge: 0,
        });
    });

    it('clear the cart cookie when the API no longer knows the cart (DELETE)', async () => {
        cartNotFound();

        const response = await DELETE(
            siteRequest('/api/cart/lines/line-1', {
                method: 'DELETE',
                headers: { origin: SITE_ORIGIN },
                cookies: cartCookie,
            }),
            routeContext({ key: 'line-1' }),
        );

        expect(response.status).toBe(404);
        expect(response.cookies.get(CART_COOKIE_NAME)?.maxAge).toBe(0);
    });

    it('pass a stock error through with its message and keep the cart', async () => {
        fakeApi(() => ({
            status: 422,
            body: {
                code: 'validation_error',
                message: 'Only 2 left in stock.',
                errors: { quantity: ['Only 2 left in stock.'] },
            },
        }));

        const response = await PATCH(
            siteRequest('/api/cart/lines/line-1', {
                method: 'PATCH',
                headers: { origin: SITE_ORIGIN },
                cookies: cartCookie,
                json: { quantity: 9 },
            }),
            routeContext({ key: 'line-1' }),
        );

        expect(response.status).toBe(422);
        expect(await response.json()).toMatchObject({
            message: 'Only 2 left in stock.',
            errors: { quantity: ['Only 2 left in stock.'] },
        });
        expect(response.cookies.get(CART_COOKIE_NAME)).toBeUndefined();
    });
});
