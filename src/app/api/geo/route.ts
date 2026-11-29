import { NextResponse } from 'next/server';
import { RouteInputError, emporlyRoute } from '@/lib/route-handler';

export const GET = emporlyRoute('Geo lookup failed.', async (ctx, request) => {
    const query = request.nextUrl.searchParams;
    const action = query.get('action');

    if (action === 'countries') {
        return NextResponse.json({
            countries: await ctx.api.geo.countries(),
        });
    }

    if (action === 'postal') {
        return NextResponse.json(
            await ctx.api.geo.postalCodes({
                country: query.get('country') ?? '',
                postal_code: query.get('postal_code') ?? '',
            }),
        );
    }

    if (action === 'suggest') {
        return NextResponse.json(
            await ctx.api.geo.addresses.suggest({
                input: query.get('input') ?? '',
                country: query.get('country') ?? undefined,
                session: query.get('session') ?? crypto.randomUUID(),
            }),
        );
    }

    if (action === 'details') {
        return NextResponse.json(
            await ctx.api.geo.addresses.details({
                id: query.get('id') ?? '',
                session: query.get('session') ?? '',
            }),
        );
    }

    throw new RouteInputError(400, 'bad_request', 'Unknown geo action.');
});
