'use client';

import type { Notification } from '@emporly/emporly-js';
import { BellOff, Check, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { useStore } from './store-context';

async function post(body: Record<string, unknown>): Promise<boolean> {
    const res = await fetch('/api/me/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });

    return res.ok;
}

export function NotificationsClient({
    initialItems,
}: {
    initialItems: Notification[];
}) {
    const { locale } = useStore();
    const [items, setItems] = useState(initialItems);
    const [busy, setBusy] = useState(false);
    const [removing, setRemoving] = useState<string | null>(null);
    const hasUnread = items.some((item) => !item.read_at);

    async function markAllRead() {
        setBusy(true);

        if (await post({ action: 'read_all' })) {
            const now = new Date().toISOString();
            setItems(items.map((n) => ({ ...n, read_at: n.read_at ?? now })));
        }

        setBusy(false);
    }

    async function markRead(id: string) {
        if (await post({ action: 'read', notification: id })) {
            const now = new Date().toISOString();
            setItems((prev) =>
                prev.map((n) => (n.id === id ? { ...n, read_at: now } : n)),
            );
        }
    }

    async function remove(id: string) {
        setRemoving(null);

        if (await post({ action: 'delete', notification: id })) {
            setItems((prev) => prev.filter((n) => n.id !== id));
        }
    }

    return (
        <>
            <h1 className="mb-4 text-2xl font-semibold">Notifications</h1>

            <Card className="gap-0 py-0">
                <CardHeader className="border-b py-5">
                    <CardTitle>Your notifications</CardTitle>
                    <CardDescription>
                        Updates about your orders, reviews and messages.
                    </CardDescription>
                    <CardAction>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={!hasUnread || busy}
                            onClick={markAllRead}
                        >
                            <Check /> Mark all read
                        </Button>
                    </CardAction>
                </CardHeader>
                <CardContent className="px-0">
                    {items.length === 0 ? (
                        <div className="flex flex-col items-center gap-3 px-4 py-10 text-center">
                            <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                <BellOff className="size-6" />
                            </span>
                            <p className="font-medium">No notifications yet</p>
                            <p className="text-sm text-muted-foreground">
                                Updates about your orders will show up here.
                            </p>
                        </div>
                    ) : (
                        <ul className="divide-y">
                            {items.map((item) => {
                                const unread = !item.read_at;
                                const message = item.message ?? 'Notification';
                                const headline = item.title ?? message;

                                return (
                                    <li
                                        key={item.id}
                                        className="flex items-start justify-between gap-4 px-4 py-4 sm:px-5"
                                    >
                                        <div className="flex min-w-0 items-start gap-3">
                                            <span
                                                aria-hidden
                                                className={cn(
                                                    'mt-1.5 size-2 shrink-0 rounded-full',
                                                    unread
                                                        ? 'bg-primary'
                                                        : 'bg-transparent',
                                                )}
                                            />
                                            <div className="min-w-0">
                                                <p
                                                    className={cn(
                                                        'text-sm break-words',
                                                        unread
                                                            ? 'font-medium text-foreground'
                                                            : 'text-muted-foreground',
                                                    )}
                                                >
                                                    {unread ? (
                                                        <span className="sr-only">
                                                            Unread:{' '}
                                                        </span>
                                                    ) : null}
                                                    {item.url ? (
                                                        <a
                                                            href={item.url}
                                                            className="hover:underline"
                                                            onClick={() =>
                                                                unread &&
                                                                markRead(
                                                                    item.id,
                                                                )
                                                            }
                                                        >
                                                            {headline}
                                                        </a>
                                                    ) : (
                                                        headline
                                                    )}
                                                </p>
                                                {item.title && (
                                                    <p className="mt-0.5 text-sm break-words text-muted-foreground">
                                                        {message}
                                                    </p>
                                                )}
                                                {item.created_at && (
                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {formatDateTime(
                                                            item.created_at,
                                                            locale,
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        <div className="flex shrink-0 items-center gap-1">
                                            {unread && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="ghost"
                                                    aria-label="Mark as read"
                                                    title="Mark as read"
                                                    onClick={() =>
                                                        markRead(item.id)
                                                    }
                                                >
                                                    <Check />
                                                </Button>
                                            )}
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                aria-label="Remove notification"
                                                title="Remove"
                                                className="text-muted-foreground hover:text-destructive"
                                                onClick={() =>
                                                    setRemoving(item.id)
                                                }
                                            >
                                                <Trash2 />
                                            </Button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </CardContent>
            </Card>

            <Dialog
                open={removing !== null}
                onOpenChange={(open) => !open && setRemoving(null)}
            >
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Remove this notification?</DialogTitle>
                        <DialogDescription>
                            It will be removed from your notifications.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button
                            variant="outline"
                            onClick={() => setRemoving(null)}
                        >
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={() => removing && remove(removing)}
                        >
                            Remove
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
