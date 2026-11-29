import { NextResponse } from 'next/server';
import { emporlyRoute, readJsonBody } from '@/lib/route-handler';

export const POST = emporlyRoute(
    'Subscription failed.',
    async (ctx, request) => {
        const body = await readJsonBody<{
            email: string;
            name: string | null;
            also_marketplace: boolean | null;
            website: string | null;
        }>(request);

        return NextResponse.json(
            await ctx.api.newsletter.subscribe({
                email: body.email ?? '',
                name: body.name ?? null,
                also_marketplace: body.also_marketplace ?? null,
                website: body.website ?? null,
            }),
        );
    },
);
