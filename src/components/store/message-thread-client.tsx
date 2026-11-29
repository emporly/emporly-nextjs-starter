'use client';

import type { ConversationMessage } from '@emporly/emporly-js';
import { Loader2, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useLiveChannels } from '@/lib/use-live-channels';
import { MessageList } from './message-list';
import { readApiError } from './store-context';

export function MessageThreadClient({
    conversationId,
    threadChannel,
    initialMessages,
    disabledReason,
}: {
    conversationId: number;
    threadChannel: string;
    initialMessages: ConversationMessage[];
    disabledReason: string | null;
}) {
    const [messages, setMessages] = useState(initialMessages);
    const [body, setBody] = useState('');
    const [sending, setSending] = useState(false);
    const [error, setError] = useState<string | null>(null);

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

    async function send(event: FormEvent) {
        event.preventDefault();

        if (!body.trim()) {
            return;
        }

        setSending(true);
        setError(null);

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

            if (!res.ok) {
                setError(await readApiError(res, 'Your message was not sent.'));
                return;
            }

            const msg = (await res.json()) as ConversationMessage;
            setMessages((prev) => [...prev, msg]);
            setBody('');
        } finally {
            setSending(false);
        }
    }

    return (
        <Card className="gap-0 overflow-hidden py-0">
            <MessageList messages={messages} />

            {disabledReason ? (
                <p className="border-t p-4 text-sm text-muted-foreground">
                    {disabledReason}
                </p>
            ) : (
                <form onSubmit={send} className="space-y-2 border-t p-3">
                    <div className="flex items-end gap-2">
                        <Textarea
                            value={body}
                            onChange={(event) => setBody(event.target.value)}
                            placeholder="Write a message"
                            aria-label="Message"
                            rows={2}
                            className="min-h-0 flex-1 resize-none"
                        />
                        <Button
                            type="submit"
                            size="icon"
                            disabled={sending || !body.trim()}
                            aria-label="Send message"
                        >
                            {sending ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <Send />
                            )}
                        </Button>
                    </div>
                    {error && (
                        <p role="alert" className="text-sm text-destructive">
                            {error}
                        </p>
                    )}
                </form>
            )}
        </Card>
    );
}
