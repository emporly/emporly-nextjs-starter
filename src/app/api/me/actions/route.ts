import type { MeActionsCreateParams } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { emporlyRoute, readJsonBody } from '@/lib/route-handler';
import { siteOrigin } from '@/lib/site-url';

export const POST = emporlyRoute(
    'Could not start shopper action.',
    async (ctx, request) => {
        const body = await readJsonBody<MeActionsCreateParams>(request);
        const created = await ctx.api.me.actions.create({
            ...(body as MeActionsCreateParams),
            origin: siteOrigin(),
        });

        return NextResponse.json(created, { status: 201 });
    },
);
