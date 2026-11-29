'use client';

import type { Notification } from '@emporly/emporly-js';
import { Bell, Check, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export function NotificationsClient({
    initialItems,
}: {
    initialItems: Notification[];
}) {
    const [items, setItems] = useState(initialItems);

    async function markAllRead() {
        const res = await fetch('/api/me/notifications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'read_all' }),
        });

        if (res.ok) {
            setItems(
                items.map((n) => ({
                    ...n,
                    read_at: n.read_at ?? new Date().toISOString(),
                })),
            );
        }
    }

    async function markRead(id: string) {
        const res = await fetch('/api/me/notifications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'read', notification: id }),
        });

        if (res.ok) {
            setItems(
                items.map((n) =>
                    n.id === id
                        ? { ...n, read_at: new Date().toISOString() }
                        : n,
                ),
            );
        }
    }

    async function remove(id: string) {
        const res = await fetch('/api/me/notifications', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'delete', notification: id }),
        });

        if (res.ok) {
            setItems(items.filter((n) => n.id !== id));
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold tracking-tight">
                    Notifications
                </h1>
                {items.some((n) => !n.read_at) && (
                    <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={markAllRead}
                    >
                        <Check className="size-4" />
                        <span>Mark all read</span>
                    </Button>
                )}
            </div>

            {items.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center py-12 text-center text-sm text-muted-foreground">
                        <Bell className="mb-3 size-8 opacity-40" />
                        No notifications right now.
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-3">
                    {items.map((item) => (
                        <Card
                            key={item.id}
                            className={item.read_at ? '' : 'border-brand/50'}
                        >
                            <CardContent className="flex items-start justify-between gap-4 p-4">
                                <div className="space-y-1">
                                    <p className="text-sm font-medium">
                                        {item.title ?? 'Update'}
                                    </p>
                                    {item.message && (
                                        <p className="text-xs text-muted-foreground">
                                            {item.message}
                                        </p>
                                    )}
                                </div>
                                <div className="flex shrink-0 items-center gap-1">
                                    {!item.read_at && (
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            onClick={() => markRead(item.id)}
                                        >
                                            Read
                                        </Button>
                                    )}
                                    <Button
                                        type="button"
                                        size="icon"
                                        variant="ghost"
                                        onClick={() => remove(item.id)}
                                        aria-label="Delete notification"
                                    >
                                        <Trash2 className="size-4" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
