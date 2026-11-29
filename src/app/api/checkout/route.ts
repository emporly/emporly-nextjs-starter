import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json().catch(() => ({}))) as {
            cart_id?: string;
            cart_secret?: string | null;
        };

        const ref = body.cart_id
            ? { id: body.cart_id, secret: body.cart_secret ?? undefined }
            : await ctx.cart.current();

        if (!ref) {
            return NextResponse.json(
                { code: 'empty_cart', message: 'Your cart is empty.' },
                { status: 422 },
            );
        }

        const session = await ctx.api.checkoutSessions.create({
            cart_id: ref.id,
            cart_secret: ref.secret ?? null,
        });

        return applyEmporlyCookies(
            NextResponse.json(session, { status: 201 }),
            ctx,
        );
    } catch (error) {
        if (error instanceof EmporlyError) {
            return applyEmporlyCookies(
                NextResponse.json(
                    {
                        code: error.code,
                        message: error.message,
                        errors: error.errors,
                    },
                    { status: error.status },
                ),
                ctx,
            );
        }

        return NextResponse.json(
            {
                code: 'server_error',
                message: 'Could not start checkout session.',
            },
            { status: 500 },
        );
    }
}
