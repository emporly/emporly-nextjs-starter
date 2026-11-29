import { NextResponse } from 'next/server';
import { emporlyRoute, readJsonBody } from '@/lib/route-handler';

type OrderRequestReason =
    'damaged' | 'wrong_item' | 'not_as_described' | 'changed_mind' | 'other';

export const POST = emporlyRoute(
    'Order request failed.',
    async (ctx, request) => {
        const body = await readJsonBody<{
            kind: 'return' | 'cancel';
            number: string;
            reason: OrderRequestReason;
            note: string | null;
        }>(request);
        const params = {
            number: body.number ?? '',
            reason: body.reason ?? 'other',
            note: body.note ?? null,
        };

        const result =
            body.kind === 'cancel'
                ? await ctx.api.me.orders.cancelRequest.create(params)
                : await ctx.api.me.orders.returnRequests.create(params);

        return NextResponse.json(result, { status: 201 });
    },
);
