import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function PATCH(
    request: Request,
    context: { params: Promise<{ key: string }> },
) {
    const ctx = await createServerEmporly();

    try {
        const { key } = await context.params;
        const body = (await request.json()) as { quantity?: number };

        if (typeof body.quantity !== 'number') {
            return NextResponse.json(
                { code: 'validation_error', message: 'quantity is required.' },
                { status: 422 },
            );
        }

        const cart = await ctx.cart.updateLine({
            line: key,
            quantity: body.quantity,
        });

        return applyEmporlyCookies(NextResponse.json({ cart }), ctx);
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
            { code: 'server_error', message: 'Could not update cart line.' },
            { status: 500 },
        );
    }
}

export async function DELETE(
    _request: Request,
    context: { params: Promise<{ key: string }> },
) {
    const ctx = await createServerEmporly();

    try {
        const { key } = await context.params;
        const cart = await ctx.cart.removeLine({ line: key });

        return applyEmporlyCookies(NextResponse.json({ cart }), ctx);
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
            { code: 'server_error', message: 'Could not remove cart line.' },
            { status: 500 },
        );
    }
}
