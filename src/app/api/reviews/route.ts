import { NextResponse } from 'next/server';
import { emporlyRoute, readJsonBody } from '@/lib/route-handler';

export const POST = emporlyRoute(
    'Review request failed.',
    async (ctx, request) => {
        const body = await readJsonBody<{
            kind:
                | 'product'
                | 'service'
                | 'report_product_review'
                | 'report_service_review';
            slug: string;
            rating: number;
            comment: string | null;
            order_number: string | null;
            email: string | null;
            token: string | null;
            review_id: number;
            reason:
                | 'spam'
                | 'offensive'
                | 'off_topic'
                | 'fake'
                | 'private_info'
                | 'other';
            details: string | null;
        }>(request);
        const slug = body.slug ?? '';
        const report = {
            reason: body.reason ?? 'other',
            details: body.details ?? null,
        };
        const review = {
            rating: body.rating ?? 5,
            comment: body.comment ?? null,
            order_number: body.order_number ?? null,
            email: body.email ?? null,
            token: body.token ?? null,
        };

        if (body.kind === 'report_product_review' && body.review_id) {
            return NextResponse.json(
                await ctx.api.products.reviews.reports.create({
                    product: slug,
                    review: body.review_id,
                    ...report,
                }),
                { status: 201 },
            );
        }

        if (body.kind === 'report_service_review' && body.review_id) {
            return NextResponse.json(
                await ctx.api.services.reviews.reports.create({
                    service: slug,
                    review: body.review_id,
                    ...report,
                }),
                { status: 201 },
            );
        }

        if (body.kind === 'service') {
            return NextResponse.json(
                await ctx.api.services.reviews.create({
                    service: slug,
                    ...review,
                }),
                { status: 201 },
            );
        }

        return NextResponse.json(
            await ctx.api.products.reviews.create({ product: slug, ...review }),
            { status: 201 },
        );
    },
);
