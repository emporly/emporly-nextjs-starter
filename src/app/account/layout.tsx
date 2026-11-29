import { MailWarning } from 'lucide-react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { AccountNav } from '@/components/store/account-nav';
import { Container } from '@/components/store/container';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
        redirect('/login?redirect=/account/orders');
    }

    const [customer, messages, notifications] = await Promise.all([
        ctx.api.me.get().catch(() => null),
        ctx.api.me.messages.list({ per_page: 1 }).catch(() => null),
        ctx.api.me.notifications.list({ per_page: 1 }).catch(() => null),
    ]);
    const unread = {
        messages: messages?.meta.counts.unread ?? 0,
        notifications: notifications?.meta.counts.unread ?? 0,
    };
    const firstName = customer?.name.trim().split(/\s+/)[0] ?? '';

    return (
        <Container className="pt-6 pb-10 md:py-10">
            {customer && (
                <div className="mb-6 flex items-center gap-4 rounded-2xl bg-brand-soft p-4 sm:p-6">
                    <Avatar className="size-12 sm:size-14">
                        {customer.avatar ? (
                            <AvatarImage
                                src={customer.avatar}
                                alt=""
                                width={56}
                                height={56}
                                className="object-cover"
                            />
                        ) : null}
                        <AvatarFallback className="bg-primary text-lg font-semibold text-primary-foreground">
                            {(firstName[0] ?? customer.email[0]).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <p className="font-heading text-lg font-semibold sm:text-xl">
                            Hi, {firstName || 'there'}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                            {customer.email}
                        </p>
                    </div>
                </div>
            )}

            {customer && !customer.email_verified && (
                <Alert variant="warning" className="mb-6">
                    <MailWarning />
                    <AlertTitle>Verify your email</AlertTitle>
                    <AlertDescription>
                        <p>
                            We sent a verification link to {customer.email}.
                            Once it is verified, orders you placed earlier as a
                            guest with this email show up under My orders.
                        </p>
                    </AlertDescription>
                </Alert>
            )}

            <AccountNav layout="pills" unread={unread} />

            <div className="grid grid-cols-1 gap-8 md:grid-cols-[14rem_minmax(0,1fr)] lg:grid-cols-[16rem_minmax(0,1fr)]">
                <AccountNav layout="card" unread={unread} />
                <div className="min-w-0">{children}</div>
            </div>
        </Container>
    );
}
