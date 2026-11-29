import { EmporlyError, type CustomerSessionData } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

function errorResponse(error: unknown, fallback = 'Session error') {
    if (error instanceof EmporlyError) {
        return NextResponse.json(
            {
                code: error.code,
                message: error.message,
                errors: error.errors,
            },
            { status: error.status },
        );
    }

    return NextResponse.json(
        { code: 'server_error', message: fallback },
        { status: 500 },
    );
}

export async function GET() {
    try {
        const ctx = await createServerEmporly();
        const session = await ctx.session.get();

        if (!session) {
            return NextResponse.json({
                authenticated: false,
                customer: null,
            });
        }

        try {
            const customer = await ctx.api.me.get();
            const response = NextResponse.json({
                authenticated: true,
                customer,
            });

            return applyEmporlyCookies(response, ctx);
        } catch (error) {
            if (error instanceof EmporlyError && error.status === 401) {
                await ctx.cookieStore.storage.remove('emporly_session');
                const response = NextResponse.json({
                    authenticated: false,
                    customer: null,
                });

                return applyEmporlyCookies(response, ctx);
            }

            throw error;
        }
    } catch (error) {
        return errorResponse(error);
    }
}

export async function POST(request: Request) {
    try {
        const ctx = await createServerEmporly();
        const payload = (await request.json()) as Partial<CustomerSessionData>;

        if (
            typeof payload.access_token !== 'string' ||
            typeof payload.refresh_token !== 'string' ||
            typeof payload.expires_at !== 'string'
        ) {
            return NextResponse.json(
                { code: 'invalid_session', message: 'Missing token fields.' },
                { status: 422 },
            );
        }

        await ctx.session.signIn({
            access_token: payload.access_token,
            refresh_token: payload.refresh_token,
            expires_at: payload.expires_at,
            customer: payload.customer,
        });

        try {
            await ctx.cart.merge();
        } catch {
            // Preserve the signed-in session even if a guest cart could not merge.
        }

        const [customer, cart] = await Promise.all([
            payload.customer ?? ctx.api.me.get(),
            ctx.cart.get().catch(() => null),
        ]);

        const response = NextResponse.json({
            authenticated: true,
            customer,
            cart,
        });

        return applyEmporlyCookies(response, ctx);
    } catch (error) {
        return errorResponse(error);
    }
}

export async function DELETE() {
    try {
        const ctx = await createServerEmporly();
        const session = await ctx.session.get();

        if (session) {
            try {
                await ctx.api.customers.logout();
            } catch {
                // Always clear the local session cookie cleanly.
            }
        }

        await ctx.cookieStore.storage.remove('emporly_session');
        const response = NextResponse.json({ authenticated: false });

        return applyEmporlyCookies(response, ctx);
    } catch (error) {
        return errorResponse(error);
    }
}
