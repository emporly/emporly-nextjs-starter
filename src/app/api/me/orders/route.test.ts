import { describe, expect, it } from 'vitest';
import { SESSION_COOKIE_NAME } from '@/lib/cookies';
import {
    SITE_ORIGIN,
    fakeApi,
    routeContext,
    sessionCookie,
    siteRequest,
} from '@/test/fake-api';
import { GET, POST } from './route';

const signedIn = {
    [SESSION_COOKIE_NAME]: sessionCookie(
        'emp_cat_valid',
        'emp_crt_valid',
        new Date(Date.now() + 3_600_000),
    ),
};

function returnForm(): FormData {
    const form = new FormData();
    form.set('kind', 'return');
    form.set('number', 'ORD-100');
    form.set('reason', 'damaged');
    form.set('note', 'Box was crushed');
    form.set('items', JSON.stringify([{ order_item_id: 7, quantity: 1 }]));
    form.append(
        'photos',
        new File(['photo'], 'box.jpg', { type: 'image/jpeg' }),
    );

    return form;
}

describe('POST /api/me/orders', () => {
    it('sends a return request with its photos as multipart to the API', async () => {
        const calls = fakeApi(() => ({
            status: 201,
            body: { data: { id: 1, status: 'pending' } },
        }));

        const response = await POST(
            siteRequest('/api/me/orders', {
                method: 'POST',
                cookies: signedIn,
                headers: { origin: SITE_ORIGIN },
                form: returnForm(),
            }),
            routeContext(),
        );

        expect(response.status).toBe(201);
        expect(calls).toHaveLength(1);
        expect(calls[0].method).toBe('POST');
        expect(calls[0].path).toContain('ORD-100');
        expect(calls[0].form?.get('reason')).toBe('damaged');
        expect(calls[0].form?.get('items[0][order_item_id]')).toBe('7');
        expect(calls[0].form?.getAll('photos[]')).toHaveLength(1);
        expect(calls[0].form?.get('photos[]')).toBeInstanceOf(File);
    });

    it('refuses a multipart post from another site', async () => {
        const calls = fakeApi(() => ({ status: 201, body: {} }));

        const response = await POST(
            siteRequest('/api/me/orders', {
                method: 'POST',
                cookies: signedIn,
                headers: {
                    origin: 'https://attacker.example',
                    'sec-fetch-site': 'cross-site',
                },
                form: returnForm(),
            }),
            routeContext(),
        );

        expect(response.status).toBe(403);
        expect(calls).toHaveLength(0);
    });

    it('refuses a body that is not multipart', async () => {
        const calls = fakeApi(() => ({ status: 201, body: {} }));

        const response = await POST(
            siteRequest('/api/me/orders', {
                method: 'POST',
                cookies: signedIn,
                headers: { origin: SITE_ORIGIN },
                json: { kind: 'return', number: 'ORD-100', reason: 'damaged' },
            }),
            routeContext(),
        );

        expect(response.status).toBe(415);
        expect(calls).toHaveLength(0);
    });
});

describe('GET /api/me/orders', () => {
    it('returns the signed in shopper order', async () => {
        const calls = fakeApi(() => ({
            body: { data: { number: 'ORD-100' } },
        }));

        const response = await GET(
            siteRequest('/api/me/orders?number=ORD-100', { cookies: signedIn }),
            routeContext(),
        );

        expect(response.status).toBe(200);
        expect(calls[0].path).toContain('ORD-100');
    });

    it('asks for an order number', async () => {
        const calls = fakeApi(() => ({ body: {} }));

        const response = await GET(
            siteRequest('/api/me/orders', { cookies: signedIn }),
            routeContext(),
        );

        expect(response.status).toBe(422);
        expect(calls).toHaveLength(0);
    });
});
