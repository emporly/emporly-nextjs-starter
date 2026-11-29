'use client';

import {
    Bell,
    LogOut,
    MapPin,
    MessageSquare,
    Package,
    Repeat,
    Settings,
    type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useStore } from './store-context';

type AccountUnread = { messages: number; notifications: number };

type NavLink = {
    label: string;
    href: string;
    icon: LucideIcon;
    unread?: number;
};

function UnreadBadge({ count, active }: { count: number; active: boolean }) {
    if (count <= 0) {
        return null;
    }

    return (
        <Badge
            variant={active ? 'secondary' : 'default'}
            className="ml-auto h-5 min-w-5 rounded-full px-1.5 tabular-nums"
        >
            <span className="sr-only">Unread: </span>
            {count > 99 ? '99+' : count}
        </Badge>
    );
}

export function AccountNav({
    layout,
    unread,
}: {
    layout: 'pills' | 'card';
    unread: AccountUnread;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const { setCustomer } = useStore();
    const pillsRef = useRef<HTMLElement>(null);

    useEffect(() => {
        pillsRef.current
            ?.querySelector('[aria-current="page"]')
            ?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }, [pathname]);

    const links: NavLink[] = [
        { label: 'My orders', href: '/account/orders', icon: Package },
        {
            label: 'My subscriptions',
            href: '/account/subscriptions',
            icon: Repeat,
        },
        {
            label: 'Messages',
            href: '/account/messages',
            icon: MessageSquare,
            unread: unread.messages,
        },
        {
            label: 'Notifications',
            href: '/account/notifications',
            icon: Bell,
            unread: unread.notifications,
        },
        { label: 'Addresses', href: '/account/addresses', icon: MapPin },
        { label: 'Settings', href: '/account/settings', icon: Settings },
    ];

    const isActive = (href: string) => pathname.startsWith(href);

    async function signOut() {
        await fetch('/api/auth/session', { method: 'DELETE' });
        setCustomer(null);
        router.push('/');
        router.refresh();
    }

    if (layout === 'pills') {
        return (
            <nav
                ref={pillsRef}
                aria-label="Account"
                className="relative -mx-4 mb-6 flex scrollbar-none gap-2 overflow-x-auto px-4 md:hidden"
            >
                {links.map((link) => {
                    const active = isActive(link.href);

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                                'flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium whitespace-nowrap',
                                active
                                    ? 'border-primary bg-primary text-primary-foreground'
                                    : 'bg-background hover:bg-muted',
                            )}
                        >
                            <link.icon className="size-4" />
                            {link.label}
                            <UnreadBadge
                                count={link.unread ?? 0}
                                active={active}
                            />
                        </Link>
                    );
                })}
                <button
                    type="button"
                    onClick={signOut}
                    className="flex shrink-0 items-center gap-1.5 rounded-full border bg-background px-4 py-2 text-sm font-medium whitespace-nowrap hover:bg-muted"
                >
                    <LogOut className="size-4" />
                    Log out
                </button>
            </nav>
        );
    }

    return (
        <Card className="hidden h-fit gap-0 p-2 md:block">
            <nav aria-label="Account" className="flex flex-col gap-1">
                {links.map((link) => {
                    const active = isActive(link.href);

                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted',
                                active &&
                                    'bg-highlight-soft text-foreground hover:bg-highlight-soft',
                            )}
                        >
                            <link.icon className="size-4" />
                            {link.label}
                            <UnreadBadge
                                count={link.unread ?? 0}
                                active={false}
                            />
                        </Link>
                    );
                })}
                <div className="my-1 border-t" />
                <button
                    type="button"
                    onClick={signOut}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                    <LogOut className="size-4" />
                    Log out
                </button>
            </nav>
        </Card>
    );
}
