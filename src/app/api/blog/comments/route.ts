import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as { post: string; body: string };
        const created = await ctx.api.blog.comments.create(body);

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
            { code: 'server_error', message: 'Could not post comment.' },
            { status: 500 },
        );
    }
}
