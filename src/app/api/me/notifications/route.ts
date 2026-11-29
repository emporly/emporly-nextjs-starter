import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as {
            action: 'read' | 'read_all' | 'delete' | 'preferences';
            notification?: string;
            sounds?: boolean | null;
        };

        if (body.action === 'read_all') {
            await ctx.api.me.notifications.readAll();

            return applyEmporlyCookies(NextResponse.json({ ok: true }), ctx);
        }

        if (body.action === 'read' && body.notification) {
            await ctx.api.me.notifications.read({
                notification: body.notification,
            });

            return applyEmporlyCookies(NextResponse.json({ ok: true }), ctx);
        }

        if (body.action === 'delete' && body.notification) {
            await ctx.api.me.notifications.delete({
                notification: body.notification,
            });

            return applyEmporlyCookies(NextResponse.json({ ok: true }), ctx);
        }

        if (body.action === 'preferences') {
            const prefs = await ctx.api.me.notifications.preferences.update({
                sounds: body.sounds ?? null,
            });

            return applyEmporlyCookies(NextResponse.json(prefs), ctx);
        }

        return NextResponse.json({ code: 'bad_request' }, { status: 400 });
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
            { code: 'server_error', message: 'Notification update failed.' },
            { status: 500 },
        );
    }
}
