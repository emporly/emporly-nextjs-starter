import type {
    MeAddressesCreateParams,
    MeAddressesUpdateParams,
} from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { emporlyRoute, readJsonBody } from '@/lib/route-handler';

const FAILED = 'Address action failed.';

export const GET = emporlyRoute(FAILED, async (ctx) =>
    NextResponse.json({ addresses: await ctx.api.me.addresses.list() }),
);

export const POST = emporlyRoute(FAILED, async (ctx, request) => {
    const body = await readJsonBody<MeAddressesCreateParams>(request);
    const address = await ctx.api.me.addresses.create(
        body as MeAddressesCreateParams,
    );

    return NextResponse.json({ address }, { status: 201 });
});

export const PATCH = emporlyRoute(FAILED, async (ctx, request) => {
    const body = await readJsonBody<
        MeAddressesUpdateParams & { action: 'default' | 'update' }
    >(request);

    if (body.action === 'default') {
        const address = await ctx.api.me.addresses.default({
            address: Number(body.address),
        });

        return NextResponse.json({ address });
    }

    const address = await ctx.api.me.addresses.update(
        body as MeAddressesUpdateParams,
    );

    return NextResponse.json({ address });
});

export const DELETE = emporlyRoute(FAILED, async (ctx, request) => {
    await ctx.api.me.addresses.delete({
        address: Number(request.nextUrl.searchParams.get('id')),
    });

    return NextResponse.json({ deleted: true });
});
