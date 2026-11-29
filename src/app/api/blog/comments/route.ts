import { NextResponse } from 'next/server';
import { emporlyRoute, readJsonBody } from '@/lib/route-handler';

export const POST = emporlyRoute(
    'Could not post comment.',
    async (ctx, request) => {
        const body = await readJsonBody<{ post: string; body: string }>(
            request,
        );
        const created = await ctx.api.blog.comments.create({
            post: body.post ?? '',
            body: body.body ?? '',
        });

        return NextResponse.json(created, { status: 201 });
    },
);
