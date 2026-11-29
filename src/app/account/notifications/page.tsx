import type { Metadata } from 'next';
import { NotificationsClient } from '@/components/store/notifications-client';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Notifications' };

export default async function AccountNotificationsPage() {
    const ctx = await createServerEmporly();
    const result = await ctx.api.me.notifications
        .list({ per_page: 25 })
        .catch(() => ({ data: [] }));

    return <NotificationsClient initialItems={result.data} />;
}
