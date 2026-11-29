import { describe, expect, it } from 'vitest';
import { SESSION_COOKIE_NAME } from '@/lib/cookies';
import {
    SITE_ORIGIN,
    fakeApi,
    routeContext,
    sessionCookie,
    siteRequest,
} from '@/test/fake-api';
import { POST } from './route';

describe('POST /api/assistant', () => {
    it('refreshes an expiring session before streaming and sets the cookie on the stream response', async () => {
        const calls = fakeApi((call) =>
            call.path === '/customers/token/refresh'
                ? {
                      body: {
                          data: {
                              access_token: 'emp_cat_stream_new',
                              refresh_token: 'emp_crt_stream_new',
                              expires_at: new Date(
                                  Date.now() + 3_600_000,
                              ).toISOString(),
                          },
                      },
                  }
                : { body: {} },
        );

        const response = await POST(
            siteRequest('/api/assistant', {
                method: 'POST',
                headers: { origin: SITE_ORIGIN },
                cookies: {
                    [SESSION_COOKIE_NAME]: sessionCookie(
                        'emp_cat_stream_old',
                        'emp_crt_stream_old',
                        new Date(Date.now() + 5_000),
                    ),
                },
                json: { conversation: 'conv-1', messages: [] },
            }),
            routeContext(),
        );

        expect(response.headers.get('content-type')).toContain(
            'text/event-stream',
        );
        expect(response.cookies.get(SESSION_COOKIE_NAME)?.value).toContain(
            'emp_cat_stream_new',
        );

        await response.text();

        const chat = calls.find((call) => call.path.startsWith('/assistant'));
        expect(calls[0].path).toBe('/customers/token/refresh');
        expect(chat?.headers['x-customer-token']).toBe('emp_cat_stream_new');
    });
});
