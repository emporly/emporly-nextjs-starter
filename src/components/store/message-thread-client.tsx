'use client';

import type { ConversationMessage } from '@emporly/emporly-js';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';
import { useLiveChannels } from '@/lib/use-live-channels';

export function MessageThreadClient({
    conversationId,
    threadChannel,
    initialMessages,
}: {
    conversationId: number;
    threadChannel: string;
    initialMessages: ConversationMessage[];
}) {
    const [messages, setMessages] = useState(initialMessages);
    const [body, setBody] = useState('');
    const [sending, setSending] = useState(false);

    useLiveChannels<{ message?: ConversationMessage }>(
        [threadChannel],
        ['conversation.message'],
        (event) => {
            const incoming = event.message;

            if (incoming) {
                setMessages((prev) =>
                    prev.some((m) => m.id === incoming.id)
                        ? prev
                        : [...prev, incoming],
                );
            }
        },
    );

    async function send(e: React.FormEvent) {
        e.preventDefault();

        if (!body.trim()) {
            return;
        }

        setSending(true);

        try {
            const res = await fetch('/api/me/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    action: 'reply',
                    conversation: conversationId,
                    body: body.trim(),
                }),
            });

            if (res.ok) {
                const msg = (await res.json()) as ConversationMessage;
                setMessages([...messages, msg]);
                setBody('');
            }
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="space-y-6">
            <div className="space-y-3">
                {messages.map((msg) => (
                    <div
                        key={msg.id}
                        className={`rounded-xl border border-border p-4 text-sm ${
                            msg.is_mine
                                ? 'bg-brand text-brand-foreground'
                                : 'bg-card'
                        }`}
                    >
                        <div className="mb-1 flex justify-between text-xs opacity-75">
                            <span>{msg.sender_name}</span>
                            <span>{msg.created_at?.slice(0, 10) ?? ''}</span>
                        </div>
                        <p className="whitespace-pre-wrap">{msg.body}</p>
                    </div>
                ))}
            </div>

            <form
                onSubmit={send}
                className="space-y-3 rounded-xl border border-border bg-card p-5"
            >
                <Textarea
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Reply to store..."
                />
                <Button type="submit" disabled={sending}>
                    {sending ? 'Sending...' : 'Send message'}
                </Button>
            </form>
        </div>
    );
}
