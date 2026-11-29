import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as {
            kind: 'return' | 'cancel';
            number: string;
            reason:
                | 'damaged'
                | 'wrong_item'
                | 'not_as_described'
                | 'changed_mind'
                | 'other';
            note?: string | null;
        };

        const result =
            body.kind === 'cancel'
                ? await ctx.api.me.orders.cancelRequest.create({
                      number: body.number,
                      reason: body.reason,
                      note: body.note ?? null,
                  })
                : await ctx.api.me.orders.returnRequests.create({
                      number: body.number,
                      reason: body.reason,
                      note: body.note ?? null,
                  });

        return applyEmporlyCookies(
            NextResponse.json(result, { status: 201 }),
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
            { code: 'server_error', message: 'Order request failed.' },
            { status: 500 },
        );
    }
}
