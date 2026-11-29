import { NextResponse } from 'next/server';
import {
    RouteInputError,
    emporlyRoute,
    readJsonBody,
} from '@/lib/route-handler';

export const POST = emporlyRoute(
    'Notification update failed.',
    async (ctx, request) => {
        const body = await readJsonBody<{
            action: 'read' | 'read_all' | 'delete';
            notification: string;
        }>(request);

        if (body.action === 'read_all') {
            await ctx.api.me.notifications.readAll();
        } else if (body.action === 'read' && body.notification) {
            await ctx.api.me.notifications.read({
                notification: body.notification,
            });
        } else if (body.action === 'delete' && body.notification) {
            await ctx.api.me.notifications.delete({
                notification: body.notification,
            });
        } else {
            throw new RouteInputError(400, 'bad_request', 'Unknown action.');
        }

        return NextResponse.json({ ok: true });
    },
);
