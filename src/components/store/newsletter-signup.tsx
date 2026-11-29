'use client';

import type { StoreNewsletter } from '@emporly/emporly-js';
import { Loader2, MailCheck } from 'lucide-react';
import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { readApiError } from './store-context';

export function NewsletterSignup({
    newsletter,
    className,
}: {
    newsletter: StoreNewsletter;
    className?: string;
}) {
    const id = useId();
    const [email, setEmail] = useState('');
    const [alsoMarketplace, setAlsoMarketplace] = useState(false);
    const [website, setWebsite] = useState('');
    const [processing, setProcessing] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function submit(event: FormEvent) {
        event.preventDefault();
        setProcessing(true);
        setError(null);

        try {
            const res = await fetch('/api/newsletter', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email,
                    also_marketplace: alsoMarketplace,
                    website: website || null,
                }),
            });

            if (!res.ok) {
                setError(await readApiError(res, 'Could not sign you up.'));

                return;
            }

            setSent(true);
            setEmail('');
        } catch {
            setError('Could not reach the store. Try again.');
        } finally {
            setProcessing(false);
        }
    }

    return (
        <div
            className={cn(
                'space-y-3 rounded-xl border bg-background p-5',
                className,
            )}
        >
            <h2 className="font-heading text-base font-semibold">
                Get news and offers
            </h2>

            {sent ? (
                <p
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                    role="status"
                >
                    <MailCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                    Check your inbox to confirm your subscription.
                </p>
            ) : (
                <form onSubmit={submit} className="space-y-3">
                    <p className="text-sm text-muted-foreground">
                        {newsletter.consent_text} You can unsubscribe at any
                        time.
                    </p>
                    <div className="flex flex-col gap-2 sm:flex-row">
                        <Label htmlFor={`${id}-email`} className="sr-only">
                            Email
                        </Label>
                        <Input
                            id={`${id}-email`}
                            type="email"
                            autoComplete="email"
                            placeholder="Your email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            required
                            maxLength={255}
                            aria-invalid={error ? true : undefined}
                        />
                        <Button
                            type="submit"
                            disabled={processing}
                            className="shrink-0"
                        >
                            {processing && (
                                <Loader2 className="size-4 animate-spin" />
                            )}
                            Sign up
                        </Button>
                    </div>
                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}
                    {newsletter.marketplace_opt_in && (
                        <div className="flex items-start gap-2">
                            <Checkbox
                                id={`${id}-marketplace`}
                                checked={alsoMarketplace}
                                onCheckedChange={(checked) =>
                                    setAlsoMarketplace(checked === true)
                                }
                                className="mt-0.5"
                            />
                            <Label
                                htmlFor={`${id}-marketplace`}
                                className="text-sm font-normal text-muted-foreground"
                            >
                                {newsletter.marketplace_consent_text}
                            </Label>
                        </div>
                    )}
                    <div aria-hidden="true" className="hidden">
                        <label htmlFor={`${id}-website`}>Website</label>
                        <input
                            id={`${id}-website`}
                            type="text"
                            tabIndex={-1}
                            autoComplete="off"
                            value={website}
                            onChange={(event) => setWebsite(event.target.value)}
                        />
                    </div>
                </form>
            )}
        </div>
    );
}
