import type { Metadata } from 'next';
import { CartPageClient } from '@/components/store/cart-page-client';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Your cart',
    robots: { index: false, follow: false },
};

export default async function CartPage() {
    const ctx = await createServerEmporly();
    const [countries, session] = await Promise.all([
        ctx.api.geo.countries().catch(() => []),
        ctx.session.get(),
    ]);
    const addresses = session
        ? await ctx.api.me.addresses.list().catch(() => [])
        : [];
    const address =
        addresses.find((entry) => entry.is_default) ??
        addresses.find((entry) => entry.type === 'shipping') ??
        addresses[0];

    return (
        <CartPageClient
            countries={countries}
            defaultCountry={address?.country_code ?? ''}
            defaultPostalCode={address?.zipcode ?? ''}
            defaultCity={address?.city ?? ''}
        />
    );
}
