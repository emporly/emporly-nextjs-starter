import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    try {
        const ctx = await createServerEmporly();
        const body = (await request.json()) as {
            number: string;
            email: string;
        };

        const result = await ctx.api.orders.lookup(body);

        return NextResponse.json(result);
    } catch (error) {
        if (error instanceof EmporlyError) {
            return NextResponse.json(
                {
                    code: error.code,
                    message: error.message,
                    errors: error.errors,
                },
                { status: error.status },
            );
        }

        return NextResponse.json(
            { code: 'server_error', message: 'Order lookup failed.' },
            { status: 500 },
        );
    }
}
