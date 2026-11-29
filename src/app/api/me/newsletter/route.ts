import { NextResponse } from 'next/server';
import { emporlyRoute, readJsonBody } from '@/lib/route-handler';

export const PATCH = emporlyRoute(
    'Newsletter update failed.',
    async (ctx, request) => {
        const body = await readJsonBody<{ subscribed: boolean }>(request);

        return NextResponse.json(
            await ctx.api.me.newsletter.update({
                subscribed: Boolean(body.subscribed),
            }),
        );
    },
);
