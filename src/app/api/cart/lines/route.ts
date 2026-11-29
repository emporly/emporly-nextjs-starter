import { NextResponse } from 'next/server';
import {
    RouteInputError,
    emporlyRoute,
    readJsonBody,
} from '@/lib/route-handler';

export const POST = emporlyRoute(
    'Could not add item to cart.',
    async (ctx, request) => {
        const body = await readJsonBody<{
            product_id: number;
            variant_id: number | null;
            quantity: number;
        }>(request);

        if (typeof body.product_id !== 'number') {
            throw new RouteInputError(
                422,
                'validation_error',
                'product_id is required.',
            );
        }

        const cart = await ctx.cart.addLine({
            product_id: body.product_id,
            variant_id: body.variant_id ?? null,
            quantity: body.quantity ?? 1,
        });

        return NextResponse.json({ cart });
    },
);
