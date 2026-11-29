import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function GET(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const url = new URL(request.url);
        const mode = url.searchParams.get('mode');

        if (mode === 'widget') {
            const widget = await ctx.api.me.messages.widget();

            return applyEmporlyCookies(NextResponse.json(widget), ctx);
        }

        const conversation = url.searchParams.get('conversation');

        if (conversation) {
            const detail = await ctx.api.me.messages.get({
                conversation: Number(conversation),
            });

            return applyEmporlyCookies(NextResponse.json(detail), ctx);
        }

        const list = await ctx.api.me.messages.list();

        return applyEmporlyCookies(NextResponse.json(list), ctx);
    } catch (error) {
        if (error instanceof EmporlyError) {
            return applyEmporlyCookies(
                NextResponse.json(
                    { code: error.code, message: error.message },
                    { status: error.status },
                ),
                ctx,
            );
        }

        return NextResponse.json(
            { code: 'server_error', message: 'Messages unavailable.' },
            { status: 500 },
        );
    }
}

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as {
            action:
                | 'create'
                | 'reply'
                | 'read'
                | 'archive'
                | 'report'
                | 'broadcast_auth';
            store_id?: number;
            conversation?: number;
            message?: number;
            body?: string | null;
            archived?: boolean;
            reason?:
                | 'spam'
                | 'harassment'
                | 'scam'
                | 'off_platform'
                | 'offensive'
                | 'other';
            details?: string | null;
            socket_id?: string;
            channel_name?: string;
        };

        if (
            body.action === 'broadcast_auth' &&
            body.socket_id &&
            body.channel_name
        ) {
            const auth = await ctx.api.me.broadcasting.auth({
                socket_id: body.socket_id,
                channel_name: body.channel_name,
            });

            return applyEmporlyCookies(NextResponse.json(auth), ctx);
        }

        if (body.action === 'create' && body.store_id) {
            const chat = await ctx.api.me.messages.create({
                store_id: body.store_id,
                body: body.body ?? null,
            });

            return applyEmporlyCookies(
                NextResponse.json(chat, { status: 201 }),
                ctx,
            );
        }

        if (body.action === 'reply' && body.conversation) {
            const msg = await ctx.api.me.messages.reply({
                conversation: body.conversation,
                body: body.body ?? null,
            });

            return applyEmporlyCookies(
                NextResponse.json(msg, { status: 201 }),
                ctx,
            );
        }

        if (body.action === 'read' && body.conversation) {
            const res = await ctx.api.me.messages.read({
                conversation: body.conversation,
            });

            return applyEmporlyCookies(NextResponse.json(res), ctx);
        }

        if (body.action === 'archive' && body.conversation) {
            const res = await ctx.api.me.messages.update({
                conversation: body.conversation,
                archived: Boolean(body.archived),
            });

            return applyEmporlyCookies(NextResponse.json(res), ctx);
        }

        if (body.action === 'report' && body.conversation && body.message) {
            const res = await ctx.api.me.messages.reports.create({
                conversation: body.conversation,
                message: body.message,
                reason: body.reason ?? 'other',
                details: body.details ?? null,
            });

            return applyEmporlyCookies(
                NextResponse.json(res, { status: 201 }),
                ctx,
            );
        }

        return NextResponse.json({ code: 'bad_request' }, { status: 400 });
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
            { code: 'server_error', message: 'Chat action failed.' },
            { status: 500 },
        );
    }
}
