import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    try {
        const ctx = await createServerEmporly();
        const body = (await request.json()) as {
            email: string;
            name?: string | null;
            also_marketplace?: boolean | null;
            website?: string | null;
        };

        const result = await ctx.api.newsletter.subscribe(body);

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
            { code: 'server_error', message: 'Subscription failed.' },
            { status: 500 },
        );
    }
}
