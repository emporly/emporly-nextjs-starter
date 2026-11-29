import { NextResponse } from 'next/server';
import {
    emporlyRoute,
    readJsonBody,
    refreshSessionBeforeStreaming,
} from '@/lib/route-handler';

export const GET = emporlyRoute(
    'Assistant unavailable.',
    async (ctx, request) => {
        const conversation = request.nextUrl.searchParams.get('conversation');

        if (conversation) {
            return NextResponse.json(
                await ctx.api.assistant.get({ conversation }),
            );
        }

        return NextResponse.json({ chats: await ctx.api.assistant.list() });
    },
);

export const POST = emporlyRoute(
    'Assistant request failed.',
    async (ctx, request) => {
        const body = await readJsonBody<{
            conversation: string;
            messages: Record<string, unknown>[];
        }>(request);

        if (!body.conversation) {
            return NextResponse.json(await ctx.api.assistant.create(), {
                status: 201,
            });
        }

        // The stream outlives this handler, so the cookies must be final before the first byte.
        await refreshSessionBeforeStreaming(ctx);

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

        return new NextResponse(readable, {
            headers: {
                'Content-Type': 'text/event-stream; charset=utf-8',
                'Cache-Control': 'no-cache, no-transform',
                Connection: 'keep-alive',
            },
        });
    },
);
