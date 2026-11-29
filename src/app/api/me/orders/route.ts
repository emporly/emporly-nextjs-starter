import {
    EmporlyError,
    type MeOrdersReturnRequestsCreateParams,
    type ReturnRequestItemInput,
} from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';
import { REQUEST_REASONS } from '@/lib/format';

type Reason = MeOrdersReturnRequestsCreateParams['reason'];

const REASONS = REQUEST_REASONS.map((reason) => reason.value);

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

function errorResponse(
    error: unknown,
    ctx: Awaited<ReturnType<typeof createServerEmporly>>,
    fallback: string,
) {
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
        { code: 'server_error', message: fallback },
        { status: 500 },
    );
}

export async function GET(request: Request) {
    const ctx = await createServerEmporly();
    const number = new URL(request.url).searchParams.get('number');

    if (!number) {
        return NextResponse.json(
            { code: 'validation_error', message: 'number is required.' },
            { status: 422 },
        );
    }

    try {
        const order = await ctx.api.me.orders.get({ number });

        return applyEmporlyCookies(NextResponse.json(order), ctx);
    } catch (error) {
        return errorResponse(error, ctx, 'Order unavailable.');
    }
}

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const form = await request.formData();
        const kind = form.get('kind') === 'cancel' ? 'cancel' : 'return';
        const number = String(form.get('number') ?? '');
        const reason = String(form.get('reason') ?? '') as Reason;
        const note = String(form.get('note') ?? '').trim() || null;

        const items = parseItems(form.get('items'));
        const photos = form
            .getAll('photos')
            .filter((entry): entry is File => entry instanceof File);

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

        const result =
            kind === 'cancel'
                ? await ctx.api.me.orders.cancelRequest.create({
                      number,
                      reason,
                      note,
                  })
                : await ctx.api.me.orders.returnRequests.create({
                      number,
                      reason,
                      note,
                      items: items.length > 0 ? items : null,
                      photos: photos.length > 0 ? photos : null,
                  });

        return applyEmporlyCookies(
            NextResponse.json(result, { status: 201 }),
            ctx,
        );
    } catch (error) {
        return errorResponse(error, ctx, 'Order request failed.');
    }
}
