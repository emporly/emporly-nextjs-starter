import { SettingsClient } from '@/components/store/settings-client';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export default async function AccountSettingsPage() {
    const ctx = await createServerEmporly();
    const customer = await ctx.api.me.get();

    return <SettingsClient customer={customer} />;
}
