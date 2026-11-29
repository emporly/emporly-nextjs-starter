import { NextResponse } from 'next/server';
import { emporlyRoute, readJsonBody } from '@/lib/route-handler';

export const POST = emporlyRoute(
    'Subscription update failed.',
    async (ctx, request) => {
        const body = await readJsonBody<{
            action: 'cancel' | 'pause' | 'skip';
            subscription: number;
            reason: string | null;
        }>(request);
        const subscription = Number(body.subscription);

        const result =
            body.action === 'pause'
                ? await ctx.api.me.subscriptions.pause({ subscription })
                : body.action === 'skip'
                  ? await ctx.api.me.subscriptions.skip({ subscription })
                  : await ctx.api.me.subscriptions.cancel({
                        subscription,
                        reason: body.reason ?? null,
                    });

        return NextResponse.json(result);
    },
);
