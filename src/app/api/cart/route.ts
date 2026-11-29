import { NextResponse } from 'next/server';
import { emporlyRoute } from '@/lib/route-handler';

export const GET = emporlyRoute('Cart request failed.', async (ctx) =>
    NextResponse.json({ cart: await ctx.cart.get() }),
);

export const DELETE = emporlyRoute('Cart request failed.', async (ctx) => {
    await ctx.cart.delete();

    return NextResponse.json({ cart: null });
});
