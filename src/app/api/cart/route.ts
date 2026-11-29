import { EmporlyError } from '@emporly/emporly-js';
import { NextResponse } from 'next/server';
import { applyEmporlyCookies, createServerEmporly } from '@/lib/emporly-server';

function apiError(error: unknown) {
    if (error instanceof EmporlyError) {
        return NextResponse.json(
            { code: error.code, message: error.message, errors: error.errors },
            { status: error.status },
        );
    }

    return NextResponse.json(
        { code: 'server_error', message: 'Cart request failed.' },
        { status: 500 },
    );
}

export async function GET() {
    try {
        const ctx = await createServerEmporly();
        const cart = await ctx.cart.get();

        return applyEmporlyCookies(NextResponse.json({ cart }), ctx);
    } catch (error) {
        return apiError(error);
    }
}

export async function DELETE() {
    try {
        const ctx = await createServerEmporly();
        await ctx.cart.delete();

        return applyEmporlyCookies(NextResponse.json({ cart: null }), ctx);
    } catch (error) {
        return apiError(error);
    }
}
