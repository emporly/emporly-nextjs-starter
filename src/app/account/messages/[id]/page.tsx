import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { MessageThreadClient } from '@/components/store/message-thread-client';
import { createServerEmporly } from '@/lib/emporly-server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = { title: 'Messages' };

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
        <div className="space-y-4">
            <Link
                href="/account/messages"
                className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            >
                <ArrowLeft className="size-4" />
                Messages
            </Link>
            <h1 className="text-2xl font-semibold break-words">
                {chat.counterpart_name}
            </h1>

            <MessageThreadClient
                conversationId={chat.id}
                threadChannel={chat.live.thread}
                initialMessages={chat.messages}
                disabledReason={chat.composer.disabled_reason}
            />
        </div>
    );
}
