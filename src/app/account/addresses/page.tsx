import type { Metadata } from 'next';
import { AddressesClient } from '@/components/store/addresses-client';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Addresses' };

export default async function AccountAddressesPage() {
    const ctx = await createServerEmporly();
    const [addresses, countries] = await Promise.all([
        ctx.api.me.addresses.list().catch(() => []),
        ctx.api.geo.countries().catch(() => []),
    ]);

    return (
        <AddressesClient initialAddresses={addresses} countries={countries} />
    );
}
