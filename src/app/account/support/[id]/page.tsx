import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SupportThreadClient } from '@/components/store/support-thread-client';
import { Badge } from '@/components/ui/badge';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export default async function AccountSupportDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const ctx = await createServerEmporly();
    let ticket;

    try {
        ticket = await ctx.api.me.supportTickets.get({
            conversation: Number(id),
        });
    } catch {
        notFound();
    }

    return (
        <div className="space-y-6">
            <div>
                <Link
                    href="/account/support"
                    className="text-xs text-muted-foreground hover:underline"
                >
                    Back to tickets
                </Link>
                <div className="mt-1 flex items-center justify-between gap-2">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {ticket.subject ?? ticket.number}
                    </h1>
                    <Badge variant="secondary">{ticket.status}</Badge>
                </div>
            </div>

            <SupportThreadClient
                conversationId={ticket.id}
                initialMessages={ticket.messages}
            />
        </div>
    );
}
