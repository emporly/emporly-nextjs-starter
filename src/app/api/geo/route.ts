import { NextResponse } from 'next/server';
import { createServerEmporly } from '@/lib/emporly-server';

export async function GET(request: Request) {
    try {
        const ctx = await createServerEmporly();
        const url = new URL(request.url);
        const action = url.searchParams.get('action');

        if (action === 'countries') {
            return NextResponse.json({
                countries: await ctx.api.geo.countries(),
            });
        }

        if (action === 'postal') {
            const country = url.searchParams.get('country') ?? '';
            const postal_code = url.searchParams.get('postal_code') ?? '';

            return NextResponse.json(
                await ctx.api.geo.postalCodes({ country, postal_code }),
            );
        }

        if (action === 'suggest') {
            const input = url.searchParams.get('input') ?? '';
            const country = url.searchParams.get('country') ?? undefined;
            const session =
                url.searchParams.get('session') ?? crypto.randomUUID();

            return NextResponse.json(
                await ctx.api.geo.addresses.suggest({
                    input,
                    country,
                    session,
                }),
            );
        }

        if (action === 'details') {
            const id = url.searchParams.get('id') ?? '';
            const session = url.searchParams.get('session') ?? '';

            return NextResponse.json(
                await ctx.api.geo.addresses.details({ id, session }),
            );
        }

        return NextResponse.json({ code: 'bad_request' }, { status: 400 });
    } catch {
        return NextResponse.json(
            { code: 'geo_error', message: 'Geo lookup failed.' },
            { status: 500 },
        );
    }
}
