import { NextResponse } from 'next/server';
import { createServerEmporly } from '@/lib/emporly-server';

export async function GET(request: Request) {
    try {
        const ctx = await createServerEmporly();
        const url = new URL(request.url);
        const q = url.searchParams.get('q') ?? '';

        if (!q.trim()) {
            return NextResponse.json({ products: [], categories: [] });
        }

        const data = await ctx.api.search.suggestions({ q });

        return NextResponse.json(data);
    } catch {
        return NextResponse.json({ products: [], categories: [] });
    }
}
