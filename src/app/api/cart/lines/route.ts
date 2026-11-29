import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as {
            product_id?: number;
            variant_id?: number | null;
            quantity?: number;
        };

        if (typeof body.product_id !== 'number') {
            return NextResponse.json(
                {
                    code: 'validation_error',
                    message: 'product_id is required.',
                },
                { status: 422 },
            );
        }

        const cart = await ctx.cart.addLine({
            product_id: body.product_id,
            variant_id: body.variant_id ?? null,
            quantity: body.quantity ?? 1,
        });

        return applyEmporlyCookies(NextResponse.json({ cart }), ctx);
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
            { code: 'server_error', message: 'Could not add item to cart.' },
            { status: 500 },
        );
    }
}
