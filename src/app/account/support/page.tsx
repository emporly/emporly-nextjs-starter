import { SupportClient } from '@/components/store/support-client';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export default async function AccountSupportPage() {
    const ctx = await createServerEmporly();
    const list = await ctx.api.me.supportTickets
        .list({ per_page: 25 })
        .catch(() => ({ data: [] }));

    return <SupportClient initialTickets={list.data} />;
}
