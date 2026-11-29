import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as {
            action: 'cancel' | 'pause' | 'skip';
            subscription: number;
            reason?: string | null;
        };

        const result =
            body.action === 'pause'
                ? await ctx.api.me.subscriptions.pause({
                      subscription: body.subscription,
                  })
                : body.action === 'skip'
                  ? await ctx.api.me.subscriptions.skip({
                        subscription: body.subscription,
                    })
                  : await ctx.api.me.subscriptions.cancel({
                        subscription: body.subscription,
                        reason: body.reason ?? null,
                    });

        return applyEmporlyCookies(NextResponse.json(result), ctx);
    } catch (error) {
        if (error instanceof EmporlyError) {
            return applyEmporlyCookies(
                NextResponse.json(
                    { code: error.code, message: error.message },
                    { status: error.status },
                ),
                ctx,
            );
        }

        return NextResponse.json(
            { code: 'server_error', message: 'Subscription update failed.' },
            { status: 500 },
        );
    }
}
