'use client';

import type { Customer } from '@emporly/emporly-js';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';
import { ActionFrameButton } from './action-frame-button';

export function SettingsClient({ customer }: { customer: Customer }) {
    const [name, setName] = useState(customer.name);
    const [phone, setPhone] = useState(customer.phone ?? '');
    const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
    const [newsletterMessage, setNewsletterMessage] = useState<string | null>(
        null,
    );

    async function toggleNewsletter() {
        const next = !newsletterSubscribed;
        const res = await fetch('/api/me/newsletter', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subscribed: next }),
        });

        if (res.ok) {
            setNewsletterSubscribed(next);
            setNewsletterMessage(
                next ? 'Newsletter enabled.' : 'Unsubscribed cleanly.',
            );
        }
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-semibold tracking-tight">
                Account settings
            </h1>

            <Card>
                <CardHeader>
                    <CardTitle>Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-1">
                            <Label htmlFor="set-name">Full name</Label>
                            <Input
                                id="set-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="set-phone">Phone</Label>
                            <Input
                                id="set-phone"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <ActionFrameButton
                            label="Save profile changes"
                            variant="default"
                            action={{
                                type: 'profile.update',
                                name: name.trim(),
                                phone: phone.trim() || null,
                            }}
                        />
                        <ActionFrameButton
                            label="Change password"
                            variant="outline"
                            action={{ type: 'password.change' }}
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Newsletter preference</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={toggleNewsletter}
                    >
                        {newsletterSubscribed
                            ? 'Unsubscribe from store newsletter'
                            : 'Toggle account newsletter'}
                    </Button>
                    {newsletterMessage && (
                        <p className="text-xs text-muted-foreground">
                            {newsletterMessage}
                        </p>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
