import {
    EmporlyError,
    type MeAddressesCreateParams,
    type MeAddressesUpdateParams,
} from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

function handleError(
    error: unknown,
    ctx: Awaited<ReturnType<typeof createServerEmporly>>,
) {
    if (error instanceof EmporlyError) {
        return applyEmporlyCookies(
            NextResponse.json(
                {
                    code: error.code,
                    message: error.message,
                    errors: error.errors,
                },
                { status: error.status },
            ),
            ctx,
        );
    }

    return NextResponse.json(
        { code: 'server_error', message: 'Address action failed.' },
        { status: 500 },
    );
}

export async function GET() {
    const ctx = await createServerEmporly();

    try {
        const addresses = await ctx.api.me.addresses.list();

        return applyEmporlyCookies(NextResponse.json({ addresses }), ctx);
    } catch (error) {
        return handleError(error, ctx);
    }
}

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as MeAddressesCreateParams;
        const created = await ctx.api.me.addresses.create(body);

        return applyEmporlyCookies(
            NextResponse.json({ address: created }, { status: 201 }),
            ctx,
        );
    } catch (error) {
        return handleError(error, ctx);
    }
}

export async function PATCH(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body =
            (await request.json()) as Partial<MeAddressesUpdateParams> & {
                action?: 'default' | 'update';
                address: number;
            };

        if (body.action === 'default') {
            const address = await ctx.api.me.addresses.default({
                address: body.address,
            });

            return applyEmporlyCookies(NextResponse.json({ address }), ctx);
        }

        const address = await ctx.api.me.addresses.update(
            body as MeAddressesUpdateParams,
        );

        return applyEmporlyCookies(NextResponse.json({ address }), ctx);
    } catch (error) {
        return handleError(error, ctx);
    }
}

export async function DELETE(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const url = new URL(request.url);
        const id = Number(url.searchParams.get('id'));
        await ctx.api.me.addresses.delete({ address: id });

        return applyEmporlyCookies(NextResponse.json({ deleted: true }), ctx);
    } catch (error) {
        return handleError(error, ctx);
    }
}
