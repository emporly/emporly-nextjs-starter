import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const contentType = request.headers.get('content-type') ?? '';

        if (contentType.includes('multipart/form-data')) {
            const form = await request.formData();
            const action = String(form.get('action') ?? 'create');
            const attachments = form
                .getAll('attachments')
                .filter(
                    (item): item is File =>
                        item instanceof File && item.size > 0,
                );

            if (action === 'reply') {
                const conversation = Number(form.get('conversation'));
                const bodyText = String(form.get('body') ?? '').trim();
                const message = await ctx.api.me.supportTickets.reply({
                    conversation,
                    body: bodyText || null,
                    attachments: attachments.length ? attachments : null,
                });

                return applyEmporlyCookies(
                    NextResponse.json(message, { status: 201 }),
                    ctx,
                );
            }

            const subject = String(form.get('subject') ?? '').trim();
            const bodyText = String(form.get('body') ?? '').trim();
            const orderIdRaw = form.get('order_id');
            const ticket = await ctx.api.me.supportTickets.create({
                subject,
                body: bodyText,
                order_id: orderIdRaw ? Number(orderIdRaw) : null,
                attachments: attachments.length ? attachments : null,
            });

            return applyEmporlyCookies(
                NextResponse.json(ticket, { status: 201 }),
                ctx,
            );
        }

        const body = (await request.json()) as {
            action: 'read';
            conversation: number;
        };

        if (body.action === 'read') {
            const result = await ctx.api.me.supportTickets.read({
                conversation: body.conversation,
            });

            return applyEmporlyCookies(NextResponse.json(result), ctx);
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
            { code: 'server_error', message: 'Support ticket request failed.' },
            { status: 500 },
        );
    }
}
