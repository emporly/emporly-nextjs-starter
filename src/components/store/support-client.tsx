'use client';

import type { SupportTicket } from '@emporly/emporly-js';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Label, Textarea } from '@/components/ui/input';

export function SupportClient({
    initialTickets,
}: {
    initialTickets: SupportTicket[];
}) {
    const router = useRouter();
    const [tickets, setTickets] = useState(initialTickets);
    const [subject, setSubject] = useState('');
    const [body, setBody] = useState('');
    const [files, setFiles] = useState<FileList | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function createTicket(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            const form = new FormData();
            form.append('action', 'create');
            form.append('subject', subject.trim());
            form.append('body', body.trim());

            if (files) {
                for (const file of Array.from(files)) {
                    form.append('attachments', file);
                }
            }

            const res = await fetch('/api/me/support', {
                method: 'POST',
                body: form,
            });
            const data = (await res.json()) as SupportTicket & {
                message?: string;
            };

            if (!res.ok) {
                setError(data.message ?? 'Could not open support ticket.');
                return;
            }

            setTickets([data, ...tickets]);
            setSubject('');
            setBody('');
            setFiles(null);
            router.push(`/account/support/${data.id}`);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-8">
            <h1 className="text-2xl font-semibold tracking-tight">
                Support tickets
            </h1>

            <Card>
                <CardHeader>
                    <CardTitle>Open a ticket</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={createTicket} className="space-y-4">
                        <div className="space-y-1">
                            <Label htmlFor="ticket-subject">Subject</Label>
                            <Input
                                id="ticket-subject"
                                required
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                placeholder="Question about an order or account"
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="ticket-body">Message</Label>
                            <Textarea
                                id="ticket-body"
                                required
                                value={body}
                                onChange={(e) => setBody(e.target.value)}
                                placeholder="Describe how we can help..."
                            />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="ticket-files">
                                Attachments (optional)
                            </Label>
                            <Input
                                id="ticket-files"
                                type="file"
                                multiple
                                onChange={(e) => setFiles(e.target.files)}
                            />
                        </div>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? 'Submitting...' : 'Create ticket'}
                        </Button>
                        {error && (
                            <p className="text-xs text-destructive">{error}</p>
                        )}
                    </form>
                </CardContent>
            </Card>

            <div className="space-y-3">
                {tickets.map((ticket) => (
                    <Link
                        key={ticket.id}
                        href={`/account/support/${ticket.id}`}
                        className="block rounded-xl border border-border bg-card p-5 transition-colors hover:border-foreground/30"
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <p className="font-semibold">
                                    {ticket.subject ?? ticket.number}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {ticket.number}
                                </p>
                            </div>
                            <Badge variant="secondary">{ticket.status}</Badge>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}
