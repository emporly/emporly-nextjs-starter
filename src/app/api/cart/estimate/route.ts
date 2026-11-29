import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

export async function POST(request: Request) {
    const ctx = await createServerEmporly();

    try {
        const body = (await request.json()) as {
            country_code: string;
            postal_code?: string;
            state?: string;
            city?: string;
            line1?: string;
            coupon_codes?: string[];
            shipping_rates?: Record<string, string>;
            payment_method?: 'cod' | 'stripe' | 'paypal' | null;
        };

        const estimate = await ctx.cart.estimate({
            shipping_address: {
                country_code: body.country_code,
                postcode: body.postal_code ?? null,
                state: body.state ?? null,
                city: body.city ?? null,
                line1: body.line1 ?? null,
            },
            coupon_codes: body.coupon_codes ?? null,
            shipping_rates: body.shipping_rates ?? null,
            payment_method: body.payment_method ?? null,
        });

        return applyEmporlyCookies(NextResponse.json({ estimate }), ctx);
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
            { code: 'server_error', message: 'Could not estimate shipping.' },
            { status: 500 },
        );
    }
}
