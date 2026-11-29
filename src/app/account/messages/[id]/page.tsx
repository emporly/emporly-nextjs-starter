import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MessageThreadClient } from '@/components/store/message-thread-client';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export default async function AccountMessageDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = await params;
    const ctx = await createServerEmporly();
    let chat;

    try {
        chat = await ctx.api.me.messages.get({ conversation: Number(id) });
    } catch {
        notFound();
    }

    return (
        <div className="space-y-6">
            <div>
                <Link
                    href="/account/messages"
                    className="text-xs text-muted-foreground hover:underline"
                >
                    Back to messages
                </Link>
                <h1 className="mt-1 text-2xl font-semibold tracking-tight">
                    {chat.counterpart_name}
                </h1>
            </div>

            <MessageThreadClient
                conversationId={chat.id}
                threadChannel={chat.live.thread}
                initialMessages={chat.messages}
            />
        </div>
    );
}
