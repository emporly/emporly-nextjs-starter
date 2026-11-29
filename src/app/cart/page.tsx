import type { Metadata } from 'next';
import { CartPageClient } from '@/components/store/cart-page-client';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Shopping Cart',
    robots: { index: false, follow: false },
};

export default async function CartPage() {
    const ctx = await createServerEmporly();
    const countries = await ctx.api.geo.countries().catch(() => []);

    return <CartPageClient countries={countries} />;
}
