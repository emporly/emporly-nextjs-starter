'use client';

import type {
    Customer,
    CustomerNewsletterSubscription,
} from '@emporly/emporly-js';
import { Camera, Loader2, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { initials } from '@/lib/utils';
import { ActionFrameButton } from './action-frame-button';
import { readApiError, useStore } from './store-context';

type NewsletterState = Pick<
    CustomerNewsletterSubscription,
    'subscribed' | 'pending' | 'message'
>;

function readNewsletterResult(
    result: Record<string, unknown>,
): NewsletterState | null {
    if (typeof result.subscribed !== 'boolean') {
        return null;
    }

    return {
        subscribed: result.subscribed,
        pending: result.pending === true,
        message: typeof result.message === 'string' ? result.message : '',
    };
}

function FieldRow({
    htmlFor,
    label,
    children,
}: {
    htmlFor: string;
    label: string;
    children: React.ReactNode;
}) {
    return (
        <div className="grid gap-2 sm:grid-cols-[10rem_minmax(0,1fr)] sm:items-start sm:gap-4">
            <Label htmlFor={htmlFor} className="sm:pt-2.5">
                {label}
            </Label>
            <div className="grid min-w-0 gap-1.5">{children}</div>
        </div>
    );
}

export function SettingsClient({
    customer,
    newsletterAvailable,
}: {
    customer: Customer;
    newsletterAvailable: boolean;
}) {
    const router = useRouter();
    const { setCustomer } = useStore();
    const [name, setName] = useState(customer.name);
    const [phone, setPhone] = useState(customer.phone ?? '');
    const [newsletter, setNewsletter] = useState<NewsletterState | null>(null);
    const [newsletterError, setNewsletterError] = useState<string | null>(null);
    const [unsubscribing, setUnsubscribing] = useState(false);

    async function unsubscribe() {
        setUnsubscribing(true);
        setNewsletterError(null);

        try {
            const res = await fetch('/api/me/newsletter', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ subscribed: false }),
            });

            if (!res.ok) {
                setNewsletterError(
                    await readApiError(res, 'Could not unsubscribe.'),
                );
                return;
            }

            setNewsletter((await res.json()) as CustomerNewsletterSubscription);
        } finally {
            setUnsubscribing(false);
        }
    }

    async function signOutEverywhere() {
        await fetch('/api/auth/session', { method: 'DELETE' });
        setCustomer(null);
        router.push('/login');
        router.refresh();
    }

    return (
        <>
            <h1 className="mb-4 text-2xl font-semibold">Settings</h1>

            <Tabs defaultValue="profile" className="gap-6">
                <TabsList className="max-w-full overflow-x-auto">
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="password">Password</TabsTrigger>
                    {newsletterAvailable && (
                        <TabsTrigger value="newsletter">Newsletter</TabsTrigger>
                    )}
                </TabsList>

                <TabsContent value="profile" className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Photo</CardTitle>
                            <CardDescription>
                                Shown next to your name when you are signed in.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-wrap items-center gap-4">
                                <Avatar className="size-16">
                                    {customer.avatar ? (
                                        <AvatarImage
                                            src={customer.avatar}
                                            alt={customer.name}
                                            width={64}
                                            height={64}
                                            className="object-cover"
                                        />
                                    ) : null}
                                    <AvatarFallback className="text-lg">
                                        {initials(customer.name)}
                                    </AvatarFallback>
                                </Avatar>
                                <ActionFrameButton
                                    label={
                                        customer.avatar
                                            ? 'Change photo'
                                            : 'Upload photo'
                                    }
                                    size="default"
                                    action={{ type: 'profile.photo' }}
                                >
                                    <Camera />
                                    {customer.avatar
                                        ? 'Change photo'
                                        : 'Upload photo'}
                                </ActionFrameButton>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Your details</CardTitle>
                            <CardDescription>
                                How sellers reach you about your orders.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            <FieldRow htmlFor="settings-name" label="Name">
                                <Input
                                    id="settings-name"
                                    value={name}
                                    autoComplete="name"
                                    required
                                    onChange={(event) =>
                                        setName(event.target.value)
                                    }
                                />
                            </FieldRow>
                            <FieldRow htmlFor="settings-email" label="Email">
                                <Input
                                    id="settings-email"
                                    type="email"
                                    value={customer.email}
                                    disabled
                                    readOnly
                                />
                                <p className="text-xs text-muted-foreground">
                                    This is the address you sign in with.
                                </p>
                            </FieldRow>
                            <FieldRow htmlFor="settings-phone" label="Phone">
                                <Input
                                    id="settings-phone"
                                    value={phone}
                                    autoComplete="tel"
                                    onChange={(event) =>
                                        setPhone(event.target.value)
                                    }
                                />
                            </FieldRow>
                        </CardContent>
                        <CardFooter className="justify-end border-t">
                            <ActionFrameButton
                                label="Save"
                                variant="default"
                                size="default"
                                disabled={name.trim() === ''}
                                action={{
                                    type: 'profile.update',
                                    name: name.trim(),
                                    phone: phone.trim() || null,
                                }}
                            />
                        </CardFooter>
                    </Card>
                </TabsContent>

                <TabsContent value="password">
                    <Card>
                        <CardHeader>
                            <CardTitle>Password</CardTitle>
                            <CardDescription>
                                You enter your current and new password in the
                                confirmation window. Changing it signs you out
                                everywhere, this website included.
                            </CardDescription>
                        </CardHeader>
                        <CardFooter className="justify-end">
                            <ActionFrameButton
                                label="Change password"
                                variant="default"
                                size="default"
                                action={{ type: 'password.change' }}
                                onConfirmed={signOutEverywhere}
                            />
                        </CardFooter>
                    </Card>
                </TabsContent>

                {newsletterAvailable && (
                    <TabsContent value="newsletter">
                        <Card>
                            <CardHeader>
                                <CardTitle>Newsletter</CardTitle>
                                <CardDescription>
                                    News and offers from this store, sent to{' '}
                                    {customer.email}.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <p className="flex items-start gap-2 text-sm">
                                    <Mail className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                                    <span>
                                        {newsletter
                                            ? newsletter.message ||
                                              (newsletter.pending
                                                  ? 'Check your inbox to confirm your subscription.'
                                                  : newsletter.subscribed
                                                    ? 'You are subscribed.'
                                                    : 'You are not subscribed.')
                                            : 'Subscribe to get news and offers by email, or unsubscribe at any time.'}
                                    </span>
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {(newsletter === null ||
                                        !newsletter.subscribed) &&
                                        !newsletter?.pending && (
                                            <ActionFrameButton
                                                label="Subscribe"
                                                variant="default"
                                                size="default"
                                                action={{
                                                    type: 'newsletter.subscribe',
                                                }}
                                                onConfirmed={(confirmed) =>
                                                    setNewsletter(
                                                        readNewsletterResult(
                                                            confirmed.result,
                                                        ),
                                                    )
                                                }
                                            />
                                        )}
                                    {(newsletter === null ||
                                        newsletter.subscribed ||
                                        newsletter.pending) && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            disabled={unsubscribing}
                                            onClick={unsubscribe}
                                        >
                                            {unsubscribing && (
                                                <Loader2 className="animate-spin" />
                                            )}
                                            Unsubscribe
                                        </Button>
                                    )}
                                </div>
                                {newsletterError && (
                                    <p
                                        role="alert"
                                        className="text-sm text-destructive"
                                    >
                                        {newsletterError}
                                    </p>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                )}
            </Tabs>
        </>
    );
}
