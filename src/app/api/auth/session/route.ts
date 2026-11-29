import { EmporlyError, type CustomerSessionData } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME, createCookieStorage } from '@/lib/cookies';
import { createEmporlyClients } from '@/lib/emporly-server';
import {
    RouteInputError,
    emporlyRoute,
    readJsonBody,
} from '@/lib/route-handler';

const MAX_TOKEN_LENGTH = 512;

function isToken(value: unknown): value is string {
    return (
        typeof value === 'string' &&
        value.length > 0 &&
        value.length <= MAX_TOKEN_LENGTH
    );
}

export const GET = emporlyRoute('Session error.', async (ctx) => {
    if (!(await ctx.session.get())) {
        return NextResponse.json({ authenticated: false, customer: null });
    }

    try {
        const customer = await ctx.api.me.get();

        return NextResponse.json({ authenticated: true, customer });
    } catch (error) {
        if (error instanceof EmporlyError && error.status === 401) {
            await ctx.cookieStore.storage.remove(SESSION_COOKIE_NAME);

            return NextResponse.json({ authenticated: false, customer: null });
        }

        throw error;
    }
});

export const POST = emporlyRoute('Could not sign in.', async (ctx, request) => {
    const payload = await readJsonBody<CustomerSessionData>(request);

    if (
        !isToken(payload.access_token) ||
        !isToken(payload.refresh_token) ||
        typeof payload.expires_at !== 'string' ||
        !Number.isFinite(Date.parse(payload.expires_at))
    ) {
        throw new RouteInputError(
            422,
            'invalid_session',
            'Missing token fields.',
        );
    }

    const session: CustomerSessionData = {
        access_token: payload.access_token,
        refresh_token: payload.refresh_token,
        expires_at: payload.expires_at,
    };
    const candidate = createCookieStorage({
        [SESSION_COOKIE_NAME]: JSON.stringify(session),
    });

    const customer = await createEmporlyClients(
        ctx.env,
        candidate.storage,
        ctx.shopperIp,
    )
        .api.me.get()
        .catch((error: unknown) => {
            if (error instanceof EmporlyError && error.status === 401) {
                throw new RouteInputError(
                    401,
                    'invalid_session',
                    'This sign-in could not be verified.',
                );
            }

            throw error;
        });

    await ctx.session.signIn(session);
    await ctx.cart.merge().catch(() => null);
    const cart = await ctx.cart.get().catch(() => null);

    return NextResponse.json({ authenticated: true, customer, cart });
});

export const DELETE = emporlyRoute('Could not sign out.', async (ctx) => {
    if (await ctx.session.get()) {
        await ctx.api.customers.logout().catch(() => null);
    }

    await ctx.cookieStore.storage.remove(SESSION_COOKIE_NAME);
    await ctx.cart.clear();

    return NextResponse.json({ authenticated: false });
});
