import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as {
            kind?:
                | 'product'
                | 'service'
                | 'report_product_review'
                | 'report_service_review';
            slug: string;
            rating?: number;
            comment?: string | null;
            order_number?: string | null;
            email?: string | null;
            token?: string | null;
            review_id?: number;
            reason?:
                | 'spam'
                | 'offensive'
                | 'off_topic'
                | 'fake'
                | 'private_info'
                | 'other';
            details?: string | null;
        };

        if (body.kind === 'report_product_review' && body.review_id) {
            const res = await ctx.api.products.reviews.reports.create({
                product: body.slug,
                review: body.review_id,
                reason: body.reason ?? 'other',
                details: body.details ?? null,
            });

            return applyEmporlyCookies(
                NextResponse.json(res, { status: 201 }),
                ctx,
            );
        }

        if (body.kind === 'report_service_review' && body.review_id) {
            const res = await ctx.api.services.reviews.reports.create({
                service: body.slug,
                review: body.review_id,
                reason: body.reason ?? 'other',
                details: body.details ?? null,
            });

            return applyEmporlyCookies(
                NextResponse.json(res, { status: 201 }),
                ctx,
            );
        }

        if (body.kind === 'service') {
            const review = await ctx.api.services.reviews.create({
                service: body.slug,
                rating: body.rating ?? 5,
                comment: body.comment ?? null,
                order_number: body.order_number ?? null,
                email: body.email ?? null,
                token: body.token ?? null,
            });

            return applyEmporlyCookies(
                NextResponse.json(review, { status: 201 }),
                ctx,
            );
        }

        const review = await ctx.api.products.reviews.create({
            product: body.slug,
            rating: body.rating ?? 5,
            comment: body.comment ?? null,
            order_number: body.order_number ?? null,
            email: body.email ?? null,
            token: body.token ?? null,
        });

        return applyEmporlyCookies(
            NextResponse.json(review, { status: 201 }),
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
            { code: 'server_error', message: 'Review request failed.' },
            { status: 500 },
        );
    }
}
