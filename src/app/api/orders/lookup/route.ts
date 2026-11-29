import { NextResponse } from 'next/server';
import { emporlyRoute, readJsonBody } from '@/lib/route-handler';

export const POST = emporlyRoute(
    'Order lookup failed.',
    async (ctx, request) => {
        const body = await readJsonBody<{ number: string; email: string }>(
            request,
        );

        return NextResponse.json(
            await ctx.api.orders.lookup({
                number: body.number ?? '',
                email: body.email ?? '',
            }),
        );
    },
);
