import { NextResponse } from 'next/server';
import {
    RouteInputError,
    emporlyRoute,
    readJsonBody,
} from '@/lib/route-handler';

export const GET = emporlyRoute(
    'Messages unavailable.',
    async (ctx, request) => {
        const query = request.nextUrl.searchParams;

        if (query.get('mode') === 'widget') {
            return NextResponse.json(await ctx.api.me.messages.widget());
        }

        const conversation = query.get('conversation');

        if (conversation) {
            return NextResponse.json(
                await ctx.api.me.messages.get({
                    conversation: Number(conversation),
                }),
            );
        }

        return NextResponse.json(await ctx.api.me.messages.list());
    },
);

export const POST = emporlyRoute(
    'Chat action failed.',
    async (ctx, request) => {
        const body = await readJsonBody<{
            action: 'create' | 'reply' | 'read' | 'archive' | 'report';
            store_id: number;
            conversation: number;
            message: number;
            body: string | null;
            archived: boolean;
            reason:
                | 'spam'
                | 'harassment'
                | 'scam'
                | 'off_platform'
                | 'offensive'
                | 'other';
            details: string | null;
        }>(request);
        const messages = ctx.api.me.messages;

        if (body.action === 'create' && body.store_id) {
            return NextResponse.json(
                await messages.create({
                    store_id: body.store_id,
                    body: body.body ?? null,
                }),
                { status: 201 },
            );
        }

        if (body.action === 'reply' && body.conversation) {
            return NextResponse.json(
                await messages.reply({
                    conversation: body.conversation,
                    body: body.body ?? null,
                }),
                { status: 201 },
            );
        }

        if (body.action === 'read' && body.conversation) {
            return NextResponse.json(
                await messages.read({ conversation: body.conversation }),
            );
        }

        if (body.action === 'archive' && body.conversation) {
            return NextResponse.json(
                await messages.update({
                    conversation: body.conversation,
                    archived: Boolean(body.archived),
                }),
            );
        }

        if (body.action === 'report' && body.conversation && body.message) {
            return NextResponse.json(
                await messages.reports.create({
                    conversation: body.conversation,
                    message: body.message,
                    reason: body.reason ?? 'other',
                    details: body.details ?? null,
                }),
                { status: 201 },
            );
        }

        throw new RouteInputError(400, 'bad_request', 'Unknown chat action.');
    },
);
