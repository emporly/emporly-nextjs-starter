import { NextResponse } from 'next/server';
import {
    RouteInputError,
    emporlyRoute,
    readJsonBody,
} from '@/lib/route-handler';

export const PATCH = emporlyRoute<{ key: string }>(
    'Could not update cart line.',
    async (ctx, request, { key }) => {
        const body = await readJsonBody<{ quantity: number }>(request);

        if (typeof body.quantity !== 'number') {
            throw new RouteInputError(
                422,
                'validation_error',
                'quantity is required.',
            );
        }

        const cart = await ctx.cart.updateLine({
            line: key,
            quantity: body.quantity,
        });

        return NextResponse.json({ cart });
    },
);

export const DELETE = emporlyRoute<{ key: string }>(
    'Could not remove cart line.',
    async (ctx, _request, { key }) =>
        NextResponse.json({ cart: await ctx.cart.removeLine({ line: key }) }),
);
