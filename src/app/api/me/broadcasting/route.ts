import { NextResponse } from 'next/server';
import {
    RouteInputError,
    emporlyRoute,
    readJsonBody,
} from '@/lib/route-handler';

export const GET = emporlyRoute('Live updates unavailable.', async (ctx) =>
    NextResponse.json(await ctx.api.me.broadcasting.config()),
);

export const POST = emporlyRoute(
    'Could not authorize the live channel.',
    async (ctx, request) => {
        const body = await readJsonBody<{
            socket_id: string;
            channel_name: string;
        }>(request);

        if (
            typeof body.socket_id !== 'string' ||
            typeof body.channel_name !== 'string'
        ) {
            throw new RouteInputError(
                422,
                'validation_error',
                'socket_id and channel_name are required.',
            );
        }

        return NextResponse.json(
            await ctx.api.me.broadcasting.auth({
                socket_id: body.socket_id,
                channel_name: body.channel_name,
            }),
        );
    },
);
