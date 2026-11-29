import { NextResponse } from 'next/server';
import { RouteInputError, emporlyRoute } from '@/lib/route-handler';
import { siteOrigin } from '@/lib/site-url';

/** Starts checkout for the cart in the httpOnly cookie; a cart id or secret in the body is ignored. */
export const POST = emporlyRoute(
    'Could not start checkout session.',
    async (ctx) => {
        const ref = await ctx.cart.current();

        if (!ref) {
            throw new RouteInputError(422, 'empty_cart', 'Your cart is empty.');
        }

        const session = await ctx.api.checkoutSessions.create({
            cart_id: ref.id,
            cart_secret: ref.secret ?? null,
            origin: siteOrigin(),
        });

        return NextResponse.json(session, { status: 201 });
    },
);
