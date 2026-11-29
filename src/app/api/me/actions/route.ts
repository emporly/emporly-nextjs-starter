import { EmporlyError, type MeActionsCreateParams } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as MeActionsCreateParams;
        const created = await ctx.api.me.actions.create(body);

        return applyEmporlyCookies(
            NextResponse.json(created, { status: 201 }),
            ctx,
        );
    } catch (error) {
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
            {
                code: 'server_error',
                message: 'Could not start shopper action.',
            },
            { status: 500 },
        );
    }
}
