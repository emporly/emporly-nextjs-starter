import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { AccountNav } from '@/components/store/account-nav';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
    title: 'Account',
    robots: { index: false, follow: false },
};

export default async function AccountLayout({
    children,
}: {
    children: ReactNode;
}) {
    const ctx = await createServerEmporly();
    const session = await ctx.session.get();

    if (!session) {
        redirect('/login?redirect=/account');
    }

    return (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="grid gap-8 md:grid-cols-[220px_1fr]">
                <AccountNav />
                <div className="min-w-0">{children}</div>
            </div>
        </div>
    );
}
