import { describe, expect, it, vi } from 'vitest';
import { SESSION_COOKIE_NAME } from '@/lib/cookies';
import {
    SITE_ORIGIN,
    fakeApi,
    routeContext,
    sessionCookie,
    siteRequest,
} from '@/test/fake-api';
import { POST } from './route';

const signedIn = {
    [SESSION_COOKIE_NAME]: sessionCookie(
        'emp_cat_valid',
        'emp_crt_valid',
        new Date(Date.now() + 3_600_000),
    ),
};

function createdAction() {
    return {
        status: 201,
        body: {
            data: {
                id: 'act_1',
                url: 'https://api.example.test/embed/action/act_1',
                expires_at: new Date().toISOString(),
            },
        },
    };
}

describe('POST /api/me/actions', () => {
    it('opens the action for the origin of NEXT_PUBLIC_SITE_URL', async () => {
        vi.stubEnv('NEXT_PUBLIC_SITE_URL', `${SITE_ORIGIN}/`);
        const calls = fakeApi(createdAction);

        const response = await POST(
            siteRequest('/api/me/actions', {
                method: 'POST',
                cookies: signedIn,
                headers: { origin: SITE_ORIGIN },
                json: { type: 'newsletter.subscribe' },
            }),
            routeContext(),
        );

        expect(response.status).toBe(201);
        expect(calls).toHaveLength(1);
        expect(calls[0].path).toBe('/me/actions');
        expect(calls[0].body).toMatchObject({
            type: 'newsletter.subscribe',
            origin: SITE_ORIGIN,
        });
    });

    it('ignores an origin posted by the browser', async () => {
        const calls = fakeApi(createdAction);

        await POST(
            siteRequest('/api/me/actions', {
                method: 'POST',
                cookies: signedIn,
                headers: { origin: SITE_ORIGIN },
                json: {
                    type: 'profile.update',
                    origin: 'https://attacker.example',
                },
            }),
            routeContext(),
        );

        expect(calls[0].body?.origin).toBe(SITE_ORIGIN);
    });
});
