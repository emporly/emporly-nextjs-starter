'use client';

import type { Address, GeoCountry } from '@emporly/emporly-js';
import { Loader2, MapPin, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Badge } from '@/components/ui/badge';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { readApiError } from './store-context';

const EMPTY_FORM = {
    firstName: '',
    lastName: '',
    address1: '',
    city: '',
    zipcode: '',
    countryCode: '',
};

export function AddressesClient({
    initialAddresses,
    countries,
}: {
    initialAddresses: Address[];
    countries: GeoCountry[];
}) {
    const [addresses, setAddresses] = useState(initialAddresses);
    const [adding, setAdding] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [listError, setListError] = useState<string | null>(null);
    const countryName = (code: string | null) =>
        countries.find((country) => country.code === code)?.name ?? code;

    function update(field: keyof typeof EMPTY_FORM, value: string) {
        setForm((current) => ({ ...current, [field]: value }));
    }

    async function addAddress(event: FormEvent) {
        event.preventDefault();
        setSaving(true);
        setError(null);

        try {
            const res = await fetch('/api/me/addresses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'shipping',
                    first_name: form.firstName.trim(),
                    last_name: form.lastName.trim(),
                    address1: form.address1.trim(),
                    city: form.city.trim(),
                    country_code: form.countryCode,
                    zipcode: form.zipcode.trim() || null,
                }),
            });

            if (!res.ok) {
                setError(await readApiError(res, 'Could not save address.'));
                return;
            }

            const data = (await res.json()) as { address?: Address };

            if (data.address) {
                setAddresses([...addresses, data.address]);
            }

            setForm(EMPTY_FORM);
            setAdding(false);
        } finally {
            setSaving(false);
        }
    }

    async function makeDefault(id: number) {
        setListError(null);
        const res = await fetch('/api/me/addresses', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'default', address: id }),
        });

        if (!res.ok) {
            setListError(await readApiError(res, 'Could not update address.'));
            return;
        }

        setAddresses(
            addresses.map((address) => ({
                ...address,
                is_default: address.id === id,
            })),
        );
    }

    async function remove(id: number) {
        setListError(null);
        const res = await fetch(`/api/me/addresses?id=${id}`, {
            method: 'DELETE',
        });

        if (!res.ok) {
            setListError(await readApiError(res, 'Could not remove address.'));
            return;
        }

        setAddresses(addresses.filter((address) => address.id !== id));
    }

    return (
        <>
            <h1 className="mb-4 text-2xl font-semibold">Addresses</h1>

            <Card>
                <CardHeader>
                    <CardTitle>Saved addresses</CardTitle>
                    <CardDescription>
                        Pick one at checkout instead of typing it again.
                    </CardDescription>
                    <CardAction>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => setAdding(true)}
                        >
                            <Plus /> Add address
                        </Button>
                    </CardAction>
                </CardHeader>
                <CardContent className="space-y-3">
                    {addresses.length === 0 ? (
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="size-4 shrink-0" />
                            You have not saved any addresses yet.
                        </p>
                    ) : (
                        <ul className="grid gap-3 sm:grid-cols-2">
                            {addresses.map((address) => (
                                <li
                                    key={address.id}
                                    className="flex min-w-0 flex-col gap-2 rounded-lg border p-4 text-sm"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="font-medium break-words">
                                            {[
                                                address.first_name,
                                                address.last_name,
                                            ]
                                                .filter(Boolean)
                                                .join(' ')}
                                        </span>
                                        {address.is_default && (
                                            <Badge variant="secondary">
                                                Default
                                            </Badge>
                                        )}
                                    </div>
                                    <div className="space-y-0.5 break-words text-muted-foreground">
                                        <p>{address.address1}</p>
                                        {address.address2 && (
                                            <p>{address.address2}</p>
                                        )}
                                        <p>
                                            {[
                                                address.city,
                                                address.state,
                                                address.zipcode,
                                            ]
                                                .filter(Boolean)
                                                .join(', ')}
                                        </p>
                                        <p>
                                            {address.country ??
                                                countryName(
                                                    address.country_code,
                                                )}
                                        </p>
                                    </div>
                                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
                                        {!address.is_default && (
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                onClick={() =>
                                                    makeDefault(address.id)
                                                }
                                            >
                                                Make default
                                            </Button>
                                        )}
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="ghost"
                                            className="text-muted-foreground hover:text-destructive"
                                            onClick={() => remove(address.id)}
                                        >
                                            <Trash2 /> Remove
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                    {listError && (
                        <p role="alert" className="text-sm text-destructive">
                            {listError}
                        </p>
                    )}
                </CardContent>
            </Card>

            <Dialog open={adding} onOpenChange={setAdding}>
                <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
                    <form onSubmit={addAddress} className="grid gap-5">
                        <DialogHeader>
                            <DialogTitle>Add an address</DialogTitle>
                            <DialogDescription>
                                Saved to your account for faster checkout.
                            </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="grid gap-2">
                                <Label htmlFor="addr-fn">First name</Label>
                                <Input
                                    id="addr-fn"
                                    required
                                    autoComplete="given-name"
                                    value={form.firstName}
                                    onChange={(event) =>
                                        update('firstName', event.target.value)
                                    }
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="addr-ln">Last name</Label>
                                <Input
                                    id="addr-ln"
                                    required
                                    autoComplete="family-name"
                                    value={form.lastName}
                                    onChange={(event) =>
                                        update('lastName', event.target.value)
                                    }
                                />
                            </div>
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="addr-country">Country</Label>
                                <Select
                                    value={form.countryCode}
                                    onValueChange={(value) =>
                                        update('countryCode', value)
                                    }
                                >
                                    <SelectTrigger
                                        id="addr-country"
                                        className="w-full"
                                    >
                                        <SelectValue placeholder="Choose a country" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {countries.map((country) => (
                                            <SelectItem
                                                key={country.code}
                                                value={country.code}
                                            >
                                                {country.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="addr-line1">
                                    Street address
                                </Label>
                                <Input
                                    id="addr-line1"
                                    required
                                    autoComplete="address-line1"
                                    value={form.address1}
                                    onChange={(event) =>
                                        update('address1', event.target.value)
                                    }
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="addr-city">City</Label>
                                <Input
                                    id="addr-city"
                                    required
                                    autoComplete="address-level2"
                                    value={form.city}
                                    onChange={(event) =>
                                        update('city', event.target.value)
                                    }
                                />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="addr-zip">Postal code</Label>
                                <Input
                                    id="addr-zip"
                                    autoComplete="postal-code"
                                    value={form.zipcode}
                                    onChange={(event) =>
                                        update('zipcode', event.target.value)
                                    }
                                />
                            </div>
                        </div>
                        {error && (
                            <p
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {error}
                            </p>
                        )}
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setAdding(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={saving || form.countryCode === ''}
                            >
                                {saving && <Loader2 className="animate-spin" />}
                                Save address
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
