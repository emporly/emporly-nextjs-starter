import type { Metadata } from 'next';
import { SettingsClient } from '@/components/store/settings-client';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Settings' };

export default async function AccountSettingsPage() {
    const ctx = await createServerEmporly();
    const [customer, store] = await Promise.all([
        ctx.api.me.get(),
        ctx.api.store.get().catch(() => null),
    ]);

    return (
        <SettingsClient
            customer={customer}
            newsletterAvailable={Boolean(store?.newsletter)}
        />
    );
}
