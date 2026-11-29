'use client';

import {
    Bell,
    CreditCard,
    LifeBuoy,
    LogOut,
    MapPin,
    MessageSquare,
    Package,
    Settings,
    User,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useStore } from './store-context';

const LINKS = [
    { href: '/account', label: 'Overview', icon: User },
    { href: '/account/orders', label: 'Orders', icon: Package },
    { href: '/account/addresses', label: 'Addresses', icon: MapPin },
    {
        href: '/account/subscriptions',
        label: 'Subscriptions',
        icon: CreditCard,
    },
    { href: '/account/notifications', label: 'Notifications', icon: Bell },
    { href: '/account/support', label: 'Support', icon: LifeBuoy },
    { href: '/account/messages', label: 'Messages', icon: MessageSquare },
    { href: '/account/settings', label: 'Settings', icon: Settings },
];

export function AccountNav() {
    const pathname = usePathname();
    const router = useRouter();
    const { setCustomer } = useStore();

    async function signOut() {
        await fetch('/api/auth/session', { method: 'DELETE' });
        setCustomer(null);
        router.push('/');
        router.refresh();
    }

    return (
        <aside className="space-y-2">
            <nav className="flex flex-row gap-1 overflow-x-auto pb-2 md:flex-col md:pb-0">
                {LINKS.map((item) => {
                    const Icon = item.icon;
                    const active =
                        item.href === '/account'
                            ? pathname === '/account'
                            : pathname.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                                active
                                    ? 'bg-brand text-brand-foreground'
                                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                            }`}
                        >
                            <Icon className="size-4" />
                            <span>{item.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={signOut}
                className="w-full justify-start"
            >
                <LogOut className="size-4" />
                <span>Sign out</span>
            </Button>
        </aside>
    );
}
