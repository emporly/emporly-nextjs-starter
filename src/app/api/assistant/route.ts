import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function GET(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const url = new URL(request.url);
        const conversation = url.searchParams.get('conversation');

        if (conversation) {
            const data = await ctx.api.assistant.get({ conversation });

            return applyEmporlyCookies(NextResponse.json(data), ctx);
        }

        const list = await ctx.api.assistant.list();

        return applyEmporlyCookies(NextResponse.json({ chats: list }), ctx);
    } catch (error) {
        if (error instanceof EmporlyError) {
            return NextResponse.json(
                { code: error.code, message: error.message },
                { status: error.status },
            );
        }

        return NextResponse.json(
            { code: 'server_error', message: 'Assistant unavailable.' },
            { status: 500 },
        );
    }
}

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json().catch(() => ({}))) as {
            conversation?: string;
            messages?: Record<string, unknown>[];
        };

        if (!body.conversation) {
            const created = await ctx.api.assistant.create();

            return applyEmporlyCookies(
                NextResponse.json(created, { status: 201 }),
                ctx,
            );
        }

        const ref = await ctx.cart.current();
        const stream = ctx.api.assistant.chat(
            {
                conversation: body.conversation,
                messages: body.messages ?? [],
                cart_id: ref?.id ?? null,
            },
            { signal: request.signal },
        );

        const encoder = new TextEncoder();
        const readable = new ReadableStream({
            async start(controller) {
                try {
                    for await (const event of stream) {
                        controller.enqueue(
                            encoder.encode(
                                `data: ${JSON.stringify(event)}\n\n`,
                            ),
                        );
                    }

                    controller.enqueue(encoder.encode('data: [DONE]\n\n'));
                } catch (err) {
                    const message =
                        err instanceof Error ? err.message : 'Stream failed';
                    controller.enqueue(
                        encoder.encode(
                            `data: ${JSON.stringify({ type: 'error', message })}\n\n`,
                        ),
                    );
                } finally {
                    controller.close();
                }
            },
        });

        return new Response(readable, {
            headers: {
                'Content-Type': 'text/event-stream; charset=utf-8',
                'Cache-Control': 'no-cache, no-transform',
                Connection: 'keep-alive',
            },
        });
    } catch (error) {
        if (error instanceof EmporlyError) {
            return NextResponse.json(
                { code: error.code, message: error.message },
                { status: error.status },
            );
        }

        return NextResponse.json(
            { code: 'server_error', message: 'Assistant request failed.' },
            { status: 500 },
        );
    }
}
