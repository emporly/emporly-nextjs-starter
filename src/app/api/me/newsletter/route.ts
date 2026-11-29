import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function PATCH(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as { subscribed: boolean };
        const result = await ctx.api.me.newsletter.update({
            subscribed: Boolean(body.subscribed),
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
            { code: 'server_error', message: 'Newsletter update failed.' },
            { status: 500 },
        );
    }
}
