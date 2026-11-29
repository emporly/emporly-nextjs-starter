import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as {
            kind?: 'ask' | 'report';
            product: string;
            body?: string;
            question_id?: number;
            reason?:
                | 'spam'
                | 'harassment'
                | 'scam'
                | 'off_platform'
                | 'offensive'
                | 'other';
            details?: string | null;
        };

        if (body.kind === 'report' && body.question_id) {
            const res = await ctx.api.products.questions.reports.create({
                product: body.product,
                question: body.question_id,
                reason: body.reason ?? 'other',
                details: body.details ?? null,
            });

            return applyEmporlyCookies(
                NextResponse.json(res, { status: 201 }),
                ctx,
            );
        }

        const created = await ctx.api.products.questions.create({
            product: body.product,
            body: body.body ?? '',
        });

        return applyEmporlyCookies(
            NextResponse.json(created, { status: 201 }),
            ctx,
        );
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
            { code: 'server_error', message: 'Question request failed.' },
            { status: 500 },
        );
    }
}
