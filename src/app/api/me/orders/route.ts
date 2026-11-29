import type {
    MeOrdersReturnRequestsCreateParams,
    ReturnRequestItemInput,
} from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { REQUEST_REASONS } from '@/lib/format';
import {
    RouteInputError,
    emporlyRoute,
    readFormBody,
} from '@/lib/route-handler';

type Reason = MeOrdersReturnRequestsCreateParams['reason'];

const REASONS: string[] = REQUEST_REASONS.map((reason) => reason.value);

function parseItems(raw: FormDataEntryValue | null): ReturnRequestItemInput[] {
    if (typeof raw !== 'string' || raw === '') {
        return [];
    }

    try {
        const parsed = JSON.parse(raw) as unknown;

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed
            .map((line) => ({
                order_item_id: Number(
                    (line as Record<string, unknown>).order_item_id,
                ),
                quantity: Number((line as Record<string, unknown>).quantity),
            }))
            .filter(
                (line) =>
                    Number.isInteger(line.order_item_id) &&
                    Number.isInteger(line.quantity) &&
                    line.quantity > 0,
            );
    } catch {
        return [];
    }
}

export const GET = emporlyRoute('Order unavailable.', async (ctx, request) => {
    const number = request.nextUrl.searchParams.get('number');

    if (!number) {
        throw new RouteInputError(
            422,
            'validation_error',
            'number is required.',
        );
    }

    return NextResponse.json(await ctx.api.me.orders.get({ number }));
});

export const POST = emporlyRoute(
    'Order request failed.',
    async (ctx, request) => {
        const form = await readFormBody(request);
        const kind = form.get('kind') === 'cancel' ? 'cancel' : 'return';
        const number = String(form.get('number') ?? '');
        const reason = String(form.get('reason') ?? '');
        const note = String(form.get('note') ?? '').trim() || null;

        if (!number || !REASONS.includes(reason)) {
            return NextResponse.json(
                {
                    code: 'validation_error',
                    message: 'Choose a reason.',
                    errors: { reason: ['Choose a reason.'] },
                },
                { status: 422 },
            );
        }

        const items = parseItems(form.get('items'));
        const photos = form
            .getAll('photos')
            .filter((entry): entry is File => entry instanceof File);

        const result =
            kind === 'cancel'
                ? await ctx.api.me.orders.cancelRequest.create({
                      number,
                      reason: reason as Reason,
                      note,
                  })
                : await ctx.api.me.orders.returnRequests.create({
                      number,
                      reason: reason as Reason,
                      note,
                      items: items.length > 0 ? items : null,
                      photos: photos.length > 0 ? photos : null,
                  });

        return NextResponse.json(result, { status: 201 });
    },
);
