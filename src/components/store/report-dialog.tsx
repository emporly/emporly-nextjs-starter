'use client';

import { Flag } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { readApiError } from './store-context';

export type ReportReason = { value: string; label: string };

export function ReportDialog({
    title,
    reasons,
    send,
}: {
    title: string;
    reasons: ReportReason[];
    send: (reason: string, details: string | null) => Promise<Response>;
}) {
    const [open, setOpen] = useState(false);
    const [reason, setReason] = useState(reasons[0]?.value ?? 'other');
    const [details, setDetails] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [done, setDone] = useState<string | null>(null);

    async function submit(event: FormEvent) {
        event.preventDefault();
        setBusy(true);
        setError(null);
        const res = await send(reason, details.trim() || null);
        setBusy(false);

        if (!res.ok) {
            setError(await readApiError(res, 'Could not send the report.'));

            return;
        }

        const data = (await res.json().catch(() => ({}))) as {
            message?: string;
        };
        setDone(data.message ?? 'Thanks, we will take a look.');
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    className="text-muted-foreground"
                >
                    <Flag />
                    Report
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>
                        Tell the store what is wrong. Reports are private.
                    </DialogDescription>
                </DialogHeader>
                {done ? (
                    <p className="text-sm">{done}</p>
                ) : (
                    <form onSubmit={submit} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Reason</Label>
                            <Select value={reason} onValueChange={setReason}>
                                <SelectTrigger className="w-full">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {reasons.map((item) => (
                                        <SelectItem
                                            key={item.value}
                                            value={item.value}
                                        >
                                            {item.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="report-details">
                                Details (optional)
                            </Label>
                            <Textarea
                                id="report-details"
                                value={details}
                                maxLength={1000}
                                onChange={(event) =>
                                    setDetails(event.target.value)
                                }
                            />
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
                            <Button type="submit" disabled={busy}>
                                Send report
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    );
}
