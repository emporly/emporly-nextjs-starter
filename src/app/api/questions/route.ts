import { NextResponse } from 'next/server';
import { emporlyRoute, readJsonBody } from '@/lib/route-handler';

export const POST = emporlyRoute(
    'Question request failed.',
    async (ctx, request) => {
        const body = await readJsonBody<{
            kind: 'ask' | 'report';
            product: string;
            body: string;
            question_id: number;
            reason:
                | 'spam'
                | 'harassment'
                | 'scam'
                | 'off_platform'
                | 'offensive'
                | 'other';
            details: string | null;
        }>(request);
        const product = body.product ?? '';

        if (body.kind === 'report' && body.question_id) {
            const report = await ctx.api.products.questions.reports.create({
                product,
                question: body.question_id,
                reason: body.reason ?? 'other',
                details: body.details ?? null,
            });

            return NextResponse.json(report, { status: 201 });
        }

        const created = await ctx.api.products.questions.create({
            product,
            body: body.body ?? '',
        });

        return NextResponse.json(created, { status: 201 });
    },
);
