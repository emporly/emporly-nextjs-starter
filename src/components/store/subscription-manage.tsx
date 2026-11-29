'use client';

import type {
    SubscriptionAccessDetail,
    SubscriptionDetail,
} from '@emporly/emporly-js';
import {
    ArrowRightLeft,
    CalendarX,
    Check,
    CirclePause,
    CirclePlay,
    Copy,
    ExternalLink,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    XCircle,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { formatDate } from '@/lib/format';
import { formatMoney } from '@/lib/money';
import { ActionFrameButton } from './action-frame-button';
import { readApiError, useStore } from './store-context';

type PlainAction = 'pause' | 'skip' | 'cancel';

export function SubscriptionManage({
    subscription,
}: {
    subscription: SubscriptionDetail;
}) {
    const router = useRouter();
    const { locale } = useStore();
    const [busy, setBusy] = useState<PlainAction | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [changePlanOpen, setChangePlanOpen] = useState(false);
    const [cancelOpen, setCancelOpen] = useState(false);
    const [reason, setReason] = useState('');
    const planOptions = subscription.plan_options.filter(
        (option) => !option.pending,
    );
    const canChangePlan =
        subscription.can_change_plan && planOptions.length > 0;
    const cancelPreview = subscription.cancel_preview;
    const money = (amount: string, currency: string) =>
        formatMoney(amount, currency, locale);

    async function run(action: PlainAction) {
        setBusy(action);
        setError(null);

        try {
            const res = await fetch('/api/me/subscriptions', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action,
                    subscription: subscription.id,
                    reason: action === 'cancel' ? reason.trim() || null : null,
                }),
            });

            if (!res.ok) {
                setError(await readApiError(res, 'That did not work.'));
                return;
            }

            setCancelOpen(false);
            router.refresh();
        } finally {
            setBusy(null);
        }
    }

    if (
        !subscription.can_pause &&
        !subscription.can_resume &&
        !canChangePlan &&
        !subscription.can_skip &&
        !(subscription.can_cancel && cancelPreview)
    ) {
        return null;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Manage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
                {subscription.can_resume && (
                    <ActionFrameButton
                        label="Resume"
                        variant="default"
                        className="w-full"
                        action={{
                            type: 'subscription.resume',
                            subscription_id: subscription.id,
                        }}
                    >
                        <CirclePlay />
                        Resume
                    </ActionFrameButton>
                )}
                {canChangePlan && (
                    <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        disabled={busy !== null}
                        onClick={() => setChangePlanOpen(true)}
                    >
                        <ArrowRightLeft />
                        Change plan
                    </Button>
                )}
                {subscription.can_skip && (
                    <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        disabled={busy !== null}
                        onClick={() => run('skip')}
                    >
                        {busy === 'skip' ? (
                            <Loader2 className="animate-spin" />
                        ) : (
                            <CalendarX />
                        )}
                        Skip next payment
                    </Button>
                )}
                {subscription.can_pause && (
                    <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        disabled={busy !== null}
                        onClick={() => run('pause')}
                    >
                        {busy === 'pause' ? (
                            <Loader2 className="animate-spin" />
                        ) : (
                            <CirclePause />
                        )}
                        Pause
                    </Button>
                )}
                {subscription.can_cancel && cancelPreview && (
                    <Button
                        size="sm"
                        variant="ghost"
                        className="w-full text-destructive hover:text-destructive"
                        disabled={busy !== null}
                        onClick={() => setCancelOpen(true)}
                    >
                        <XCircle />
                        Cancel subscription
                    </Button>
                )}
                {error && !cancelOpen && (
                    <p role="alert" className="text-sm text-destructive">
                        {error}
                    </p>
                )}
            </CardContent>

            <Dialog open={changePlanOpen} onOpenChange={setChangePlanOpen}>
                <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>Change plan</DialogTitle>
                        <DialogDescription>
                            You are on {subscription.plan_name}. Pick the plan
                            you want instead.
                        </DialogDescription>
                    </DialogHeader>
                    <ul className="space-y-3">
                        {planOptions.map((option) => (
                            <li
                                key={option.id}
                                className="space-y-3 rounded-lg border p-4"
                            >
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                    <p className="font-medium">{option.name}</p>
                                    <p className="text-sm font-semibold tabular-nums">
                                        {money(
                                            option.price.amount,
                                            option.price.currency,
                                        )}
                                    </p>
                                </div>
                                {option.description && (
                                    <p className="text-sm text-muted-foreground">
                                        {option.description}
                                    </p>
                                )}
                                <p className="text-xs text-muted-foreground">
                                    {option.preview.immediate
                                        ? `Switch now and pay ${money(option.preview.amount_due_now.amount, option.preview.amount_due_now.currency)} today. Then ${money(option.preview.new_renewal_amount.amount, option.preview.new_renewal_amount.currency)} each renewal.`
                                        : `Switches${option.preview.effective_at ? ` on ${formatDate(option.preview.effective_at, locale)}` : ' when this period ends'}. Then ${money(option.preview.new_renewal_amount.amount, option.preview.new_renewal_amount.currency)} each renewal.`}
                                </p>
                                <ActionFrameButton
                                    label={`Switch to ${option.name}`}
                                    variant="default"
                                    action={{
                                        type: 'subscription.change_plan',
                                        subscription_id: subscription.id,
                                        plan_id: option.id,
                                    }}
                                    onConfirmed={() => setChangePlanOpen(false)}
                                />
                            </li>
                        ))}
                    </ul>
                </DialogContent>
            </Dialog>

            {cancelPreview && (
                <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>Cancel subscription</DialogTitle>
                            <DialogDescription>
                                {cancelPreview.immediate
                                    ? 'Your subscription ends now and your access stops.'
                                    : `You keep access until ${cancelPreview.ends_at ? formatDate(cancelPreview.ends_at, locale) : 'the end of this period'} and are not charged again.`}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-3 text-sm">
                            {Number(cancelPreview.refund.amount) > 0 && (
                                <p>
                                    You get{' '}
                                    {money(
                                        cancelPreview.refund.amount,
                                        cancelPreview.refund.currency,
                                    )}{' '}
                                    back.
                                </p>
                            )}
                            {cancelPreview.commitment_ends_at && (
                                <p className="text-muted-foreground">
                                    Your minimum term runs until{' '}
                                    {formatDate(
                                        cancelPreview.commitment_ends_at,
                                        locale,
                                    )}
                                    .
                                </p>
                            )}
                            <div className="grid gap-2">
                                <Label htmlFor="cancel-reason">
                                    Why are you cancelling?{' '}
                                    <span className="font-normal text-muted-foreground">
                                        (optional)
                                    </span>
                                </Label>
                                <Textarea
                                    id="cancel-reason"
                                    rows={3}
                                    maxLength={500}
                                    value={reason}
                                    onChange={(event) =>
                                        setReason(event.target.value)
                                    }
                                />
                            </div>
                            {error && (
                                <p role="alert" className="text-destructive">
                                    {error}
                                </p>
                            )}
                        </div>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => setCancelOpen(false)}
                            >
                                Keep subscription
                            </Button>
                            <Button
                                variant="destructive"
                                disabled={busy !== null}
                                onClick={() => run('cancel')}
                            >
                                {busy === 'cancel' && (
                                    <Loader2 className="animate-spin" />
                                )}
                                Cancel subscription
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </Card>
    );
}

function isWebUrl(value: string): boolean {
    try {
        const url = new URL(value);

        return url.protocol === 'https:' || url.protocol === 'http:';
    } catch {
        return false;
    }
}

function AccessRow({ item }: { item: SubscriptionAccessDetail }) {
    const [copied, setCopied] = useState(false);
    const [revealed, setRevealed] = useState(false);
    const secret = item.type === 'secret';
    const link = item.type === 'url' && isWebUrl(item.value);
    const shown = secret && !revealed ? '•'.repeat(12) : item.value;

    async function copy() {
        try {
            await navigator.clipboard.writeText(item.value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            setCopied(false);
        }
    }

    return (
        <li className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-0.5">
                <p className="text-xs text-muted-foreground">{item.label}</p>
                {link ? (
                    <a
                        href={item.value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex max-w-full items-center gap-1 text-sm font-medium break-all text-primary hover:underline"
                    >
                        {item.value}
                        <ExternalLink className="size-3.5 shrink-0" />
                    </a>
                ) : (
                    <p className="font-mono text-sm break-all">{shown}</p>
                )}
            </div>
            <div className="flex shrink-0 gap-1">
                {secret && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={
                            revealed
                                ? `Hide ${item.label}`
                                : `Show ${item.label}`
                        }
                        onClick={() => setRevealed((value) => !value)}
                    >
                        {revealed ? <EyeOff /> : <Eye />}
                    </Button>
                )}
                <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Copy ${item.label}`}
                    onClick={copy}
                >
                    {copied ? <Check /> : <Copy />}
                </Button>
            </div>
        </li>
    );
}

export function AccessDetails({
    items,
    storeName,
}: {
    items: SubscriptionAccessDetail[];
    storeName: string;
}) {
    if (items.length === 0) {
        return (
            <p className="flex items-start gap-2 text-sm text-muted-foreground">
                <KeyRound className="mt-0.5 size-4 shrink-0" />
                {storeName} will send your access details. We will email you as
                soon as they arrive, and they will show here.
            </p>
        );
    }

    return (
        <ul className="divide-y rounded-lg border">
            {items.map((item, index) => (
                <AccessRow key={`${item.label}-${index}`} item={item} />
            ))}
        </ul>
    );
}
