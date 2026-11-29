import { NextResponse } from 'next/server';
import {
    RouteInputError,
    emporlyRoute,
    readJsonBody,
} from '@/lib/route-handler';

export const POST = emporlyRoute(
    'Could not estimate shipping.',
    async (ctx, request) => {
        const body = await readJsonBody<{
            country_code: string;
            postal_code: string;
            state: string;
            city: string;
            line1: string;
            coupon_codes: string[];
            shipping_rates: Record<string, string>;
            payment_method: 'cod' | 'stripe' | 'paypal' | null;
        }>(request);

        if (typeof body.country_code !== 'string') {
            throw new RouteInputError(
                422,
                'validation_error',
                'country_code is required.',
            );
        }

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

        return NextResponse.json({ estimate });
    },
);
