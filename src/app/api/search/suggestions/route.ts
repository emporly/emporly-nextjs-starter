import { NextResponse } from 'next/server';
import { emporlyRoute } from '@/lib/route-handler';

const EMPTY = { products: [], categories: [] };

export const GET = emporlyRoute('Search failed.', async (ctx, request) => {
    const q = request.nextUrl.searchParams.get('q') ?? '';

    if (!q.trim()) {
        return NextResponse.json(EMPTY);
    }

    return NextResponse.json(
        await ctx.api.search.suggestions({ q }).catch(() => EMPTY),
    );
});
