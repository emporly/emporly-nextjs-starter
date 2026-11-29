'use client';

import type { Address, GeoCountry } from '@emporly/emporly-js';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label } from '@/components/ui/input';

export function AddressesClient({
    initialAddresses,
    countries,
}: {
    initialAddresses: Address[];
    countries: GeoCountry[];
}) {
    const [addresses, setAddresses] = useState(initialAddresses);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [address1, setAddress1] = useState('');
    const [city, setCity] = useState('');
    const [countryCode, setCountryCode] = useState(countries[0]?.code ?? '');
    const [zipcode, setZipcode] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function addAddress(e: React.FormEvent) {
        e.preventDefault();
        setSaving(true);
        setError(null);

        try {
            const res = await fetch('/api/me/addresses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'shipping',
                    first_name: firstName.trim(),
                    last_name: lastName.trim(),
                    address1: address1.trim(),
                    city: city.trim(),
                    country_code: countryCode,
                    zipcode: zipcode.trim() || null,
                }),
            });

            const data = (await res.json()) as {
                address?: Address;
                message?: string;
            };

            if (!res.ok || !data.address) {
                setError(data.message ?? 'Could not save address.');
                return;
            }

            setAddresses([...addresses, data.address]);
            setFirstName('');
            setLastName('');
            setAddress1('');
            setCity('');
            setZipcode('');
        } finally {
            setSaving(false);
        }
    }

    async function makeDefault(id: number) {
        const res = await fetch('/api/me/addresses', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'default', address: id }),
        });

        if (res.ok) {
            setAddresses(
                addresses.map((a) => ({
                    ...a,
                    is_default: a.id === id,
                })),
            );
        }
    }

    async function remove(id: number) {
        const res = await fetch(`/api/me/addresses?id=${id}`, {
            method: 'DELETE',
        });

        if (res.ok) {
            setAddresses(addresses.filter((a) => a.id !== id));
        }
    }

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-semibold tracking-tight">
                Saved addresses
            </h1>

            <div className="grid gap-4 sm:grid-cols-2">
                {addresses.map((addr) => (
                    <Card key={addr.id}>
                        <CardContent className="space-y-3 p-5 text-sm">
                            <div className="flex items-center justify-between">
                                <span className="font-semibold">
                                    {addr.first_name} {addr.last_name}
                                </span>
                                {addr.is_default && (
                                    <Badge variant="highlight">Default</Badge>
                                )}
                            </div>
                            <p className="text-muted-foreground">
                                {addr.address1}
                            </p>
                            <p className="text-muted-foreground">
                                {[addr.city, addr.state, addr.zipcode]
                                    .filter(Boolean)
                                    .join(', ')}
                            </p>
                            <p className="text-muted-foreground">
                                {addr.country_code}
                            </p>
                            <div className="flex items-center gap-2 pt-2">
                                {!addr.is_default && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={() => makeDefault(addr.id)}
                                    >
                                        Set default
                                    </Button>
                                )}
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => remove(addr.id)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Add a new address</CardTitle>
                </CardHeader>
                <CardContent>
                    <form
                        onSubmit={addAddress}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        <div className="space-y-1">
                            <Label htmlFor="addr-fn">First name</Label>
                            <Input
                                id="addr-fn"
                                required
                                value={firstName}
                                onChange={(e) => setFirstName(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="addr-ln">Last name</Label>
                            <Input
                                id="addr-ln"
                                required
                                value={lastName}
                                onChange={(e) => setLastName(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                            <Label htmlFor="addr-line1">Street address</Label>
                            <Input
                                id="addr-line1"
                                required
                                value={address1}
                                onChange={(e) => setAddress1(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="addr-city">City</Label>
                            <Input
                                id="addr-city"
                                required
                                value={city}
                                onChange={(e) => setCity(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="addr-zip">Postal code</Label>
                            <Input
                                id="addr-zip"
                                value={zipcode}
                                onChange={(e) => setZipcode(e.target.value)}
                            />
                        </div>
                        <div className="space-y-1 sm:col-span-2">
                            <Label htmlFor="addr-country">Country</Label>
                            <select
                                id="addr-country"
                                value={countryCode}
                                onChange={(e) => setCountryCode(e.target.value)}
                                className="flex h-9 w-full rounded-lg border border-input bg-card px-3 text-sm"
                            >
                                {countries.map((c) => (
                                    <option key={c.code} value={c.code}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="sm:col-span-2">
                            <Button
                                type="submit"
                                disabled={saving || !countryCode}
                            >
                                {saving ? 'Saving...' : 'Save address'}
                            </Button>
                            {error && (
                                <p className="mt-2 text-xs text-destructive">
                                    {error}
                                </p>
                            )}
                        </div>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
