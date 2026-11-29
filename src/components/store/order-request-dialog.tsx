'use client';

import type {
    OrderConfirmation,
    OrderConfirmationItem,
} from '@emporly/emporly-js';
import { ImagePlus, Loader2, X } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { formatDate, REQUEST_REASONS } from '@/lib/format';
import { useStore } from './store-context';

const MAX_PHOTOS = 4;

type FieldErrors = Record<string, string[] | string>;

function firstError(errors: FieldErrors, prefix: string): string | null {
    const entry = Object.entries(errors).find(
        ([key]) => key === prefix || key.startsWith(`${prefix}.`),
    );

    if (!entry) {
        return null;
    }

    return Array.isArray(entry[1]) ? (entry[1][0] ?? null) : entry[1];
}

function PhotoPreview({
    file,
    onRemove,
}: {
    file: File;
    onRemove: () => void;
}) {
    const url = useMemo(() => URL.createObjectURL(file), [file]);

    useEffect(() => () => URL.revokeObjectURL(url), [url]);

    return (
        <li className="relative">
            <Image
                src={url}
                alt={file.name}
                width={64}
                height={64}
                sizes="64px"
                unoptimized
                className="size-16 rounded-md border object-cover"
            />
            <Button
                type="button"
                variant="secondary"
                size="icon-xs"
                className="absolute -top-2 -right-2 rounded-full border"
                aria-label={`Remove ${file.name}`}
                onClick={onRemove}
            >
                <X />
            </Button>
        </li>
    );
}

export function OrderRequestDialog({
    type,
    open,
    onOpenChange,
    orderNumber,
    storeName,
    returnDeadline,
}: {
    type: 'return' | 'cancel';
    open: boolean;
    onOpenChange: (open: boolean) => void;
    orderNumber: string;
    storeName: string;
    returnDeadline: string | null;
}) {
    const router = useRouter();
    const { locale } = useStore();
    const isReturn = type === 'return';
    const [items, setItems] = useState<OrderConfirmationItem[] | null>(null);
    const [quantities, setQuantities] = useState<Record<number, number>>({});
    const [reason, setReason] = useState('');
    const [note, setNote] = useState('');
    const [photos, setPhotos] = useState<File[]>([]);
    const [photoNotice, setPhotoNotice] = useState<string | null>(null);
    const [errors, setErrors] = useState<FieldErrors>({});
    const [message, setMessage] = useState<string | null>(null);
    const [processing, setProcessing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!open || !isReturn || items !== null) {
            return;
        }

        fetch(`/api/me/orders?number=${encodeURIComponent(orderNumber)}`)
            .then((res) => (res.ok ? res.json() : null))
            .then((order: OrderConfirmation | null) => {
                const found =
                    order?.orders.find(
                        (entry) => entry.order_number === orderNumber,
                    )?.items ?? [];
                setItems(found);
                setQuantities(
                    Object.fromEntries(
                        found.map((item) => [
                            item.id,
                            found.length === 1 ? item.quantity : 0,
                        ]),
                    ),
                );
            })
            .catch(() => setItems([]));
    }, [open, isReturn, items, orderNumber]);

    function addPhotos(files: File[]) {
        const room = MAX_PHOTOS - photos.length;
        const images = files.filter((file) => file.type.startsWith('image/'));

        setPhotoNotice(
            images.length < files.length
                ? 'Only photos can be added.'
                : images.length > room
                  ? `Add up to ${MAX_PHOTOS} photos.`
                  : null,
        );
        setPhotos([...photos, ...images.slice(0, Math.max(0, room))]);
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setProcessing(true);
        setErrors({});
        setMessage(null);

        const body = new FormData();
        body.set('kind', type);
        body.set('number', orderNumber);
        body.set('reason', reason);
        body.set('note', note);

        if (isReturn) {
            body.set(
                'items',
                JSON.stringify(
                    Object.entries(quantities)
                        .filter(([, quantity]) => quantity > 0)
                        .map(([id, quantity]) => ({
                            order_item_id: Number(id),
                            quantity,
                        })),
                ),
            );
            photos.forEach((photo) => body.append('photos', photo));
        }

        try {
            const res = await fetch('/api/me/orders', { method: 'POST', body });

            if (!res.ok) {
                const data = (await res.json().catch(() => ({}))) as {
                    message?: string;
                    errors?: FieldErrors;
                };
                setErrors(data.errors ?? {});
                setMessage(
                    data.errors && Object.keys(data.errors).length > 0
                        ? null
                        : (data.message ?? 'Your request was not sent.'),
                );
                return;
            }

            onOpenChange(false);
            router.refresh();
        } finally {
            setProcessing(false);
        }
    }

    const chosen = Object.values(quantities).reduce(
        (sum, quantity) => sum + quantity,
        0,
    );
    const knownKeys = ['reason', 'note', 'items', 'photos'];
    const otherErrors = Object.entries(errors)
        .filter(
            ([key]) => !knownKeys.some((known) => key.split('.')[0] === known),
        )
        .map(([, value]) => (Array.isArray(value) ? value[0] : value));
    const reasons = REQUEST_REASONS.filter(
        (option) =>
            isReturn || ['changed_mind', 'other'].includes(option.value),
    );
    const store = storeName.replace(/\.+$/, '');

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
                <form onSubmit={submit} className="grid gap-5">
                    <DialogHeader>
                        <DialogTitle>
                            {isReturn
                                ? 'Request a return'
                                : 'Request cancellation'}
                        </DialogTitle>
                        <DialogDescription>
                            {isReturn
                                ? `Order ${orderNumber} from ${store}.${returnDeadline ? ` You can ask until ${formatDate(returnDeadline, locale)}.` : ''} The store reviews it and you are refunded once the return is approved.`
                                : `Order ${orderNumber} from ${store} has not shipped yet. If the store agrees, it is cancelled and whatever you paid is refunded.`}
                        </DialogDescription>
                    </DialogHeader>

                    {isReturn && (
                        <div className="grid gap-2">
                            <Label>What are you returning?</Label>
                            {items === null ? (
                                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Loader2 className="size-4 animate-spin" />
                                    Loading the items
                                </p>
                            ) : items.length === 0 ? (
                                <p className="text-sm text-destructive">
                                    The items of this order could not be loaded.
                                    Close this window and try again.
                                </p>
                            ) : (
                                <ul className="divide-y rounded-lg border text-sm">
                                    {items.map((item) => (
                                        <li
                                            key={item.id}
                                            className="flex items-center gap-3 px-3 py-2"
                                        >
                                            {item.image ? (
                                                <Image
                                                    src={item.image}
                                                    alt=""
                                                    width={40}
                                                    height={40}
                                                    sizes="40px"
                                                    loading="lazy"
                                                    className="size-10 shrink-0 rounded-md border bg-muted object-cover"
                                                />
                                            ) : null}
                                            <div className="flex min-w-0 flex-1 flex-col">
                                                <span className="truncate">
                                                    {item.product_name}
                                                </span>
                                                <span className="text-xs text-muted-foreground">
                                                    {[
                                                        item.variant_name,
                                                        `Up to ${item.quantity}`,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(' · ')}
                                                </span>
                                            </div>
                                            <Input
                                                type="number"
                                                min={0}
                                                max={item.quantity}
                                                step={1}
                                                className="w-20 text-right tabular-nums"
                                                aria-label={`Units of ${item.product_name} to return`}
                                                value={quantities[item.id] ?? 0}
                                                onChange={(event) =>
                                                    setQuantities({
                                                        ...quantities,
                                                        [item.id]: Math.min(
                                                            item.quantity,
                                                            Math.max(
                                                                0,
                                                                Number(
                                                                    event.target
                                                                        .value,
                                                                ) || 0,
                                                            ),
                                                        ),
                                                    })
                                                }
                                            />
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {firstError(errors, 'items') && (
                                <p className="text-sm text-destructive">
                                    {firstError(errors, 'items')}
                                </p>
                            )}
                        </div>
                    )}

                    <div className="grid gap-2">
                        <Label htmlFor={`request-reason-${orderNumber}`}>
                            Reason
                        </Label>
                        <Select value={reason} onValueChange={setReason}>
                            <SelectTrigger
                                id={`request-reason-${orderNumber}`}
                                className="w-full"
                            >
                                <SelectValue placeholder="Choose a reason" />
                            </SelectTrigger>
                            <SelectContent>
                                {reasons.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {firstError(errors, 'reason') && (
                            <p className="text-sm text-destructive">
                                {firstError(errors, 'reason')}
                            </p>
                        )}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor={`request-note-${orderNumber}`}>
                            Details{' '}
                            <span className="font-normal text-muted-foreground">
                                (optional)
                            </span>
                        </Label>
                        <Textarea
                            id={`request-note-${orderNumber}`}
                            rows={3}
                            maxLength={2000}
                            value={note}
                            onChange={(event) => setNote(event.target.value)}
                            placeholder={
                                isReturn
                                    ? 'Tell the store what is wrong.'
                                    : 'Anything the store should know.'
                            }
                        />
                        {firstError(errors, 'note') && (
                            <p className="text-sm text-destructive">
                                {firstError(errors, 'note')}
                            </p>
                        )}
                    </div>

                    {isReturn && (
                        <div className="grid gap-2">
                            <span className="text-sm leading-none font-medium">
                                Photos{' '}
                                <span className="font-normal text-muted-foreground">
                                    (optional, up to {MAX_PHOTOS})
                                </span>
                            </span>
                            {photos.length > 0 && (
                                <ul className="flex flex-wrap gap-2">
                                    {photos.map((file, index) => (
                                        <PhotoPreview
                                            key={`${file.name}-${index}`}
                                            file={file}
                                            onRemove={() =>
                                                setPhotos(
                                                    photos.filter(
                                                        (_, position) =>
                                                            position !== index,
                                                    ),
                                                )
                                            }
                                        />
                                    ))}
                                </ul>
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept="image/jpeg,image/png,image/webp,image/gif"
                                className="sr-only"
                                tabIndex={-1}
                                aria-hidden="true"
                                onChange={(event) => {
                                    addPhotos(
                                        Array.from(event.target.files ?? []),
                                    );
                                    event.target.value = '';
                                }}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                className="w-fit"
                                disabled={photos.length >= MAX_PHOTOS}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <ImagePlus />
                                Add photos
                            </Button>
                            {(firstError(errors, 'photos') ?? photoNotice) && (
                                <p className="text-sm text-destructive">
                                    {firstError(errors, 'photos') ??
                                        photoNotice}
                                </p>
                            )}
                        </div>
                    )}

                    {(message || otherErrors.length > 0) && (
                        <p role="alert" className="text-sm text-destructive">
                            {message ?? otherErrors.join(' ')}
                        </p>
                    )}

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={
                                processing ||
                                reason === '' ||
                                (isReturn && (items === null || chosen === 0))
                            }
                        >
                            {processing && (
                                <Loader2 className="size-4 animate-spin" />
                            )}
                            {isReturn ? 'Send return request' : 'Send request'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
